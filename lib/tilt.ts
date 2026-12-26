/** Shared by the things that lean toward the mouse (the scanner, the website cards). */

/** Only a mouse tilts anything, and only when motion is allowed (the CSS has the same conditions). */
export function canTilt() {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    window.matchMedia("(prefers-reduced-motion: no-preference)").matches
  );
}

export const degrees = (n: number) => `${Number(n.toFixed(2))}deg`;

/**
 * How far to lean, in degrees, for a pointer over a box: `ry` is positive when the pointer is on the right,
 * `rx` is positive when it is at the top. Zero at the middle, `max` at the edge. Null when the box has no size.
 */
export function lean(clientX: number, clientY: number, box: DOMRect, max: number) {
  if (!box.width || !box.height) return null;
  const x = Math.min(1, Math.max(0, (clientX - box.left) / box.width));
  const y = Math.min(1, Math.max(0, (clientY - box.top) / box.height));
  return { rx: (0.5 - y) * 2 * max, ry: (x - 0.5) * 2 * max };
}
