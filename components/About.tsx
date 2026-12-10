import type { CSSProperties } from "react";
import { SITE } from "@/content/site";

export function About() {
  const { about } = SITE;
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="mx-auto mt-24 grid max-w-6xl gap-10 px-5 md:mt-32 md:grid-cols-[1.2fr_0.8fr] md:gap-16 md:px-8"
    >
      <div>
        <h2 id="about-heading" className="text-3xl font-bold tracking-[-0.03em] md:text-4xl">
          {about.heading}
        </h2>
        {about.paragraphs.map((text) => (
          <p key={text} className="mt-5 max-w-[56ch] text-[17px] leading-relaxed text-ink/85">
            {text}
          </p>
        ))}
      </div>

      <div className="md:pt-2">
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 border-t border-line pt-4 text-[15px]">
          {about.facts.map((f) => (
            <div key={f.label} className="contents">
              <dt className="text-muted">{f.label}</dt>
              <dd className="font-medium">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="min-w-0 md:col-span-2">
        <h3 id="tools-heading" className="border-t border-line pt-4 font-semibold tracking-[-0.02em]">
          {about.toolsHeading}
        </h3>
        <div className="tools-strip mt-2">
          <div className="tools-track">
            <ToolList />
            <ToolList copy />
          </div>
        </div>
      </div>
    </section>
  );
}

type Tool = (typeof SITE.about.tools)[number];

function ToolList({ copy = false }: { copy?: boolean }) {
  return (
    <ul
      aria-labelledby={copy ? undefined : "tools-heading"}
      aria-hidden={copy || undefined}
      className={copy ? "tools-copy" : "tools-list"}
    >
      {SITE.about.tools.map((tool: Tool) => (
        <li
          key={tool.name}
          className="tool-card"
          style={{ "--brand": tool.color ?? "#1F1F22" } as CSSProperties}
        >
          {tool.logo && (
            // eslint-disable-next-line @next/next/no-img-element -- tiny local SVG, nothing to optimise
            <img src={tool.logo} alt="" width={52} height={52} className="object-contain" />
          )}
          <span className="text-[13px] font-semibold leading-tight">{tool.name}</span>
        </li>
      ))}
    </ul>
  );
}
