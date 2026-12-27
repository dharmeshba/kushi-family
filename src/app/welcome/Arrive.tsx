"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Holds its people one step back until it scrolls into view, then lets them walk. Without scripts they are already there. */
export default function Arrive({ children, className }: { children: ReactNode; className: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const e = box.current!;
    e.classList.add("wait");
    const seen = new IntersectionObserver(([x]) => { if (x.isIntersecting) { e.classList.remove("wait"); e.classList.add("went"); seen.disconnect(); } }, { threshold: .75 });
    seen.observe(e);
    return () => seen.disconnect();
  }, []);
  return <div ref={box} className={className}>{children}</div>;
}
