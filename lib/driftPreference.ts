import { useSyncExternalStore } from "react";

/** The visitor's choice for the moving background, kept in this browser only. Only "off" is stored. */
const KEY = "particle-drift";

const listeners = new Set<() => void>();
/** Used only when storage is blocked, so the switch still works for this visit. */
let memory: boolean | null = null;

function readOn() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true; // storage blocked: use the default
  }
}

/** Turns the background on or off, remembers it, and tells every component that shows it. */
export function setDriftOn(on: boolean) {
  try {
    if (on) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, "off");
  } catch {
    // Not remembered, but it still changes for this visit.
    memory = on;
  }
  listeners.forEach((listener) => listener());
}

function getOn() {
  const stored = readOn();
  return memory === null ? stored : memory && stored;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener); // another tab changed it
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Whether the visitor wants the background. On until they say otherwise. */
export function useDriftOn() {
  return useSyncExternalStore(subscribe, getOn, () => true);
}

/** True when the visitor asked the browser to save data. */
function savesData() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return connection?.saveData === true || window.matchMedia("(prefers-reduced-data: reduce)").matches;
}

/** Whether the browser and visitor allow the background at all: motion is fine and data is not being saved. */
export function driftAvailable() {
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches) && !savesData();
}

const never = () => () => {};

/** driftAvailable() as a hook: false while the page is prerendered, then the real answer in the browser. */
export function useDriftAvailable() {
  return useSyncExternalStore(never, driftAvailable, () => false);
}
