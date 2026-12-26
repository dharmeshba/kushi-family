export const LANGS = ["ta", "hi", "te", "kn", "ml", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const OUTFITS = ["tamil", "hindi", "telugu", "kannada", "malayalam"] as const;
export type Outfit = (typeof OUTFITS)[number];
export const outfitFor: Record<Lang, Outfit> = {
  ta: "tamil", hi: "hindi", te: "telugu", kn: "kannada", ml: "malayalam", en: "tamil",
};
export type Look = { outfit: Outfit; skin: number; moustache: boolean; glasses: boolean };
export type Role = "husband" | "wife";
export const SEATS = ["husband", "wife", "demo-husband", "demo-wife"] as const;
export type Seat = (typeof SEATS)[number];
export const roleOf = (seat: Seat) => seat.replace("demo-", "") as Role;

export const DAYS = 28;
/** Dry days a week that light up that week's ladder. */
export const LADDER = 5;

export type Result = "dry" | "drank";
export type Goal = { id: string; name: string; amount: number; setBy: Role };
export type State = {
  role: Role;
  lang: Lang;
  demo: boolean;
  today: number;
  weekday: number;
  target: number;
  spend: number;
  usual: number[];
  days: { day: number; result: Result; earned: number }[];
  goal: Goal | null;
  suggested: Goal | null;
  /** Savings towards the current goal. */
  jar: number;
  /** Savings she has confirmed towards the current goal. */
  received: number;
  /** Savings he has not sent yet. */
  unsent: number;
  pending: { id: string; amount: number } | null;
  deposit: string;
  husband: { name: string; look: Look };
  wife: { name: string | null; phone: string | null; upi: string | null; joined: boolean };
  muted: boolean;
  /** The latest voice message from the other phone. */
  note: { id: string; day: number | null } | null;
  vapid: string | null;
};

export const weekly = (spend: number, usual: number[]) => spend * usual.length;
export const monthly = (spend: number, usual: number[]) => Math.round((weekly(spend, usual) * 52) / 12);
/** What drinking half as often keeps over a number of months. */
export const halfSaved = (spend: number, usual: number[], months: number) =>
  Math.round((weekly(spend, usual) * 52 * months) / 12 / 2);
/** One more dry day a week than he has now. */
export const weeklyGoal = (usual: number[]) => Math.min(7, 8 - usual.length);
/** Four weeks of that, always leaving room for two hard days. */
export const targetFor = (usual: number[]) => Math.min(DAYS - 2, weeklyGoal(usual) * 4);

/** Weekday (0 = Sunday) of a board day, given today's board day and weekday. */
export const weekdayOf = (day: number, s: Pick<State, "today" | "weekday">) =>
  (((s.weekday + day - s.today) % 7) + 7) % 7;
export const isUsual = (day: number, s: Pick<State, "today" | "weekday" | "usual">) =>
  s.usual.includes(weekdayOf(day, s));
export const dryCount = (s: Pick<State, "days">) => s.days.filter((d) => d.result === "dry").length;
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
