"use client";

import { useEffect, useRef, useState } from "react";
import { SlideLabel } from "@/components/SlideLabel";
import { SITE } from "@/content/site";

const linkClass =
  "flex min-h-11 items-center rounded-full px-3 py-2 text-sm text-muted md:min-h-0 hover:text-accent focus-visible:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";
const contactClass =
  "btn-slide flex min-h-11 items-center rounded-full bg-ink px-4 py-2 text-sm md:min-h-0 font-medium text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      // The menu hides, so put focus back on the button that opened it.
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header id="top" className="sticky top-0 z-40 border-b border-line bg-paper">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between px-5 py-3 md:px-8 md:py-4">
        <a
          href="#top"
          className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full text-[15px] md:min-h-0 font-bold tracking-[-0.02em] hover:text-accent focus-visible:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {SITE.name}
        </a>
        <button
          ref={menuButton}
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((value) => !value)}
          className="min-h-11 rounded-full border border-line px-4 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:hidden"
        >
          Menu
        </button>
        <nav
          id="site-menu"
          aria-label="Main"
          className={`${open ? "block" : "hidden"} w-full pt-4 md:block md:w-auto md:pt-0`}
        >
          <ul className="flex flex-col items-stretch gap-1 md:flex-row md:items-center">
            {SITE.nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={item.label === "Contact" ? contactClass : linkClass}
                >
                  {item.label === "Contact" ? <SlideLabel>{item.label}</SlideLabel> : item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
