import type { ReactNode } from "react";
import { PictureGroup } from "@/components/CaseShot";
import { CheckList } from "@/components/CheckList";
import type { CasePhases as Phases, CaseScores, CaseSpec } from "@/content/types";
import { PHASES, SECURITY_CHECKS, SEO_CHECKS, type PhaseId } from "@/lib/caseTemplate";

function Phase({ id, lead, children }: { id: PhaseId; lead: string; children: ReactNode }) {
  const at = PHASES.findIndex((phase) => phase.id === id);
  return (
    <section id={id} data-phase aria-labelledby={`${id}-title`} className="scroll-mt-32 border-t border-line py-16 md:py-24">
      <h2
        id={`${id}-title`}
        className="text-balance text-center text-[clamp(2rem,4.6vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.04em]"
      >
        {`${at + 1}. ${PHASES[at].name}`}
      </h2>
      <p className="mx-auto mt-4 max-w-[60ch] text-balance text-center text-[17px] leading-[1.65] text-muted">{lead}</p>
      {children}
    </section>
  );
}

function Facts({ rows }: { rows: [label: string, text: string][] }) {
  return (
    <dl className="mt-12 grid border-t border-ink md:grid-cols-3 md:gap-x-8 md:border-t-0">
      {rows.map(([label, text]) => (
        <div key={label} className="border-b border-line py-4 text-[15px] leading-normal md:border-b-0 md:border-t md:border-ink">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="mt-1">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

function Checks({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <div id={id} className="mt-16 scroll-mt-32">
      <h3 className="text-center text-2xl font-semibold leading-[1.2] tracking-[-0.02em]">{title}</h3>
      {children}
    </div>
  );
}

function Scores({ scores }: { scores: CaseScores }) {
  const items: [string, number][] = [
    ["Performance", scores.performance],
    ["Accessibility", scores.accessibility],
    ["Best practices", scores.bestPractices],
    ["SEO", scores.seo],
  ];
  return (
    <>
      <ul aria-label="Google Lighthouse scores" className="mx-auto mt-10 grid max-w-[52rem] grid-cols-2 gap-4 md:grid-cols-4">
        {items.map(([name, score]) => (
          <li key={name} className="rounded-2xl border border-line bg-surface p-5 text-center">
            <span className="block text-4xl font-semibold leading-tight tracking-[-0.04em]">{score}</span>
            <span className="mt-1 block text-sm text-muted">{name}</span>
          </li>
        ))}
      </ul>
      <p className="mx-auto mt-4 max-w-[60ch] text-balance text-center text-sm leading-normal text-muted">{scores.measured}</p>
    </>
  );
}

/** The fonts at a readable size and the palette in large swatches. --font-case-* are set by the page of the project. */
function TypeAndColour({ spec, sample }: { spec: CaseSpec; sample: string }) {
  return (
    <>
      <div className="mt-12 grid gap-8 md:grid-cols-2">
        {spec.fonts?.map(({ role, name }, i) => {
          const face = i === 0 ? "font-[family-name:var(--font-case-headings)]" : "font-[family-name:var(--font-case-text)]";
          return (
            <div key={role} className="min-w-0 border-t border-ink pt-4">
              <p className="text-sm text-muted">
                {role}: {name}
              </p>
              <p className={`mt-2 text-[clamp(2.25rem,5vw,3.25rem)] leading-[1.15] [overflow-wrap:anywhere] ${face}`}>{sample}</p>
              <p aria-hidden="true" className={`mt-2 text-[17px] leading-[1.65] [overflow-wrap:anywhere] ${face}`}>
                ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789
              </p>
            </div>
          );
        })}
      </div>
      <ul className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(7.25rem,1fr))] gap-4">
        {spec.colors?.map(({ name, hex }) => (
          <li key={hex} className="text-[15px] leading-normal">
            <span data-swatch aria-hidden="true" className="mb-2.5 block h-24 rounded-2xl border border-line" style={{ backgroundColor: hex }} />
            <span className="block">{name}</span>
            <span className="block text-sm text-muted">{hex}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

/** The seven phases of the software development life cycle. The same rows, in the same order, for every project. */
export function CasePhases({ phases, spec }: { phases: Phases; spec: CaseSpec }) {
  const { plan, requirements, design, build, test, launch, maintain } = phases;
  return (
    <>
      <Phase id="plan" lead={plan.lead}>
        <Facts rows={[["Problem", plan.problem], ["Built for", plan.builtFor], ["Left out on purpose", plan.leftOut]]} />
      </Phase>

      <Phase id="requirements" lead={requirements.lead}>
        <Facts rows={[["Must do", requirements.mustDo], ["Rules", requirements.rules], ["Limits", requirements.limits]]} />
        {requirements.groups?.map((group) => <PictureGroup key={group.title} group={group} />)}
      </Phase>

      <Phase id="design" lead={design.lead}>
        <TypeAndColour spec={spec} sample={design.sample} />
        {design.groups.map((group) => <PictureGroup key={group.title} group={group} />)}
      </Phase>

      <Phase id="build" lead={build.lead}>
        <Facts rows={[["Pages", build.pages], ["Data", build.data], ["The hard part", build.hardPart]]} />
        {build.groups.map((group) => <PictureGroup key={group.title} group={group} />)}
      </Phase>

      <Phase id="test" lead={test.lead}>
        <Facts rows={[["Automated tests", test.automated], ["Accessibility", test.accessibility], ["Phones", test.phones]]} />
        <Checks id="security" title="Security">
          <CheckList names={SECURITY_CHECKS} checks={test.security} />
          {test.proof && <p className="mx-auto mt-5 max-w-[60ch] text-balance text-center text-[15px] leading-normal">{test.proof}</p>}
        </Checks>
        <PictureGroup group={test.onPhones} phones />
      </Phase>

      <Phase id="launch" lead={launch.lead}>
        <Facts rows={[["Hosting", launch.hosting], ["Code", launch.code], ["Before launch", launch.beforeLaunch]]} />
        <Checks id="seo" title="SEO">
          <CheckList names={SEO_CHECKS} checks={launch.seo} />
          {launch.scores && <Scores scores={launch.scores} />}
        </Checks>
      </Phase>

      <Phase id="maintain" lead={maintain.lead}>
        <Facts rows={[["Version control", maintain.versionControl], ["Backups", maintain.backups], ["Next", maintain.next]]} />
      </Phase>
    </>
  );
}
