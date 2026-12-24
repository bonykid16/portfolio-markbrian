"use client";

import type { AnchorHTMLAttributes, PointerEvent } from "react";

/** Remember where the pointer is on the link, so the ink in buttons.css grows from there and shrinks back to it. */
function remember(e: PointerEvent<HTMLAnchorElement>) {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${Math.round(e.clientX - box.left)}px`);
  e.currentTarget.style.setProperty("--y", `${Math.round(e.clientY - box.top)}px`);
}

/** A link whose ink fills in from the pointer on hover. Pass colours, border and size in className. */
export function FillLink({ className = "", ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...rest} className={`btn-fill ${className}`.trim()} onPointerEnter={remember} onPointerLeave={remember} />;
}
