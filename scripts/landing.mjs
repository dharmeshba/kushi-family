// Copies the built landing page and only the files it uses into landing/, a static site for kushi.family.
// Run after `next build`. The app itself is hosted separately, at app.kushi.family.
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";

const OUT = "landing", page = await readFile(".next/server/app/welcome.html", "utf8");
await rm(OUT, { recursive: true, force: true });
await mkdir(`${OUT}/voice`, { recursive: true });
await cp(".next/static", `${OUT}/_next/static`, { recursive: true });
for (const d of ["art", "fonts"]) await cp(`public/${d}`, `${OUT}/${d}`, { recursive: true });
for (const l of ["en", "hi", "kn", "ml", "ta", "te"]) await cp(`public/voice/${l}-meet.mp3`, `${OUT}/voice/${l}-meet.mp3`);
await cp("src/app/icon.png", `${OUT}/icon.png`);
// The app's manifest would let someone install this page instead of the app
await writeFile(`${OUT}/index.html`, page.replace(/<link rel="manifest"[^>]*>/, ""));
await writeFile(`${OUT}/_headers`, "/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable\n");
