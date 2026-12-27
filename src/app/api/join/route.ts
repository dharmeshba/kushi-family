import { z } from "zod";
import { sql } from "@/lib/db";
import { notify } from "@/lib/family";
import { lang, name, read } from "@/lib/input";
import { fail, hash, ipOf, limited, signIn, token } from "@/lib/session";

const open = (code: string) => sql`from invites i join families f on f.id = i.family_id join members h on h.family_id = f.id and h.role = 'husband'
  where i.code_hash = ${hash(code)} and i.used_at is null and i.expires_at > now()`;

/** What her link shows before she joins: only the two names and his look. */
export async function GET(req: Request) {
  if (limited(`join:${ipOf(req)}`, 40)) return fail(429, "slow");
  const [i] = await sql`select h.name, h.look, h.lang, f.wife_name as wife ${open(new URL(req.url).searchParams.get("code") ?? "")}`;
  return i ? Response.json(i) : fail(410, "expired");
}

export async function POST(req: Request) {
  if (limited(`join:${ipOf(req)}`, 40)) return fail(429, "slow");
  const b = await read(req, z.object({ code: z.string().max(100), name, lang }));
  if (b instanceof Response) return b;
  const secret = token();
  const family = await sql.begin(async (tx) => {
    const [i] = await tx`update invites set used_at = now() where code_hash = ${hash(b.code)} and used_at is null and expires_at > now() returning family_id`;
    if (!i) return null;
    const added = await tx`insert into members (family_id, role, name, lang, token_hash) values (${i.family_id}, 'wife', ${b.name}, ${b.lang}, ${hash(secret)})
      on conflict (family_id, role) do nothing returning id`;
    return added.length ? (i.family_id as string) : null;
  });
  if (!family) return fail(410, "expired");
  await signIn("wife", secret);
  await notify(family, "husband", "push_joined", { name: b.name });
  return Response.json({ ok: true });
}
