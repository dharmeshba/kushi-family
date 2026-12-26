import "server-only";
import webpush from "web-push";
import { sql } from "./db";
import { translate, type Key } from "@/i18n";
import type { Goal, Look, Role, State } from "./game";
import type { Member } from "./session";

/** Board day 1 is the start date. Days turn over at midnight in India. */
export const today = sql`(now() at time zone 'Asia/Kolkata')::date`;

export async function stateFor(m: Member): Promise<State> {
  const [f] = await sql`
    select *, ${today} - start_date + 1 as today, extract(dow from ${today})::int as weekday
    from families where id = ${m.family_id}`;
  const [days, goals, transfers, people, notes] = await Promise.all([
    sql<State["days"]>`select day, result, earned from days where family_id = ${f.id} order by day`,
    sql<(Goal & { status: string })[]>`select id, name, amount, set_by as "setBy", status from goals where family_id = ${f.id}`,
    sql`select id, amount, received_at from transfers where family_id = ${f.id}`,
    sql`select role, name, look, upi_id from members where family_id = ${f.id}`,
    sql`select id, day from notes where family_id = ${f.id} and kind = 'message' and sender <> ${m.role}
        order by created_at desc limit 1`,
  ]);
  const sum = (xs: readonly { amount: number }[]) => xs.reduce((a, x) => a + x.amount, 0);
  const earned = days.reduce((a, d) => a + d.earned, 0);
  const spent = sum(goals.filter((g) => g.status === "reached"));
  const pending = transfers.find((t) => !t.received_at);
  const open = (status: string) => {
    const g = goals.find((x) => x.status === status);
    return g ? { id: g.id, name: g.name, amount: g.amount, setBy: g.setBy } : null;
  };
  const wife = people.find((p) => p.role === "wife");
  const husband = people.find((p) => p.role === "husband");
  return {
    role: m.role, lang: m.lang, demo: f.demo, today: f.today, weekday: f.weekday,
    target: f.target_days, spend: f.spend, usual: f.usual_days, days: [...days],
    goal: open("active"), suggested: open("suggested"),
    jar: earned - spent,
    received: transfers.filter((t) => t.received_at).reduce((a, t) => a + t.amount, 0) - spent,
    unsent: earned - transfers.reduce((a, t) => a + t.amount, 0),
    pending: pending ? { id: pending.id, amount: pending.amount } : null,
    deposit: f.deposit,
    husband: { name: husband?.name ?? "", look: husband?.look as Look },
    wife: { name: wife?.name ?? f.wife_name, phone: f.wife_phone, upi: wife?.upi_id ?? null, joined: !!wife },
    muted: m.muted,
    note: notes[0] ? { id: notes[0].id, day: notes[0].day } : null,
    vapid: process.env.VAPID_PUBLIC_KEY ?? null,
  };
}

/** Tells the other phone, in that phone's language. A failed push never fails the action. */
export async function notify(familyId: string, to: Role, key: Key, vars: Record<string, string | number>) {
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !VAPID_SUBJECT) return;
  const [p] = await sql`select id, lang, push from members
    where family_id = ${familyId} and role = ${to} and push is not null and not muted`;
  if (!p) return;
  try {
    webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    await webpush.sendNotification(p.push, JSON.stringify({ body: translate(p.lang, key, vars), url: `/app/${to}` }));
  } catch (e) {
    const gone = [404, 410].includes((e as { statusCode?: number }).statusCode ?? 0);
    if (gone) await sql`update members set push = null where id = ${p.id}`;
    else console.error("push failed", e);
  }
}
