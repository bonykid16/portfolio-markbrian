/** Clips that start on their own (the scanner screen, the demo reels): not with reduced motion, not with saved data. */
export function canAutoplay() {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: no-preference)").matches &&
    !saveData
  );
}
