import { SITE } from "@/content/site";

/** Its own section: the apps I use, sliding past in one strip. */
export function Tools() {
  const { about } = SITE;
  return (
    <section
      id="tools"
      aria-labelledby="tools-heading"
      className="mx-auto mt-24 max-w-6xl px-5 md:mt-32 md:px-8"
    >
      <h2 id="tools-heading" className="text-3xl font-bold tracking-[-0.03em] md:text-4xl">
        {about.toolsHeading}
      </h2>
      <div className="tools-strip mt-4">
        <div className="tools-track">
          <ToolList />
          <ToolList copy />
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
        <li key={tool.name} className="tool-card">
          {tool.logo && (
            // eslint-disable-next-line @next/next/no-img-element -- tiny local SVG, nothing to optimise
            <img src={tool.logo} alt="" width={64} height={64} className="object-contain" />
          )}
          <span className="text-[15px] font-semibold leading-tight">{tool.name}</span>
        </li>
      ))}
    </ul>
  );
}
