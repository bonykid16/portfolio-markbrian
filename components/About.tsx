import { AskMe } from "@/components/AskMe";
import { SITE } from "@/content/site";

export function About() {
  const { about } = SITE;
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="mx-auto max-w-3xl scroll-mt-24 px-5 py-24 md:px-8 md:py-36"
    >
      <h2
        id="about-heading"
        className="rise text-center text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.04em]"
      >
        {about.heading}
      </h2>
      <div className="rise mt-12 flex flex-col gap-5">
        {about.paragraphs.map((text) => (
          <p key={text} className="mx-auto max-w-[60ch] text-center text-[17px] leading-[1.65] text-ink">
            {text}
          </p>
        ))}
      </div>

      <div className="rise mx-auto mt-12 max-w-2xl text-left">
        <AskMe />
      </div>
    </section>
  );
}
