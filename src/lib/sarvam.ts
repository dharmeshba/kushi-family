import "server-only";
import type { Lang } from "./game";

const BASE = "https://api.sarvam.ai";

async function call<T>(path: string, body: FormData | object): Promise<T> {
  const form = body instanceof FormData;
  const res = await fetch(BASE + path, {
    method: "POST",
    headers: {
      "api-subscription-key": process.env.SARVAM_API_KEY ?? "",
      ...(form ? {} : { "content-type": "application/json" }),
    },
    body: form ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`Sarvam ${path} ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

/** Speech to text. The recording is passed through and never stored. */
export async function transcribe(audio: Blob, lang: Lang) {
  const f = new FormData();
  // Sarvam checks the exact type, so "audio/webm;codecs=opus" has to become "audio/webm".
  const type = audio.type.split(";")[0] || "audio/webm";
  f.set("file", new Blob([audio], { type }), `voice.${type.split("/")[1]}`);
  f.set("model", "saaras:v4");
  f.set("mode", "transcribe");
  f.set("language_code", `${lang}-IN`);
  return (await call<{ transcript: string }>("/speech-to-text", f)).transcript.trim();
}

/** Keep in step with scripts/voices.mjs, which records her fixed lines. */
export const VOICE: Record<Lang, string> = {
  en: "ishita", ta: "ishita", kn: "ishita", hi: "priya", te: "priya", ml: "pooja",
};

export async function speak(text: string, lang: Lang) {
  const r = await call<{ audios: string[] }>("/text-to-speech", {
    text: text.slice(0, 800), language_code: `${lang}-IN`, speaker: VOICE[lang],
    model: "bulbul:v3", output_audio_codec: "mp3", pace: 0.95, enable_preprocessing: true,
  });
  return r.audios[0];
}

type Msg = { role: "system" | "user" | "assistant"; content: string };
type Chat = { choices: { message: { content: string } }[] };

export async function reply(messages: Msg[]) {
  const r = await call<Chat>("/v2/chat/completions", {
    model: "sarvam-105b-conversations", max_tokens: 220, temperature: 0.5, messages,
  });
  return r.choices[0].message.content.trim();
}

/** Pulls flat fields out of a spoken answer. Arrays loop in structured output, so fields stay flat. */
export async function extract(instructions: string, heard: string, properties: Record<string, object>) {
  const r = await call<Chat>("/v2/chat/completions", {
    model: "sarvam-105b", max_tokens: 400, temperature: 0, reasoning_effort: "low",
    messages: [
      { role: "system", content: `${instructions} The speaker may use any Indian language or English. Use null when he did not say it. Reply with JSON only.` },
      { role: "user", content: heard },
    ],
    response_format: {
      type: "json_schema",
      json_schema: { name: "answer", strict: true, schema: { type: "object", properties, required: Object.keys(properties), additionalProperties: false } },
    },
  });
  return JSON.parse(r.choices[0].message.content) as Record<string, unknown>;
}

const SAFETY = {
  withdrawal: { type: "noul", instructions: "Does he describe possible alcohol withdrawal in himself, such as shaking, sweating, seizures, or seeing things when he does not drink?" },
  selfharm: { type: "noul", instructions: "Does he mention wanting to die, suicide, or hurting himself?" },
  violence: { type: "noul", instructions: "Does he mention physical violence or threats at home, by him or against him?" },
};
const OUTCOME = {
  outcome: {
    type: "choice",
    instructions: "The speaker is describing today. Did he drink alcohol today?",
    criteria: {
      dry: "He says he drank no alcohol today. Soft drinks, soda, tea or water count as no alcohol.",
      drank: "He says he drank any amount of alcohol today, even one beer or one peg.",
      unclear: "He does not say whether he drank alcohol today.",
    },
  },
};
type Prism = { answers: Record<string, { choice?: string; confidence?: number; noul?: number }> };

/** Sarvam Prism: is he safe, and (at check-in) did he drink? */
export async function decide(heard: string, checkin: boolean) {
  const { answers } = await call<Prism>("/v2/systemone", {
    model: "sarvam-prism", state: heard, questions: checkin ? { ...OUTCOME, ...SAFETY } : SAFETY,
  });
  const help = ["withdrawal", "selfharm", "violence"].some((k) => (answers[k]?.noul ?? 1) > 0.5);
  const o = answers.outcome;
  const outcome = o && o.choice !== "unclear" && (o.confidence ?? 0) >= 0.6 ? (o.choice as "dry" | "drank") : null;
  return { help, outcome };
}
