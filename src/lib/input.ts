import "server-only";
import { z } from "zod";
import { GOALS, LANGS, MAX_PICKS, type Goal } from "./game";
import { fail } from "./session";

export const name = z.string().trim().min(1).max(24);
export const lang = z.enum(LANGS);
const unique = (a: unknown[]) => new Set(a).size === a.length;

export const start = z.object({
  name, lang,
  look: z.object({ fit: z.enum(["tamil", "hindi", "telugu", "kannada", "malayalam"]), tone: z.int().min(0).max(3), moustache: z.boolean(), glasses: z.boolean(), age: z.int().min(18).max(80) }),
  children: z.array(z.object({ sex: z.enum(["boy", "girl"]), age: z.int().min(0).max(30) })).max(4),
  spend: z.int().min(10).max(20000),
  usual: z.array(z.int().min(0).max(6)).min(1).max(7).refine(unique),
  answers: z.object({ shake: z.enum(["never", "sometimes", "often"]) }).catchall(z.union([z.string().max(60), z.number(), z.array(z.string().max(40)).max(10)])).refine((a) => Object.keys(a).length <= 12),
});
export const picks = z.object({ goals: z.array(z.enum(Object.keys(GOALS) as [Goal, ...Goal[]])).min(1).max(MAX_PICKS).refine(unique) });
/** An Indian mobile number, with or without +91 or a leading 0. */
export const phone = z.string().transform((s) => s.replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, "")).pipe(z.string().regex(/^[6-9]\d{9}$/));

// The server posts to this address, so it only accepts the browsers' own push services.
const PUSH_HOST = /^(fcm\.googleapis\.com|(.+\.)?push\.services\.mozilla\.com|web\.push\.apple\.com|.+\.notify\.windows\.com)$/;
export const push = z.object({
  endpoint: z.url().max(1000).refine((u) => { const { protocol, hostname, port } = new URL(u); return protocol === "https:" && !port && PUSH_HOST.test(hostname); }),
  keys: z.object({ p256dh: z.string().max(200), auth: z.string().max(100) }),
});

/** Reads a small JSON body and checks it. Returns the error response when it does not fit. */
export async function read<T extends z.ZodType>(req: Request, shape: T): Promise<z.output<T> | Response> {
  if (!req.headers.get("content-type")?.startsWith("application/json")) return fail(415, "json");
  if (Number(req.headers.get("content-length") ?? 0) > 20_000) return fail(413, "size");
  const r = shape.safeParse(await req.json().catch(() => null));
  return r.success ? r.data : fail(400, "input");
}
