/** A green "online" dot, like the one on a messenger avatar. Decorative: the text next to it says the status. */
export function StatusDot({ ping = false }: { ping?: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-testid="status-dot"
      className="relative inline-block size-2.5 shrink-0 rounded-full bg-online"
    >
      {ping ? <span className="status-ping absolute inset-0 rounded-full bg-online" /> : null}
    </span>
  );
}
