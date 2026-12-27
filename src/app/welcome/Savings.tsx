"use client";
import { useState, type CSSProperties } from "react";
import { GOALS, type Goal } from "@/lib/game";
import { Pic, type PicName } from "./Pic";

const THINGS: { id: Goal; pic: PicName; name: string }[] = [
  { id: "meal", pic: "st-meal", name: "Meal out" }, { id: "books", pic: "st-books", name: "School books, 1 year" }, { id: "paint", pic: "st-paint", name: "Paint a room" },
  { id: "fees", pic: "st-bag", name: "School fees, 1 year" }, { id: "trip", pic: "st-case", name: "Family trip" }, { id: "scooter", pic: "st-scooter", name: "Scooter, first year" },
  { id: "gold", pic: "st-bangles", name: "Gold, 4 grams" }, { id: "college", pic: "st-college", name: "College, 1 year" }, { id: "home", pic: "st-key", name: "Home down payment" },
];
const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const LOW = 50, HIGH = 2000;
const rs = (n: number) => "₹" + n.toLocaleString("en-IN");

export default function Savings() {
  const [spend, setSpend] = useState(400), [days, setDays] = useState([2, 4, 5]);
  const year = spend * days.length * 52, can = THINGS.filter((t) => GOALS[t.id] <= year).slice(-4);
  const tree: PicName = year < 10_000 ? "st-tree3" : year < 30_000 ? "st-tree4" : year < 60_000 ? "st-tree5" : "st-tree6";
  return <>
    <div className="w-calc">
      <h2>What else could those evenings pay for?</h2>
      <label className="w-spend"><span>A usual evening costs</span><output>{rs(spend)}</output>
        <input type="range" min={LOW} max={HIGH} step={50} value={spend} aria-valuetext={rs(spend)} onChange={(e) => setSpend(+e.target.value)} style={{ "--v": `${(spend - LOW) / (HIGH - LOW) * 100}%` } as CSSProperties} />
      </label>
      <fieldset><legend>On these evenings</legend>
        {WEEK.map((d, i) => { const on = days.includes(i); return <button key={d} type="button" className={`w-k ${on ? "teal" : "white"}`} aria-pressed={on} aria-label={d} onClick={() => setDays(on ? days.filter((x) => x !== i) : [...days, i])}>{d[0]}</button>; })}
      </fieldset>
    </div>
    <div className="w-year">
      <p aria-live="polite">In one year<strong>{rs(year)}</strong>{can.length ? can.length > 1 ? "Enough for any one of these" : "Enough for this" : "Pick an evening to begin"}</p>
      <div className="w-tree">
        <span key={tree}><Pic name={tree} /></span>
        <ul>{can.map((t) => <li key={t.id}><Pic name={t.pic} /><div>{t.name}<b>{rs(GOALS[t.id])}</b></div></li>)}</ul>
      </div>
    </div>
  </>;
}
