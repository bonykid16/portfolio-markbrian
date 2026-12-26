/** The decorative browser bar on a website card: three window dots (the Mac colours) and the address. */
export function BrowserBar({ address }: { address: string }) {
  return (
    <div aria-hidden="true" className="flex items-center border-b border-line bg-surface px-4 py-2.5">
      <div className="flex gap-1.5">
        <span data-dot="close" className="bar-dot size-2.5 rounded-full" />
        <span data-dot="min" className="bar-dot size-2.5 rounded-full" />
        <span data-dot="zoom" className="bar-dot size-2.5 rounded-full" />
      </div>
      <div className="mx-auto flex max-w-[70%] items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-0.5 text-[11px] text-muted">
        <svg viewBox="0 0 16 16" className="size-3 shrink-0">
          <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        <span className="truncate">{address}</span>
      </div>
      <div className="w-[2.6rem]" />
    </div>
  );
}
