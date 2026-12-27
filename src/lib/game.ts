// The rules of the board and the jars. No imports, so the server, the screens and the tests share one copy.
export const LANGS = ["en", "hi", "ta", "te", "kn", "ml"] as const;
export type Lang = (typeof LANGS)[number];
export const ROLES = ["husband", "wife"] as const;
export type Role = (typeof ROLES)[number];
export type Look = { fit: string; tone: number; moustache: boolean; glasses: boolean; age: number };
export type Child = { sex: "boy" | "girl"; age: number };

/** Squares on one board. After the last one, the next board starts. */
export const DAYS = 30;
export const MAX_PICKS = 5;
/** The first week's promise: this many green days in the first seven he records. */
export const FIRST_WEEK = { days: 7, need: 5, amount: 100 };

export const GOALS = {
  meal: 1200, books: 2000, paint: 4800, fees: 15100, trip: 22000, scooter: 40600, gold: 48000, college: 50000, home: 600000,
} as const;
export type Goal = keyof typeof GOALS;
export const isGoal = (g: unknown): g is Goal => typeof g === "string" && Object.hasOwn(GOALS, g);

export type Result = "green" | "yellow" | "red";
export type Day = { date: string; result: Result; earned: number };
export type Jar = { id: Goal; price: number; who: Role | "both"; weeks: number };

/** Goals both picked come first, then his and hers in turn, up to five. Jars then fill cheapest first. */
export function plan(his: Goal[], hers: Goal[], perWeek: number): { jars: Jar[]; later: Goal[] } {
  const both = his.filter((g) => hers.includes(g));
  const h = his.filter((g) => !both.includes(g));
  const w = hers.filter((g) => !both.includes(g));
  const order = [...both];
  for (let i = 0; i < Math.max(h.length, w.length); i++) order.push(...[h[i], w[i]].filter(isGoal));
  let sum = 0;
  const jars = order.slice(0, 5).sort((a, b) => GOALS[a] - GOALS[b]).map((id): Jar => {
    sum += GOALS[id];
    const who = both.includes(id) ? "both" : his.includes(id) ? "husband" : "wife";
    return { id, price: GOALS[id], who, weeks: Math.ceil(sum / perWeek) };
  });
  return { jars, later: order.slice(5) };
}

/** One jar at a time: what is left over starts the next. */
export function fill(jars: Pick<Jar, "price">[], saved: number) {
  return jars.map((j) => {
    const got = Math.min(j.price, Math.max(0, saved));
    saved -= got;
    return got;
  });
}

/** He always moves. The family waits on a red day and joins him on the next green or yellow one. */
export function board(days: Pick<Day, "result" | "earned">[]) {
  let family = 0;
  days.forEach((d, i) => { if (d.result !== "red") family = i + 1; });
  return { him: days.length, family, saved: days.reduce((a, d) => a + d.earned, 0), dry: days.filter((d) => d.result === "green").length };
}

/** 0 = Monday … 6 = Sunday, for a date written YYYY-MM-DD. */
export const weekday = (date: string) => (new Date(date + "T00:00:00Z").getUTCDay() + 6) % 7;
/** Only a dry day on a day he usually drinks saves money. */
export const earns = (result: Result, date: string, usual: number[], spend: number) =>
  result === "green" && usual.includes(weekday(date)) ? spend : 0;

/** null until he has recorded a full first week. */
export function firstWeekWon(days: Pick<Day, "result">[]) {
  const week = days.slice(0, FIRST_WEEK.days);
  if (week.length < FIRST_WEEK.days) return null;
  return week.filter((d) => d.result === "green").length >= FIRST_WEEK.need;
}
