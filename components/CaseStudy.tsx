import Image from "next/image";
import Link from "next/link";
import { FillLink } from "@/components/FillLink";
import { RiseOnScroll } from "@/components/RiseOnScroll";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE } from "@/content/site";
import type { CaseChapter, CaseImage, CaseStudyContent } from "@/content/types";

const linkClass =
  "inline-flex min-h-11 items-center rounded-full text-sm text-muted underline-offset-4 hover:text-accent hover:underline focus-visible:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

function Shot({ image, sizes, priority }: { image: CaseImage; sizes: string; priority?: boolean }) {
  return (
    <figure className="flex min-w-0 flex-col gap-3">
      <div
        className={`rounded-2xl border border-line ${
          image.wide
            ? "overflow-x-auto bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            : "overflow-hidden bg-surface"
        }`}
        {...(image.wide && { role: "region", "aria-label": "Diagram, scrolls sideways on small screens", tabIndex: 0 })}
      >
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={image.wide ? "60rem" : sizes}
          preload={priority}
          className={`h-auto ${image.wide ? "w-[56rem] max-w-none md:w-full" : "w-full"}`}
        />
      </div>
      {image.caption && <figcaption className="text-center text-sm leading-normal text-muted">{image.caption}</figcaption>}
    </figure>
  );
}

function Chapter({ chapter }: { chapter: CaseChapter }) {
  const images = chapter.images ?? [];
  // A tall single image (the mock-up) stays narrow so it does not run for screens.
  const tall = images.length === 1 && images[0].height > images[0].width;

  return (
    <section id={chapter.id} aria-labelledby={`${chapter.id}-title`} className="scroll-mt-20 border-t border-line py-16 md:py-24">
      <div className="rise mx-auto max-w-[60ch] text-center">
        <h2 id={`${chapter.id}-title`} className="text-[clamp(2rem,4.5vw,3rem)] font-semibold leading-[1.05] tracking-[-0.04em]">
          {chapter.title}
        </h2>
        {(chapter.when || chapter.pending) && (
          <p className="mt-4 text-sm text-muted">{chapter.pending ? "Coming soon" : chapter.when}</p>
        )}
        <div className="mt-6 flex flex-col gap-4 text-[17px] leading-[1.65]">
          {chapter.paragraphs.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
        </div>
        {chapter.points && (
          <ul className="mt-6 flex flex-col gap-2 text-left text-[15px] leading-normal text-muted">
            {chapter.points.map((point) => (
              <li key={point} className="flex gap-3">
                <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-ink" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {images.length > 0 && (
        <div
          className={`mt-12 grid grid-cols-1 gap-8 ${tall ? "mx-auto max-w-md" : ""} ${
            images.length > 1 ? "md:grid-cols-2 md:items-start" : ""
          }`}
        >
          {images.map((image, i) => (
            <div key={image.src} className={`rise ${i % 2 ? "rise-late" : ""}`}>
              <Shot image={image} sizes={images.length > 1 ? "(max-width: 768px) 90vw, 30rem" : "(max-width: 768px) 90vw, 60rem"} />
            </div>
          ))}
        </div>
      )}

      {chapter.phones && (
        <div className="mx-auto mt-12 grid max-w-lg grid-cols-2 gap-6">
          {chapter.phones.map((image, i) => (
            <div key={image.src} className={`rise ${i % 2 ? "rise-late" : ""}`}>
              <Shot image={image} sizes="(max-width: 768px) 45vw, 15rem" />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/** The page of one project, step by step. The words and pictures come from content/case-*.ts. */
export function CaseStudy({ study }: { study: CaseStudyContent }) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-paper">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3 md:px-8 md:py-4">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-full text-[15px] font-bold tracking-[-0.02em] hover:text-accent focus-visible:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:min-h-0"
          >
            {SITE.name}
          </Link>
          <Link href="/#selected-work" className={linkClass}>
            All work
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 md:px-8">
        <div className="mx-auto max-w-[60ch] pt-16 text-center md:pt-24">
          <h1 className="text-[clamp(2.75rem,8vw,5rem)] font-bold leading-[0.95] tracking-[-0.05em]">{study.title}</h1>
          <p className="mt-6 text-[17px] leading-[1.65] text-muted">{study.summary}</p>
        </div>

        <dl className="mx-auto mt-12 grid max-w-3xl gap-6 text-center sm:grid-cols-2">
          {study.facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-sm text-muted">{fact.label}</dt>
              <dd className="mt-1 text-[15px] font-medium leading-normal">{fact.value}</dd>
            </div>
          ))}
        </dl>

        {study.code && (
          <div className="mt-8 flex justify-center">
            <FillLink
              href={study.code}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center rounded-full border border-ink px-6 text-sm font-medium motion-safe:transition-colors hover:text-paper focus-visible:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              View the code on GitHub
            </FillLink>
          </div>
        )}

        <div className="mt-12 pb-16 md:pb-24">
          <Shot image={study.cover} sizes="(max-width: 768px) 90vw, 60rem" priority />
        </div>

        <nav aria-label="Steps" className="border-t border-line py-12">
          <ol className="mx-auto flex max-w-3xl flex-wrap justify-center gap-2">
            {study.chapters.map((chapter, i) => (
              <li key={chapter.id}>
                <a
                  href={`#${chapter.id}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm text-muted hover:border-ink hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {i + 1}. {chapter.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {study.chapters.map((chapter) => (
          <Chapter key={chapter.id} chapter={chapter} />
        ))}
      </main>

      <SiteFooter />
      <RiseOnScroll />
    </>
  );
}
