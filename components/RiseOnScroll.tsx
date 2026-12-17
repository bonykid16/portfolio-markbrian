"use client";

import { useEffect } from "react";

/**
 * Plays the soft rise once: hides the `.rise` blocks that are still below the fold and reveals each
 * one as it scrolls into view. Renders nothing. Without JavaScript nothing is ever hidden, and
 * blocks already on screen (or above it) are left alone.
 */
export function RiseOnScroll() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const fold = window.innerHeight * 0.85;
    const blocks = Array.from(document.querySelectorAll<HTMLElement>(".rise")).filter(
      (el) => el.getBoundingClientRect().top >= fold,
    );

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          target.classList.add("rise-in");
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0 },
    );

    // Once it has arrived, drop both classes so the block's own styles and transitions are back.
    const settle = (el: Element) => el.classList.remove("rise-hidden", "rise-in");
    const onTransitionEnd = (event: Event) => {
      // Transitions inside the block bubble up here too; only the block's own one counts.
      if (event.target === event.currentTarget) settle(event.target as Element);
    };

    for (const el of blocks) {
      el.classList.add("rise-hidden");
      el.addEventListener("transitionend", onTransitionEnd);
      observer.observe(el);
    }

    return () => {
      observer.disconnect();
      for (const el of blocks) {
        el.removeEventListener("transitionend", onTransitionEnd);
        settle(el);
      }
    };
  }, []);

  return null;
}
