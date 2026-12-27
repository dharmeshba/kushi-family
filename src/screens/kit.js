// What onboarding and the tracker share: words, file addresses, the microphone and calls to the server.
import en from "@/i18n/en.json";
import hi from "@/i18n/hi.json";
import kn from "@/i18n/kn.json";
import ml from "@/i18n/ml.json";
import ta from "@/i18n/ta.json";
import te from "@/i18n/te.json";

export const TEXT = { en, hi, kn, ml, ta, te };
export const art = (name) => `/art/${name}.webp`;
export const clip = (lang, line) => `/voice/${lang}-${line}.mp3`;
/** The phone's own language when the app speaks it. */
export const phoneLang = () => navigator.languages.map((l) => l.slice(0, 2)).find((l) => Object.hasOwn(TEXT, l)) ?? "en";

/** Calls the server. Throws an Error whose status says what went wrong; 0 means no connection. */
export async function api(path, body, init) {
  let r;
  try {
    r = await fetch("/api/" + path, init ?? (body === undefined ? {} : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }));
  } catch { throw Object.assign(new Error("offline"), { status: 0 }); }
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(out.error ?? "failed"), { status: r.status });
  return out;
}

export const base64 = (blob) => new Promise((ok, no) => {
  const r = new FileReader();
  r.onload = () => ok(r.result.slice(r.result.indexOf(",") + 1));
  r.onerror = no;
  r.readAsDataURL(blob);
});

const TYPES = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"];
/** Sarvam takes at most 30 seconds of speech. */
const LONGEST = 28_000;
/**
 * Turns a button into "hold to talk". It records while held; Enter or Space starts and stops it.
 * on: { start, done(blob), empty, blocked }. The microphone closes as soon as he lets go.
 * While can() is false the button is an ordinary button.
 */
export function holdToTalk(button, on, can = () => true) {
  let wanted = false, rec = null, timer;
  async function begin() {
    if (wanted || button.disabled) return;
    wanted = true;
    on.start();
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch { wanted = false; return on.blocked(); }
    const close = () => stream.getTracks().forEach((t) => t.stop());
    // He let go while the phone was still asking for permission.
    if (!wanted) { close(); return on.empty(); }
    const parts = [], from = performance.now();
    const r = rec = new MediaRecorder(stream, { mimeType: TYPES.find((t) => MediaRecorder.isTypeSupported(t)), audioBitsPerSecond: 32000 });
    r.ondataavailable = (e) => parts.push(e.data);
    r.onstop = () => {
      close();
      clearTimeout(timer);
      rec = null;
      wanted = false;
      const blob = new Blob(parts, { type: r.mimeType.split(";")[0] });
      if (performance.now() - from < 400 || !blob.size) on.empty(); else on.done(blob);
    };
    r.start();
    timer = setTimeout(end, LONGEST);
  }
  function end() {
    if (rec) { if (rec.state !== "inactive") rec.stop(); } else wanted = false;
  }
  button.addEventListener("pointerdown", (e) => { if (!can()) return; button.setPointerCapture(e.pointerId); begin(); });
  for (const n of ["pointerup", "pointercancel"]) button.addEventListener(n, end);
  button.addEventListener("keydown", (e) => { if (can() && !e.repeat && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); if (wanted) end(); else begin(); } });
  button.addEventListener("contextmenu", (e) => e.preventDefault());
}
