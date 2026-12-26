import { FillLink } from "@/components/FillLink";
import type { CaseSpec } from "@/content/types";

function Row({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={`border-b border-line py-3 text-left ${wide ? "col-span-2" : ""}`}>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-[15px] leading-normal">{children}</dd>
    </div>
  );
}

/** The fixed facts of a case study. The same rows, in the same order, for every project. */
export function SpecSheet({ spec, code }: { spec: CaseSpec; code?: string }) {
  return (
    <div>
      <dl className="grid grid-cols-2 gap-x-6">
        <Row label="Objective" wide>{spec.objective}</Row>
        <Row label="Role">{spec.role}</Row>
        <Row label="Status">{spec.status}</Row>
        {spec.fonts && spec.fonts.length > 0 && (
          <Row label="Fonts">
            <ul>
              {spec.fonts.map((font) => (
                <li key={font.role}>
                  {font.role}: {font.name}
                </li>
              ))}
            </ul>
          </Row>
        )}
        {spec.madeWith && <Row label="Made with">{spec.madeWith}</Row>}
        {spec.colors && spec.colors.length > 0 && (
          <Row label="Colours" wide>
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
              {spec.colors.map((color) => (
                <li key={color.hex} className="flex items-center gap-2.5">
                  <span
                    data-swatch
                    aria-hidden="true"
                    className="size-4 shrink-0 rounded-full border border-line"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span>
                    {color.name} <span className="text-muted">{color.hex}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Row>
        )}
        <Row label="Stack" wide>
          {spec.stack.join(", ")}
        </Row>
        {spec.skills && spec.skills.length > 0 && (
          <Row label="Skills" wide>
            {spec.skills.join(", ")}
          </Row>
        )}
      </dl>

      {code && (
        <div className="mt-6">
          <FillLink
            href={code}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center rounded-full border border-ink px-6 text-sm font-medium motion-safe:transition-colors hover:text-paper focus-visible:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            View the code on GitHub
          </FillLink>
        </div>
      )}
    </div>
  );
}
