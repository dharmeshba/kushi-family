"use client";
import { useEffect, useRef, useState } from "react";
import { board, DAYS, fill, GOALS, type Goal, type Result } from "@/lib/game";
import { Pic, type PicName } from "./Pic";

const SPEND = 400, WALK = 900, ROW = 6;
const JARS: { id: Goal; pic: PicName; name: string }[] = [
  { id: "meal", pic: "st-meal", name: "Meal out" }, { id: "books", pic: "st-books", name: "School books" }, { id: "paint", pic: "st-paint", name: "Paint a room" },
  { id: "fees", pic: "st-bag", name: "School fees" }, { id: "scooter", pic: "st-scooter", name: "Scooter, first year" },
];
const PRICES = JARS.map((j) => ({ price: GOALS[j.id] }));
type Day = { result: Result; earned: number };
/** This family's board starts on a Wednesday, and he usually drinks on Wednesdays, Fridays and Saturdays. */
const usual = (n: number) => [1, 3, 4].includes(n % 7);
const day = (n: number, result: Result): Day => ({ result, earned: result === "green" && usual(n) ? SPEND : 0 });
const START = [1, 2, 3].map((n) => day(n, "green"));
const rs = (n: number) => "₹" + n.toLocaleString("en-IN");

/** The middle of a square, in 380ths of the screen's width. The path turns at the end of each row. */
function spot(n: number) {
  const r = Math.floor((n - 1) / ROW), c = (n - 1) % ROW;
  return { x: 7 + (r % 2 ? ROW - 1 - c : c) * 61 + 30.5, y: 14 + r * 58 };
}
/** The day each jar fills if he stays dry from here. */
function dueDays(days: Day[]) {
  const due: Record<number, PicName> = {};
  let sum = 0, got = 0, n = 0;
  for (const [i, { price }] of PRICES.entries()) {
    sum += price;
    while (got < sum && n < DAYS) { n++; got += days[n - 1]?.earned ?? (usual(n) ? SPEND : 0); }
    if (got < sum) break;
    due[n] = JARS[i].pic;
  }
  return due;
}
const jarPic = (r: number): PicName => r >= 1 ? "jar-full" : r >= .75 ? "jar-threequarter" : r >= .5 ? "jar-half" : r > 0 ? "jar-quarter" : "jar-empty";
const TINY: [PicName, number, number, boolean][] = [["p-tamil", -15, 12, true], ["p-woman", 15, 12, false], ["p-girl", -13, 2, false], ["p-boy", 13, 2, false]];

