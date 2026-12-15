import { AskMe } from "@/components/AskMe";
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
        <AskMe />
      </div>
    </section>
  );
}
