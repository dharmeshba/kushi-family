import { sql } from "@/lib/db";
import { read, start } from "@/lib/input";
import { fail, hash, ipOf, limited, signIn, token } from "@/lib/session";

/** The end of his onboarding: makes the family and signs this phone in as him. */
export async function POST(req: Request) {
  if (limited(`start:${ipOf(req)}`, 10)) return fail(429, "slow");
  const b = await read(req, start);
  if (b instanceof Response) return b;
  const secret = token();
  await sql.begin(async (tx) => {
    const [f] = await tx`insert into families (spend, usual_days, children) values (${b.spend}, ${b.usual}, ${tx.json(b.children)}) returning id`;
    await tx`insert into members (family_id, role, name, lang, look, private, token_hash)
      values (${f.id}, 'husband', ${b.name}, ${b.lang}, ${tx.json(b.look)}, ${tx.json(b.answers)}, ${hash(secret)})`;
  });
  await signIn("husband", secret);
  return Response.json({ ok: true });
}
