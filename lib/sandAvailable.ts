import { useSyncExternalStore } from "react";

const DESKTOP = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";
const MOTION = "(prefers-reduced-motion: no-preference)";
const SAVE_DATA = "(prefers-reduced-data: reduce)";
const FORCED = "(forced-colors: active)";
const ALL = [DESKTOP, MOTION, SAVE_DATA, FORCED];

/** True on a desktop with a mouse, where motion is fine, data is not being saved and colours are the page's own. */
export function sandAvailable() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  const matches = (query: string) => window.matchMedia(query).matches;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return matches(DESKTOP) && matches(MOTION) && !matches(SAVE_DATA) && !matches(FORCED) && connection?.saveData !== true;
}

function subscribe(listener: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const lists = ALL.map((query) => window.matchMedia(query));
  lists.forEach((list) => list.addEventListener?.("change", listener));
  return () => lists.forEach((list) => list.removeEventListener?.("change", listener));
}

/** sandAvailable() as a hook: false while the page is prerendered, then the real answer, kept up to date. */
export function useSandAvailable() {
  return useSyncExternalStore(subscribe, sandAvailable, () => false);
}
