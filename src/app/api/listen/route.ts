import { z } from "zod";
import { MAX_BODY, transcribe } from "../../../../agent/meena.mjs";
import { lang } from "@/lib/input";
import { QUESTION_IDS, understand } from "@/lib/listen";
import { fail, ipOf, limited } from "@/lib/session";

const shape = z.object({ q: z.enum(QUESTION_IDS), lang, audio: z.base64().min(100), type: z.enum(["audio/webm", "audio/mp4", "audio/ogg"]) });

/** A spoken answer during onboarding. He has no account yet, so calls are counted by address. */
export async function POST(req: Request) {
  if (limited(`listen:${ipOf(req)}`, 30)) return fail(429, "slow");
  if (Number(req.headers.get("content-length") ?? MAX_BODY + 1) > MAX_BODY) return fail(413, "size");
  const b = shape.safeParse(await req.json().catch(() => null));
  if (!b.success) return fail(400, "input");
  try {
    const heard = (await transcribe(Buffer.from(b.data.audio, "base64"), b.data.type, b.data.lang)).slice(0, 600);
    if (!/[\p{L}\p{N}]/u.test(heard)) return Response.json({ heard: "", answer: {}, help: false });
    return Response.json(await understand(b.data.q, heard));
  } catch (e) {
    console.error("listen failed:", (e as Error).message.slice(0, 80));
    return fail(502, "voice");
  }
}
