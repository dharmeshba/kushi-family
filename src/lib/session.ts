import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "./db";
import { SEATS, type Lang, type Look, type Role, type Seat, roleOf } from "./game";

export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export const token = (bytes = 32) => randomBytes(bytes).toString("base64url");

export type Member = { id: string; family_id: string; role: Role; name: string; lang: Lang; look: Look; muted: boolean };

export async function setSeat(seat: Seat, value: string) {
  (await cookies()).set(`hf_${seat}`, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * (seat.startsWith("demo") ? 1 : 365),
  });
}

/** Husband, wife and demo sessions use separate cookies, so one browser can hold both phones. */
export async function memberFor(seat: string): Promise<Member | null> {
  if (!SEATS.includes(seat as Seat)) return null;
  const value = (await cookies()).get(`hf_${seat}`)?.value;
  if (!value) return null;
  const [m] = await sql<Member[]>`
    select id, family_id, role, name, lang, look, muted from members
    where token_hash = ${hash(value)} and role = ${roleOf(seat as Seat)}`;
  return m ?? null;
}

const hits = new Map<string, { n: number; until: number }>();
/** Caps paid voice calls per caller. Per process, which is enough for one Render instance. */
export function limited(key: string, max: number, windowMs = 10 * 60_000) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.until < now) hits.delete(k);
  const h = hits.get(key);
  if (!h || h.until < now) {
    hits.set(key, { n: 1, until: now + windowMs });
    return false;
  }
  return ++h.n > max;
}
export const ipOf = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
export const fail = (status: number, error: string) => Response.json({ error }, { status });
