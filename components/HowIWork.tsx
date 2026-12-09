import { SITE } from "@/content/site";

export function HowIWork() {
  return (
    <section id="process" aria-labelledby="process-heading" className="mx-auto mt-24 max-w-6xl px-5 md:mt-32 md:px-8">
      <h2 id="process-heading" className="text-3xl font-bold tracking-[-0.03em] md:text-4xl">
        {SITE.process.heading}
      </h2>
      <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {SITE.process.steps.map((step, i) => (
          <li key={step.title} className="border-t border-line pt-4">
            <span aria-hidden="true" className="block text-4xl font-bold tracking-[-0.04em] text-muted/50">
              {i + 1}
            </span>
            <h3 className="mt-3 font-semibold tracking-[-0.02em]">{step.title}</h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
