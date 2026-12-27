import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "./db";
import { ROLES, type Lang, type Look, type Role } from "./game";

export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export const token = (bytes = 32) => randomBytes(bytes).toString("base64url");

export type Member = { id: string; family_id: string; role: Role; name: string; lang: Lang; look: Look; muted: boolean };

// Husband and wife use separate cookies, so one browser can hold both phones for a demo.
const cookie = (role: Role) => `kushi_${role}`;

export async function signIn(role: Role, value: string) {
  (await cookies()).set(cookie(role), value, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365,
  });
}
export const signOut = async (role: Role) => (await cookies()).delete(cookie(role));

export async function memberFor(role: string): Promise<Member | null> {
  if (!ROLES.includes(role as Role)) return null;
  const value = (await cookies()).get(cookie(role as Role))?.value;
  if (!value) return null;
  const [m] = await sql<Member[]>`
    select id, family_id, role, name, lang, look, muted from members
    where token_hash = ${hash(value)} and role = ${role}`;
  return m ?? null;
}

const hits = new Map<string, { n: number; until: number }>();
/** Caps calls per caller. Counted per process, which is enough for one Render instance. */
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
