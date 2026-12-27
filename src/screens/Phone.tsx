"use client";
import { useEffect } from "react";

const mounted = new WeakSet<Element>();

/** Draws one set of screens, then hands them to their script. The script runs once, even when React mounts twice in development. */
export default function Phone({ html, screens }: { html: string; screens: "start" | "home" }) {
  useEffect(() => {
    const phone = document.getElementById("phone")!;
    if (mounted.has(phone)) return;
    mounted.add(phone);
    navigator.serviceWorker?.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
    (screens === "start" ? import("./start") : import("./home")).then((m) => m.mount());
  }, [screens]);
  return <main id="phone" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
