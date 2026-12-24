import { SITE } from "@/content/site";
import { FillLink } from "@/components/FillLink";
import { SlideLabel } from "@/components/SlideLabel";
import { StatusDot } from "@/components/StatusDot";

const primaryClass =
  "btn-slide rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";
const secondaryClass =
  "rounded-full border border-line px-6 py-3 text-[15px] font-medium text-ink motion-safe:transition-colors hover:border-ink hover:text-paper focus-visible:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";

/** A word with muted footage showing through its letters (the blend is in globals.css). */
function FilledWord({ word, clip }: { word: string; clip: { src: string; poster: string } }) {
  return (
    <span className="hero-fill">
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={clip.poster}
        tabIndex={-1}
        aria-hidden="true"
        disablePictureInPicture
      >
        {/* The media query keeps reduced-motion visitors from loading footage they never see. */}
        <source src={clip.src} type="video/mp4" media="(prefers-reduced-motion: no-preference)" />
      </video>
      <span className="hero-fill-text">{word}</span>
    </span>
  );
}

export function Hero() {
  const { headline, clips, sub, primaryCta, secondaryCta, status } = SITE.hero;
  return (
    <section aria-labelledby="hero-heading" className="px-5 py-20 text-center md:px-8 md:py-28 short:py-6">
      <div className="mx-auto flex max-w-5xl flex-col items-center">
        <h1
          id="hero-heading"
          className="text-[clamp(min(3rem,15vw),9vw,6.5rem)] font-bold leading-[0.95] tracking-[-0.05em] short:text-[clamp(2rem,11vh,4rem)]"
        >
          <span className="sr-only">{headline.full}</span>
          <span aria-hidden="true">
            <span className="hero-words">
              {headline.words.map((word) => {
                const clip = clips[word];
                return (
                  <span key={word} className="hero-word">
                    {clip ? <FilledWord word={word} clip={clip} /> : word}
                  </span>
                );
              })}
            </span>
            <br />
            {headline.rest}
          </span>
        </h1>
        <p className="mt-6 max-w-[60ch] text-[17px] leading-[1.65] text-muted short:mt-3">{sub}</p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 short:mt-4">
          <a href="#selected-work" className={primaryClass}>
            <SlideLabel>{primaryCta}</SlideLabel>
          </a>
          <FillLink href="#contact" className={secondaryClass}>
            {secondaryCta}
          </FillLink>
        </div>
        <p className="mt-10 flex items-center gap-2 text-sm text-muted short:mt-4">
          <StatusDot ping />
          {status}
        </p>
      </div>
    </section>
  );
}
