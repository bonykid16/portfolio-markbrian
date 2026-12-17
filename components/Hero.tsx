import { SITE } from "@/content/site";
import { StatusDot } from "@/components/StatusDot";

const primaryClass =
  "rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-paper hover:bg-ink/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";
const secondaryClass =
  "rounded-full border border-line px-6 py-3 text-[15px] font-medium text-ink hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";

export function Hero() {
  const { headline, sub, primaryCta, secondaryCta, status } = SITE.hero;
  return (
    <section aria-labelledby="hero-heading" className="px-5 py-24 text-center md:px-8 md:py-36">
      <div className="mx-auto flex max-w-5xl flex-col items-center">
        <h1
          id="hero-heading"
          className="text-[clamp(3rem,9vw,6.5rem)] font-bold leading-[0.95] tracking-[-0.05em]"
        >
          <span className="sr-only">{headline.full}</span>
          <span aria-hidden="true">
            <span className="hero-words">
              {headline.words.map((word) => (
                <span key={word} className="hero-word">
                  {word}
                </span>
              ))}
            </span>
            <br />
            {headline.rest}
          </span>
        </h1>
        <p className="mt-6 max-w-[60ch] text-[17px] leading-[1.65] text-muted">{sub}</p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <a href="#selected-work" className={primaryClass}>
            {primaryCta}
          </a>
          <a href="#contact" className={secondaryClass}>
            {secondaryCta}
          </a>
        </div>
        <p className="mt-10 flex items-center gap-2 text-sm text-muted">
          <StatusDot ping />
          {status}
        </p>
      </div>
    </section>
  );
}
