import type { Metadata, Viewport } from "next";
import en from "@/i18n/en.json";
import hi from "@/i18n/hi.json";
import kn from "@/i18n/kn.json";
import ml from "@/i18n/ml.json";
import ta from "@/i18n/ta.json";
import te from "@/i18n/te.json";
import Arrive from "./Arrive";
import Board from "./Board";
import { Pic } from "./Pic";
import Savings from "./Savings";
import Streets, { type Street } from "./Streets";
import "./welcome.css";

export const metadata: Metadata = {
  title: "Kushi.family: skip the drink, move your family forward",
  description: "Kushi.family helps men in India drink less, together with the people at home. In six Indian languages.",
  alternates: { canonical: "https://kushi.family/" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#FFC233" };

const street = (lang: string, name: string, t: { hello: string; v_meet: string }, pic: Street["pic"], scene: string): Street => ({ lang, name, hello: t.hello, says: t.v_meet, pic, scene });
const STREETS = [
  street("ta", "Tamil", ta, "p-tamil", "bg-tamil"), street("hi", "Hindi", hi, "p-hindi", "bg-hindi"), street("te", "Telugu", te, "p-telugu", "bg-telugu"),
  street("kn", "Kannada", kn, "p-kannada", "bg-kannada"), street("ml", "Malayalam", ml, "p-malayalam", "bg-malayalam"), street("en", "English", en, "p-boy-grown", "bg-house"),
];
const DAYS = [
  { kind: "green", title: "You didn't drink", text: "Everyone takes a step together. If it's an evening you'd usually drink, that money goes in the jar." },
  { kind: "yellow", title: "You drank, and talked it over", text: "Tell Meena how the evening went. The day turns yellow, and your family walks with you." },
  { kind: "red", title: "You drank", text: "Thank you for saying so. You still take your step. Your family waits, and catches up on your next dry day." },
];
const HELP = [
  ["Get through five minutes", "A joke, a song, a small surprise, until it passes."],
  ["Hear your family", "Play the voice notes they left you."],
  ["Talk to Meena", "Hold the button and say what's on your mind."],
  ["Call home, or a counsellor", "One tap rings her phone, or a free helpline."],
];
const WEEK = ["green", "green", "yellow", "green", "red", "green", "green", "", "", ""];

// This page is served from kushi.family and the app from its own address; see scripts/landing.mjs
const Open = () => <a className="w-k teal w-open" href="https://app.kushi.family/">Open the app</a>;

export default function Welcome() {
  return <main className="wl">
    <section className="w-hero"><div className="w-wrap">
      <div className="w-logo"><svg width="44" height="44" viewBox="0 0 100 100" fill="#1F7A78" aria-hidden="true"><path d="M47 62C18 62 6 42 7 18 34 19 47 36 47 62ZM53 62C82 62 94 42 93 18 66 19 53 36 53 62ZM50 42C39 31 40 16 50 4 60 16 61 31 50 42Z" /><path d="M50 59V76" stroke="#1F7A78" strokeWidth="9" strokeLinecap="round" /><path d="M33 76H67L62 94H38Z" stroke="#1F7A78" strokeWidth="5" strokeLinejoin="round" /></svg>Kushi.family</div>
      <div className="w-words">
        <h1>Skip the drink. <br />Move your family forward.</h1>
        <p>Kushi.family helps men in India drink less, together with the people at home. Say how today went. The money you didn&apos;t spend fills jars for things your family wants.</p>
        <div className="w-go"><Open /><small>Runs in your phone&apos;s browser. <br />No money moves yet.</small></div>
      </div>
      <Board />
    </div></section>

    <section className="w-days"><div className="w-wrap">
      <header><h2>Every day counts. <br />Even the hard ones.</h2><p>Thirty days on a board. Nobody ever moves back, and nobody gets told off.</p></header>
      <div className="w-three">{DAYS.map((d) => <Arrive key={d.kind} className={`w-day ${d.kind}`}>
        <h3>{d.title}</h3><p>{d.text}</p>
        <div className="w-path" aria-hidden="true"><i>3</i><i>4</i>
          <span className="him"><Pic name="p-tamil" /></span>
          <span className="them"><Pic name="p-woman" /><Pic name="p-girl" /><Pic name="p-boy" /></span>
        </div>
      </Arrive>)}</div>
    </div></section>

    <section className="w-money"><div className="w-wrap"><Savings /></div>
      <p className="w-note">Prices are estimates, checked on 25 December 2026. The sum assumes you skip every one of those evenings.</p>
    </section>

    <section className="w-meena">
      <div className="w-wrap"><header><h2>Meena speaks <br />your language.</h2><p>She is the voice inside the app, for the evenings you want to talk to someone. Tap a street to hear her say hello.</p></header></div>
      <Streets streets={STREETS} />
    </section>

    <section className="w-hard"><div className="w-wrap">
      <h2>For the hour when you want a drink.</h2>
      <div className="w-terrace" aria-hidden="true"><Pic name="p-sit-tamil" /></div>
      <dl>{HELP.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
    </div></section>

    <section className="w-her"><div className="w-wrap">
      <header><h2>She sees the days. <br />Not the talks.</h2><p>Invite your wife and she gets the same board on her own phone. Or keep it to yourself and use it alone.</p></header>
      <div className="w-sides">
        <div className="w-side hers"><h3>On her phone</h3><p>Your days, in their true colours, and the jars filling up.</p>
          <div className="w-bit" aria-hidden="true"><div className="w-week">{WEEK.map((c, i) => <i key={i} className={c} />)}</div><div className="w-row"><Pic name="jar-full" /><Pic name="jar-quarter" /><Pic name="jar-empty" /><Pic name="jar-empty" /></div></div>
          <span className="w-who"><Pic name="p-woman" /></span></div>
        <div className="w-side his"><h3>Only on yours</h3><p>What you tell Meena, and your answers about your health.</p>
          <div className="w-bit w-chat" aria-hidden="true"><span>How was the evening?</span><span className="me">Friends called. I nearly went.</span><span>What made you stay?</span></div>
          <span className="w-who"><Pic name="p-tamil" /></span></div>
      </div>
    </div></section>

    <section className="w-safe"><div className="w-wrap">
      <div><h2>Meena is a friend, <br />not a doctor.</h2><p>If your hands shake or you sweat when you skip a day, don&apos;t stop suddenly. See a doctor first. If anyone is in danger, call now.</p></div>
      <div className="w-nums">
        <a href="tel:14416"><span><b>Tele MANAS counsellors</b>Free, day and night</span><strong>14416</strong></a>
        <a href="tel:112"><span><b>Emergency</b>Danger, or someone very ill</span><strong>112</strong></a>
      </div>
    </div></section>

    <section className="w-end">
      <h2>A happy family, <br />one day at a time.</h2><Open /><p>On Android, open it in Chrome and add it to your home screen.</p>
      <div className="w-mark" aria-hidden="true"><span className="tree"><Pic name="st-tree6" /></span><span className="all"><Pic name="p-tamil" /><Pic name="p-woman" /><Pic name="p-girl" /><Pic name="p-boy" /></span><b>Kushi.family</b></div>
      <footer><div className="w-wrap"><span>Made for the Sarvam Year-End Hackathon, December 2026</span><a href="https://github.com/dharmeshba/kushi-family">See the code on GitHub</a></div></footer>
    </section>
  </main>;
}
