import "server-only";
import { sendNotification, type PushSubscription } from "web-push";
import { LINES } from "../../agent/lines.mjs";
import { translate, type Key, type Vars } from "@/i18n";
import { sql } from "./db";
import { earns, firstWeekWon, type Child, type Day, type Goal, type Lang, type Look, type Result, type Role } from "./game";
import type { Member } from "./session";

type Family = {
  id: string; spend: number; usual_days: number[]; children: Child[]; wife_name: string | null; wife_phone: string | null;
  started: string | null; deposit: "none" | "test_paid" | "test_returned" | "test_kept"; plan: boolean; today: string;
};
/** Days turn over at midnight in India. */
const today = sql`(now() at time zone 'Asia/Kolkata')::date`;

/** Everything one phone may know. Her copy leaves out his health answer and the payment. */
export async function stateFor(m: Member) {
  const [[f], days, picks, people, notes, [own]] = await Promise.all([
    sql<Family[]>`select id, spend, usual_days, children, wife_name, wife_phone, started_on::text as started, deposit, plan, ${today}::text as today
      from families where id = ${m.family_id}`,
    sql<Day[]>`select date::text, result, earned from days where family_id = ${m.family_id} order by date`,
    sql<{ role: Role; goal: Goal }[]>`select role, goal from picks where family_id = ${m.family_id} order by role, place`,
    sql<{ role: Role; name: string; look: Look }[]>`select role, name, look from members where family_id = ${m.family_id}`,
    sql<{ sender: "wife" | "child"; at: string }[]>`select sender, extract(epoch from created_at)::bigint::text as at from notes where family_id = ${m.family_id} order by sender desc`,
    sql<{ private: { shake?: string }; alerts: boolean }[]>`select private, push is not null as alerts from members where id = ${m.id}`,
  ]);
  const his = people.find((p) => p.role === "husband")!, wife = people.find((p) => p.role === "wife");
  const goals = (role: Role) => picks.filter((p) => p.role === role).map((p) => p.goal);
  return {
    role: m.role, lang: m.lang, today: f.today, started: f.started, spend: f.spend, usual: f.usual_days, children: f.children,
    husband: { name: his.name, look: his.look }, wife: { name: wife?.name ?? f.wife_name ?? "", joined: !!wife },
    his: goals("husband"), hers: goals("wife"), days: [...days], notes: [...notes],
    alerts: own.alerts, muted: m.muted, vapid: process.env.VAPID_PUBLIC_KEY ?? null,
    ...(m.role === "husband" && { phone: f.wife_phone, deposit: f.deposit, plan: f.plan, risk: atRisk(own.private),
      // How she opens a live call. Sarvam speaks this line but sends no text for it.
      call: process.env.SARVAM_APP_ID ? LINES[m.lang].open_help : null }),
  };
}
export type State = Awaited<ReturnType<typeof stateFor>>;

export const atRisk = (answers: { shake?: string }) => answers.shake === "sometimes" || answers.shake === "often";

/** Writes today's square. He can correct it until midnight, but a day he talked over stays yellow if he taps "I drank" again. */
export async function record(m: Member, result: Result) {
  const news = await sql.begin(async (tx) => {
    // The lock keeps two quick taps from both sending her an alert.
    const [f] = await tx<Family[]>`select *, started_on::text as started, ${today}::text as today from families where id = ${m.family_id} for update`;
    if (!f.started) return null;
    const [was] = await tx<Day[]>`select result from days where family_id = ${f.id} and date = ${f.today}`;
    if (was?.result === "yellow" && result === "red") return { fresh: false };
    await tx`insert into days (family_id, date, result, earned) values (${f.id}, ${f.today}, ${result}, ${earns(result, f.today, f.usual_days, f.spend)})
      on conflict (family_id, date) do update set result = excluded.result, earned = excluded.earned, recorded_at = now()`;
    if (f.deposit !== "none") {
      const won = firstWeekWon(await tx<Day[]>`select result from days where family_id = ${f.id} order by date limit 7`);
      await tx`update families set deposit = ${won === null ? "test_paid" : won ? "test_returned" : "test_kept"} where id = ${f.id}`;
    }
    return { fresh: !was };
  });
  if (news?.fresh && result === "green") await notify(m.family_id, "wife", "push_green", { name: m.name });
  return news !== null;
}

/** Tells the other phone, in that phone's language. A failed alert never fails the action. */
export async function notify(familyId: string, to: Role, key: Key, vars: Vars) {
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !VAPID_SUBJECT) return;
  const [p] = await sql<{ id: string; lang: Lang; push: PushSubscription }[]>`select id, lang, push from members
    where family_id = ${familyId} and role = ${to} and push is not null and not muted`;
  if (!p) return;
  try {
    await sendNotification(p.push, JSON.stringify({ body: translate(p.lang, key, vars), url: `/app/${to}` }), {
      timeout: 5000, vapidDetails: { subject: VAPID_SUBJECT, publicKey: VAPID_PUBLIC_KEY, privateKey: VAPID_PRIVATE_KEY },
    });
  } catch (e) {
    const status = (e as { statusCode?: number }).statusCode ?? 0;
    if (status === 404 || status === 410) await sql`update members set push = null where id = ${p.id}`;
    else console.error("push failed", status);
  }
}
