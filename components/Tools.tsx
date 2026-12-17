import { SITE } from "@/content/site";

type Tool = { name: string; logo?: string };

/** The apps I use: a quiet greyscale strip of logos drifting left, like a "trusted by" row. */
export function Tools({ tools = SITE.about.tools }: { tools?: Tool[] }) {
  return (
    <section
      id="tools"
      aria-labelledby="tools-heading"
      className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24 md:px-8 md:py-36"
    >
      <p
        id="tools-heading"
        className="text-center text-[12px] font-medium uppercase tracking-[0.18em] text-muted"
      >
        {SITE.about.toolsHeading}
      </p>
      <div className="tools-strip mt-12">
        <div className="tools-track">
          <ToolList tools={tools} />
          <ToolList tools={tools} copy />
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
              height={28}
              className="h-7 w-auto opacity-60 grayscale motion-safe:transition-opacity motion-safe:duration-200 hover:opacity-100"
            />
          ) : (
            <span className="whitespace-nowrap text-[14px] text-muted">{tool.name}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
