import { SITE } from "@/content/site";

type Tool = { name: string; logo?: string };

/** The apps I use: a quiet greyscale strip of logos drifting left, like a "trusted by" row, softly faded and blurred at both ends. */
export function Tools({ tools = SITE.about.tools }: { tools?: Tool[] }) {
  return (
    <section
      id="tools"
      aria-labelledby="tools-heading"
      className="mx-auto max-w-6xl scroll-mt-24 px-5 py-12 md:px-8 md:py-16"
    >
      <div className="rise">
        <p
          id="tools-heading"
          className="text-center text-base font-medium uppercase md:text-lg tracking-[0.18em] text-muted"
        >
          {SITE.about.toolsHeading}
        </p>
        <div className="relative mt-14">
          <div className="tools-strip">
            <div className="tools-track">
              <ToolList tools={tools} />
              <ToolList tools={tools} copy />
            </div>
          </div>
          <span aria-hidden="true" className="tools-fade-left pointer-events-none" />
          <span aria-hidden="true" className="tools-fade-right pointer-events-none" />
        </div>
      </div>
    </section>
  );
}

function ToolList({ tools, copy = false }: { tools: Tool[]; copy?: boolean }) {
  return (
    <ul
      aria-labelledby={copy ? undefined : "tools-heading"}
      aria-hidden={copy || undefined}
      className={copy ? "tools-copy" : "tools-list"}
    >
      {tools.map((tool) => (
        <li key={tool.name} className="tool-logo">
          {tool.logo ? (
            // eslint-disable-next-line @next/next/no-img-element -- tiny local logo, nothing to optimise
            <img
              src={tool.logo}
              alt={tool.name}
              height={48}
              className="h-12 w-auto opacity-60 grayscale motion-safe:transition-opacity motion-safe:duration-200 hover:opacity-100"
            />
          ) : (
            <span className="whitespace-nowrap text-base text-muted">{tool.name}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
