import en from "./en.json";
import hi from "./hi.json";
import kn from "./kn.json";
import ml from "./ml.json";
import ta from "./ta.json";
import te from "./te.json";
import type { Lang } from "@/lib/game";

export type Key = keyof typeof en;
export type Vars = Record<string, string | number>;
const DICT: Record<Lang, Partial<Record<Key, string>>> = { en, hi, kn, ml, ta, te };

export const translate = (lang: Lang, key: Key, vars: Vars = {}) =>
  (DICT[lang][key] ?? en[key]).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
