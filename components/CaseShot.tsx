import Image from "next/image";
import type { CaseGroup, CaseImage } from "@/content/types";

function Shot({ image, sizes }: { image: CaseImage; sizes: string }) {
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
          className={`h-auto ${image.wide ? "w-[56rem] max-w-none md:w-full" : "w-full"}`}
        />
      </div>
      {image.caption && <figcaption className="text-center text-sm leading-normal text-muted">{image.caption}</figcaption>}
    </figure>
  );
}

/** One part of the work: a short title, one sentence, and its pictures. */
export function PictureGroup({ group, phones }: { group: CaseGroup; phones?: boolean }) {
  const pair = group.images.length > 1;
  const columns = phones
    ? "mx-auto max-w-lg grid-cols-2 gap-6"
    : `gap-8 ${pair ? "grid-cols-1 md:grid-cols-2 md:items-start" : "grid-cols-1"}`;
  const sizes = phones
    ? "(max-width: 768px) 45vw, 15rem"
    : pair
      ? "(max-width: 768px) 90vw, 30rem"
      : "(max-width: 768px) 90vw, 60rem";

  return (
    <div className="mt-16">
      <h3 className="text-balance text-center text-2xl font-semibold leading-[1.2] tracking-[-0.02em]">{group.title}</h3>
      <p className="mx-auto mt-2.5 max-w-[60ch] text-balance text-center text-[17px] leading-[1.65]">{group.text}</p>
      <div className={`mt-8 grid ${columns}`}>
        {group.images.map((image) => (
          <Shot key={image.src} image={image} sizes={sizes} />
        ))}
      </div>
    </div>
  );
}
