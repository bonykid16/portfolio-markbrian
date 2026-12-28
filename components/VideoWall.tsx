import Image from "next/image";
import type { ReactNode } from "react";
import { PlayMark, WallClip } from "@/components/WallClip";
import type { CaseWall, WallPicture } from "@/content/types";

/** On wide screens a grid whose three columns end on one line; on phones two columns, the tall video first. */
const PLACES = {
  tall: "aspect-[9/16] md:col-start-2 md:row-start-1 md:row-span-3",
  upperLeft: "aspect-video md:col-start-1 md:row-start-1",
  lowerRight: "aspect-video md:col-start-3 md:row-start-3",
  lowerLeft: "aspect-[4/5] break-before-column md:col-start-1 md:row-start-2 md:row-span-2",
  upperRight: "aspect-[4/5] md:col-start-3 md:row-start-1 md:row-span-2",
};

function Pin({ place, empty, children }: { place: keyof typeof PLACES; empty?: boolean; children: ReactNode }) {
  return (
    <li
      data-pin={place}
      className={`relative mb-3 break-inside-avoid overflow-hidden rounded-2xl border bg-surface md:mb-0 md:aspect-auto ${
        empty ? "border-dashed border-muted" : "border-line"
      } ${PLACES[place]}`}
    >
      {children}
    </li>
  );
}

function Picture({ picture }: { picture: WallPicture }) {
  return (
    <Image
      src={picture.src}
      alt={picture.alt}
      fill
      sizes="(max-width: 768px) 45vw, 20rem"
      className={`object-cover ${picture.crop === "bottom" ? "object-bottom" : "object-left-top"}`}
    />
  );
}

/**
 * "See it in action": room for an advertisement or a demo reel, among pictures of the site. Visitors see it only
 * when there is a tall video. While developing, the empty slot shows, with the size the video should have.
 */
export function VideoWall({ wall }: { wall?: CaseWall }) {
  if (!wall || (!wall.tall && process.env.NODE_ENV !== "development")) return null;
  const { tall, wide, pictures } = wall;

  return (
    <section aria-labelledby="in-action" className="border-t border-line py-16 md:py-24">
      <h2 id="in-action" className="text-balance text-center text-[clamp(2rem,4.6vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.04em]">
        See it in action
      </h2>
      <ul className="mt-10 columns-2 gap-3 md:grid md:aspect-[960/578] md:columns-auto md:grid-cols-3 md:grid-rows-[minmax(0,9fr)_minmax(0,11fr)_minmax(0,9fr)] md:gap-4">
        <Pin place="tall" empty={!tall}>
          {tall ? (
            <WallClip clip={tall} wide={false} />
          ) : (
            <div className="grid h-full place-content-center justify-items-center gap-1 p-3 text-center text-sm text-muted">
              <PlayMark className="mb-2" />
              <span className="font-medium text-ink">Your demo reel</span>
              <span>Tall video, 9:16</span>
            </div>
          )}
        </Pin>
        <Pin place="upperLeft">
          <Picture picture={pictures[0]} />
        </Pin>
        <Pin place="lowerRight">{"poster" in wide ? <WallClip clip={wide} wide /> : <Picture picture={wide} />}</Pin>
        <Pin place="lowerLeft">
          <Picture picture={pictures[1]} />
        </Pin>
        <Pin place="upperRight">
          <Picture picture={pictures[2]} />
        </Pin>
      </ul>
    </section>
  );
}
