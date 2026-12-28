import type { Check } from "@/content/types";
import type { CheckStatus } from "@/lib/caseTemplate";

/** A small mark beside the status word: full, half, empty, or a dash. Decoration only; the word says it. */
function Mark({ status }: { status: CheckStatus }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" className={`size-3 shrink-0 ${status === "Not needed" ? "text-muted" : "text-ink"}`}>
      {status === "Not needed" ? (
        <path d="M1.5 6h9" stroke="currentColor" strokeWidth="1.5" />
      ) : (
        <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.5" fill={status === "Done" ? "currentColor" : "none"} />
      )}
      {status === "Part done" && <path d="M6 1a5 5 0 0 1 0 10z" fill="currentColor" />}
    </svg>
  );
}

/** The same checks for every project, in the same order. Only the answers change. */
export function CheckList<Key extends string>({ names, checks }: { names: Record<Key, string>; checks: Record<Key, Check> }) {
  return (
    <ul className="mx-auto mt-8 max-w-[52rem] border-t border-ink">
      {(Object.keys(names) as Key[]).map((key) => (
        <li
          key={key}
          data-check={key}
          className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-b border-line py-3.5 text-[15px] leading-normal md:grid-cols-[15rem_7.5rem_1fr]"
        >
          <span className="font-medium">{names[key]}</span>
          <span className={`flex items-center gap-2 self-start whitespace-nowrap ${checks[key].status === "Not needed" ? "text-muted" : ""}`}>
            <Mark status={checks[key].status} />
            <span>{checks[key].status}</span>
          </span>
          <span className="col-span-2 text-muted md:col-span-1">{checks[key].note}</span>
        </li>
      ))}
    </ul>
  );
}
