"use client";
import { useEffect, useRef, useState } from "react";
import { Pic, type PicName } from "./Pic";

export type Street = { lang: string; name: string; hello: string; says: string; pic: PicName; scene: string };

/** Six streets. Each plays the same hello from Meena, in that street's language, from the app's own recordings. */
export default function Streets({ streets }: { streets: Street[] }) {
  const [at, setAt] = useState(0), [on, setOn] = useState(false), [near, setNear] = useState(false);
  const box = useRef<HTMLDivElement>(null), sound = useRef<HTMLAudioElement>(null);
  // The six Indian-script fonts are large, so they load only when he scrolls close
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); seen.disconnect(); } }, { rootMargin: "800px" });
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);
  function play(i: number) {
    const a = sound.current!;
    if (on && i === at) return a.pause();
    setAt(i);
    a.src = `/voice/${streets[i].lang}-meet.mp3`;
    a.play().catch(() => setOn(false));
  }
  const font = (lang: string) => near && lang !== "en" ? { fontFamily: `Anek-${lang},Anek,sans-serif` } : undefined;
  return <div ref={box}>
    <div className="w-streets">
      {streets.map((s, i) => <button key={s.lang} className={`w-street${i === at ? " at" : ""}${on && i === at ? " on" : ""}`} aria-pressed={on && i === at} aria-label={`Hear Meena in ${s.name}`} onClick={() => play(i)}>
        <i style={{ backgroundImage: `url(/art/${s.scene}.webp)` }} className={s.scene} />
        <Pic name={s.pic} />
        <span className="w-hello"><span><b lang={s.lang} style={font(s.lang)}>{s.hello}</b>{s.name}</span>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2B1B2E" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="#2B1B2E" /><path d="M15.500 9.200a4 4 0 0 1 0 5.600" /><path d="M18.300 6.500a8 8 0 0 1 0 11" /></svg></span>
      </button>)}
    </div>
    <div className={`w-says${on ? " on" : ""}`}>
      <span aria-hidden="true">{[10, 22, 32, 16, 26, 38, 19, 29, 13].map((h, i) => <i key={i} style={{ height: h, animationDelay: `${-i * .17}s` }} />)}</span>
      <p lang={streets[at].lang} style={font(streets[at].lang)}>{streets[at].says}</p>
    </div>
    <audio ref={sound} preload="none" onPlaying={() => setOn(true)} onPause={() => setOn(false)} onEnded={() => setOn(false)} />
  </div>;
}