/** A working copy of the app's home screen, with the family it moves. Nothing here is saved or sent. */
export default function Board() {
  const [days, setDays] = useState(START);
  const [step, setStep] = useState<"ask" | "truth" | "walk" | "done">("ask");
  const next = useRef<HTMLButtonElement>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (step === "truth" || step === "done") next.current?.focus({ preventScroll: true }); }, [step]);

  const { him, family, saved } = board(days), today = step === "ask" || step === "truth" ? days.length + 1 : days.length;
  const got = fill(PRICES, step === "walk" ? saved - days[days.length - 1].earned : saved), due = dueDays(days), last = days[days.length - 1];
  const filling = got.findIndex((g, i) => g < PRICES[i].price);
  const before = fill(PRICES, saved - last.earned), filled = step === "done" ? got.findIndex((g, i) => g === PRICES[i].price && before[i] < g) : -1;
  const over = [him, family].flatMap((n) => [n, 2 * ROW * Math.ceil(n / ROW) + 1 - n]);

  function record(result: Result) {
    setDays((d) => [...d, day(d.length + 1, result)]);
    setStep("walk");
    timer.current = setTimeout(() => setStep("done"), WALK);
  }
  const moving = (isHim: boolean) => step === "walk" && (isHim || last.result !== "red") ? " hop" : "";
  const [title, note] = last.result === "green"
    ? [last.earned ? `The whole family moved. ${rs(last.earned)} goes in the jar.` : "The whole family moved.", filled >= 0 ? `${JARS[filled].name}: the jar is full` : ""]
    : last.result === "yellow" ? ["You talked it over. Your family walked with you.", "Nobody moves back."]
    : ["You moved one step. Your family is waiting for you.", "They catch up on your next dry day."];

  return <>
    <div className="w-fam" aria-hidden="true">
      {(["p-tamil", "p-girl", "p-boy", "p-woman"] as const).map((n, i) => <Pic key={n} name={n} eager className={moving(!i)} />)}
    </div>
    <div className="w-phone" role="group" aria-label="Try a day on the board">
      <div className="w-screen"><div className="w-app">
        <div className="w-board">
          {Array.from({ length: DAYS }, (_, i) => {
            const n = i + 1, { x, y } = spot(n), d = days[i], goal = due[n];
            return <i key={n} className={`w-sq ${d?.result ?? (goal ? "goal" : "")}${n === today && !d ? " now" : ""}`} style={{ left: `calc(${x - 28.5} * var(--u))`, bottom: `calc(${y + 2} * var(--u))` }}>
              {goal ? <Pic name={goal} eager /> : over.includes(n) ? "" : n}{!d && !goal && usual(n) && <u />}
            </i>;
          })}
          {TINY.map(([n, dx, dy, isHim]) => {
            const { x, y } = spot(isHim ? him : family), apart = him !== family, left = apart && isHim ? 0 : dx;
            return <span key={n} className="w-tiny" style={{ transform: `translate(calc(${x + left} * var(--u) - 50%), calc(${-y - dy} * var(--u)))` }}><Pic name={n} eager className={moving(isHim)} /></span>;
          })}
          <b className="w-chip">Day {today}</b>
          <b className="w-chip w-heart"><svg width="24" height="22" viewBox="0 0 26 24" aria-hidden="true"><path d="M13 22C3 15 1 10 1.500 6.500 2.200 2 9 0 13 6 17 0 23.800 2 24.500 6.500 25 10 23 15 13 22Z" fill="#C9443F" /></svg>I need help</b>
        </div>
        <div className="w-low">
          <div className="w-jars">
            {JARS.map((j, i) => <div key={j.id} className={i === filling ? "on" : got[i] ? "full" : ""}>
              <span key={got[i]} className={got[i] && got[i] !== before[i] && step === "done" ? "bump" : ""}><Pic name={jarPic(got[i] / PRICES[i].price)} eager /><Pic name={j.pic} eager className="what" /></span>
              <small>{i === filling && got[i] > 0 && `${rs(got[i])} / `}{rs(PRICES[i].price)}</small>
            </div>)}
          </div>
          <div className="w-act" aria-live="polite">
            {step === "ask" && <div className="w-two">
              <button className="w-k teal" onClick={() => record("green")}><svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="15" fill="#fff" /><path d="M10 18l5 5 10-11" fill="none" stroke="#1F7A78" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>I didn&apos;t drink today</button>
              <button className="w-k rose" onClick={() => setStep("truth")}><svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><path d="M7 4h20a5 5 0 0 1 5 5v11a5 5 0 0 1-5 5H17l-8 6v-6H7a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5z" fill="#fff" /><path d="M10 12h14M10 18h9" stroke="#8A4A45" strokeWidth="3" strokeLinecap="round" /></svg>I drank today</button>
            </div>}
            {step === "truth" && <><p><b>Thank you for telling the truth.</b></p><div className="w-two short"><button ref={next} className="w-k sun" onClick={() => record("yellow")}>Talk to Meena</button><button className="w-k mint" onClick={() => record("red")}>Not now</button></div></>}
            {step === "done" && <><p><b>{title}</b>{note && <small>{note}</small>}</p>
              {days.length < DAYS ? <button ref={next} className="w-k sun" onClick={() => setStep("ask")}>Next day</button> : <button ref={next} className="w-k sun" onClick={() => { setDays(START); setStep("ask"); }}>Start again</button>}</>}
          </div>
        </div>
      </div></div>
    </div>
  </>;
}
