/** Every picture's real size in pixels, so each is enlarged by a whole amount and keeps its square edges. */
const SIZE = {
  "p-tamil": [50, 112], "p-hindi": [50, 112], "p-telugu": [50, 112], "p-kannada": [50, 112], "p-malayalam": [50, 112], "p-boy-grown": [48, 113],
  "p-woman": [50, 112], "p-girl": [40, 82], "p-boy": [41, 84], "p-sit-tamil": [70, 111],
  "jar-empty": [34, 51], "jar-quarter": [34, 51], "jar-half": [34, 51], "jar-threequarter": [34, 51], "jar-full": [34, 51],
  "st-meal": [53, 35], "st-books": [48, 43], "st-paint": [41, 48], "st-bag": [42, 48], "st-case": [60, 61], "st-scooter": [69, 51], "st-bangles": [59, 34], "st-college": [58, 49], "st-key": [54, 49],
  "st-tree3": [22, 35], "st-tree4": [37, 50], "st-tree5": [51, 65], "st-tree6": [69, 86],
} as const;
export type PicName = keyof typeof SIZE;

/** One piece of pixel art. Its size on screen is its real size times --z, a length such as 2px. */
export function Pic({ name, className, eager }: { name: PicName; className?: string; eager?: boolean }) {
  const [w, h] = SIZE[name];
  // eslint-disable-next-line @next/next/no-img-element -- next/image would resample the pixels
  return <img src={`/art/${name}.webp`} alt="" width={w} height={h} loading={eager ? undefined : "lazy"} draggable={false} className={className} style={{ width: `calc(${w} * var(--z))`, height: `calc(${h} * var(--z))` }} />;
}
