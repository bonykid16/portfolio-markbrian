import type { ReactNode } from "react";

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** The decorative top of the browser window: the three dots (the Mac colours), one open tab, and the address row. */
export function BrowserBar({ title, address }: { title: string; address: string }) {
  return (
    <div aria-hidden="true" className="text-left text-chrome-text">
      <div className="flex items-end gap-4 px-4 pt-2">
        <div className="flex gap-1.5 self-center pb-1">
          <span data-dot="close" className="bar-dot size-2.5 rounded-full" />
          <span data-dot="min" className="bar-dot size-2.5 rounded-full" />
          <span data-dot="zoom" className="bar-dot size-2.5 rounded-full" />
        </div>
        <div className="relative flex w-44 min-w-0 items-center gap-2 rounded-t-lg bg-chrome-bar px-3 py-1.5 text-[11px]">
          {/* The two small curves where the tab meets the row below it. */}
          <svg viewBox="0 0 8 8" className="absolute bottom-0 -left-2 size-2 text-chrome-bar">
            <path d="M8 0V8H0A8 8 0 0 0 8 0Z" fill="currentColor" />
          </svg>
          <svg viewBox="0 0 8 8" className="absolute -right-2 bottom-0 size-2 text-chrome-bar">
            <path d="M0 0V8H8A8 8 0 0 1 0 0Z" fill="currentColor" />
          </svg>
          <span className="min-w-0 flex-1 truncate">{title}</span>
          <svg viewBox="0 0 16 16" className="size-2.5 shrink-0">
            <path d="M3 3l10 10M13 3L3 13" {...stroke} />
          </svg>
        </div>
        <svg viewBox="0 0 16 16" className="mb-1.5 size-3 shrink-0">
          <path d="M8 2v12M2 8h12" {...stroke} />
        </svg>
      </div>

      <div className="flex items-center gap-3 bg-chrome-bar px-4 py-1.5">
        <svg viewBox="0 0 16 16" className="size-3.5 shrink-0">
          <path d="M14 8H2M7 3L2 8l5 5" {...stroke} />
        </svg>
        <svg viewBox="0 0 16 16" className="size-3.5 shrink-0 opacity-40">
          <path d="M2 8h12M9 3l5 5-5 5" {...stroke} />
        </svg>
        <svg viewBox="0 0 16 16" className="size-3.5 shrink-0">
          <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 1.8v3h-3" {...stroke} />
        </svg>
        <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full bg-chrome px-3 py-1 text-[11px]">
          <svg viewBox="0 0 16 16" className="size-3 shrink-0">
            <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" {...stroke} />
            <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" {...stroke} />
          </svg>
          <span className="truncate">{address}</span>
        </div>
      </div>
    </div>
  );
}

/** A charcoal browser window with the site inside it, and a thin charcoal edge all round. */
export function BrowserWindow({ title, address, children }: { title: string; address: string; children: ReactNode }) {
  return (
    <div data-browser-window className="overflow-hidden rounded-2xl bg-chrome">
      <BrowserBar title={title} address={address} />
      <div className="px-1 pb-1">
        <div className="overflow-hidden rounded-b-xl">{children}</div>
      </div>
    </div>
  );
}
