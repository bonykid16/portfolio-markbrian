"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const clientYear = () => new Date().getFullYear();
// While the page is prerendered there is no "now": keep the space, fill the year in the browser.
const serverYear = () => null;

export function FooterYear() {
  const year = useSyncExternalStore(subscribe, clientYear, serverYear);
  if (year === null) {
    return (
      <span aria-hidden="true" className="invisible">
        &copy; 0000
      </span>
    );
  }
  return <span>&copy; {year}</span>;
}
