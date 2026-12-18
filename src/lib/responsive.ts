/** Images that have smaller WebP copies in public/assets/img, named <name>-<width>.webp.
 *  If the editor picks an image that isn't listed (e.g. a new photo), the original is used as-is.
 *  To add one: create the WebP copies, then add its path and widths here. */
export const RESPONSIVE: Record<string, number[]> = {
  "/assets/img/john-roberts.jpg": [400, 600, 760],
};

/** WebP srcset for an image, or undefined if it has no smaller copies. */
export function webpSrcset(src?: string | null): string | undefined {
  if (!src) return undefined;
  const widths = RESPONSIVE[src];
  if (!widths) return undefined;
  const base = src.replace(/\.[a-z]+$/i, "");
  return widths.map((w) => `${base}-${w}.webp ${w}w`).join(", ");
}
