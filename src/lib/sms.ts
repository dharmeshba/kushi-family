import "server-only";
import { translate } from "@/i18n";
import type { Lang } from "./game";
import { limited } from "./session";

const DAY = 864e5, FROM = "KushiFamily";
/** Every text costs money and anyone can sign up, so few go out in a day and a number gets one while its link lasts. */
const PER_DAY = 10, LINK_DAYS = 7;

/** Texts her the link. Returns false when no text went out, and he then shares the link himself. */
export async function textInvite(phone: string, path: string, from: { name: string; lang: Lang }): Promise<boolean> {
  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: secret, RENDER_EXTERNAL_URL: site } = process.env;
  if (!sid || !secret || !site) return false;
  if (limited(`sms:${phone}`, 1, LINK_DAYS * DAY) || limited("sms", PER_DAY, DAY)) return false;
  const url = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, to = `+91${phone}`;
  const call = async (query: string, body?: URLSearchParams) => {
    const r = await fetch(url + query, {
      method: body ? "POST" : "GET", body, cache: "no-store", signal: AbortSignal.timeout(4000),
      headers: { authorization: "Basic " + Buffer.from(`${sid}:${secret}`).toString("base64") },
    });
    const j = await r.json();
    if (!r.ok) throw new Error(`Twilio ${r.status} ${j.code}`);
    return j;
  };
  try {
    // The counts above are lost when the server restarts. Twilio's own log is not.
    const since = new Date(Date.now() - LINK_DAYS * DAY).toISOString().slice(0, 10);
    const log: { next_page_uri: string | null; messages: { from: string | null; to: string; date_created: string }[] } = await call(`?PageSize=1000&DateSent%3E=${since}`);
    const ours = log.messages.filter((m) => m.from === FROM);
    if (log.next_page_uri || ours.some((m) => m.to === to) || ours.filter((m) => Date.now() - Date.parse(m.date_created) < DAY).length >= PER_DAY) return false;
    // Carriers in India replace the sender with a random number, so his name has to be in the text. Letters only: a name must not carry a link
    const name = from.name.replace(/[^\p{L}\p{M}\s\u200c\u200d]/gu, "").trim();
    await call("", new URLSearchParams({ To: to, From: FROM, Body: (name && name + ": ") + translate(from.lang, "invite_text", { link: site + path }) }));
    return true;
  } catch (e) {
    console.error("invite text failed:", (e as Error).message);
    return false;
  }
}
