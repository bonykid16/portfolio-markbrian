"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * A list item whose card glides in from one side the first time it scrolls into view.
 * The card is always on the page; the glide (in globals.css) only plays once it is visible,
 * so nothing is hidden when scripts are slow or off.
 */
export function GlideIn({
  side,
  delay = 0,
  children,
}: {
  side: "left" | "right";
  delay?: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry], observer) => {
        if (!entry.isIntersecting) return;
        setVisible(true);
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <li
      ref={ref}
      className="min-w-0"
      data-glide={side}
      data-reveal={visible ? "visible" : "hidden"}
      style={{ "--reveal-delay": `${delay}s` } as CSSProperties}
    >
      {children}
    </li>
  );
}
