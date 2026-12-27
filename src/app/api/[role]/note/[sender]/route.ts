import { sql } from "@/lib/db";
import { notify } from "@/lib/family";
import { fail, limited, memberFor } from "@/lib/session";

const SENDERS = ["wife", "child"], MAX = 2_000_000;
const TYPES = ["audio/webm", "audio/mp4", "audio/ogg"];

/** The family's voice note, for either phone. */
export async function GET(_: Request, ctx: RouteContext<"/api/[role]/note/[sender]">) {
  const { role, sender } = await ctx.params;
  const m = await memberFor(role);
  if (!m) return fail(401, "signed out");
  const [n] = await sql<{ audio: Buffer; mime: string }[]>`select audio, mime from notes where family_id = ${m.family_id} and sender = ${sender}`;
  if (!n) return fail(404, "not found");
  return new Response(new Uint8Array(n.audio), { headers: { "content-type": n.mime, "cache-control": "private, no-store", "x-content-type-options": "nosniff" } });
}

/** Recorded on her phone, by her or by their child. A new note replaces the old one. */
export async function PUT(req: Request, ctx: RouteContext<"/api/[role]/note/[sender]">) {
  const { role, sender } = await ctx.params;
  const m = role === "wife" ? await memberFor(role) : null;
  if (!m) return fail(401, "signed out");
  if (!SENDERS.includes(sender)) return fail(404, "not found");
  if (limited(`note:${m.family_id}`, 20)) return fail(429, "slow");
  const mime = req.headers.get("content-type")?.split(";")[0] ?? "";
  if (!TYPES.includes(mime)) return fail(415, "audio");
  if (Number(req.headers.get("content-length") ?? MAX + 1) > MAX) return fail(413, "size");
  const audio = Buffer.from(await req.arrayBuffer());
  if (!audio.length || audio.length > MAX) return fail(413, "size");
  await sql`insert into notes (family_id, sender, audio, mime) values (${m.family_id}, ${sender}, ${audio}, ${mime})
    on conflict (family_id, sender) do update set audio = excluded.audio, mime = excluded.mime, created_at = now()`;
  await notify(m.family_id, "husband", "push_message", { name: m.name });
  return Response.json({ ok: true });
}
