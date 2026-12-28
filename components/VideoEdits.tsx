"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ReelVideo } from "@/components/ReelVideo";
import { VideoPlayer } from "@/components/VideoPlayer";
import { SITE } from "@/content/site";
import type { Orientation, Project } from "@/content/types";

const orientationOf = (p: Project): Orientation => p.orientation ?? "portrait";
const isWide = (p: Project) => orientationOf(p) === "landscape";

function posterOf(p: Project) {
  const { media } = p;
  if (media.type === "video") return media.poster;
  if (media.type === "youtube") return media.poster;
  if (media.type === "images") return media.srcs[0];
  return undefined;
}

/** Where a video sits from `md` up: wide ones take the row, tall ones pair up and meet in the middle. */
function placeOf(tallIndex: number, tallCount: number) {
  if (tallIndex < 0) return "md:col-span-2";
  if (tallIndex % 2) return "md:max-w-[380px] md:justify-self-start";
  if (tallIndex === tallCount - 1) return "md:max-w-[380px] md:col-span-2 md:justify-self-center";
  return "md:max-w-[380px] md:justify-self-end";
}

/** Big videos that play silently on the page while they are on screen; pressing one opens it with sound. */
export function VideoEdits({ videos }: { videos: Project[] }) {
  const [open, setOpen] = useState<Project | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);

  function close() {
    setOpen(null);
    // Back to the video that opened it, so keyboard users keep their place.
    trigger.current?.focus();
  }

  // Wide ones first, so a wide video never leaves half a row empty beside a tall one.
  const tall = videos.filter((v) => !isWide(v));
  const ordered = [...videos.filter(isWide), ...tall];

  return (
    <div className="mt-24">
      <h3
        id="videos-heading"
        className="rise text-center text-2xl font-semibold leading-[1.2] tracking-[-0.02em]"
      >
        {SITE.work.videosHeading}
      </h3>
      <ul
        aria-labelledby="videos-heading"
        className="mt-8 grid grid-cols-1 gap-y-12 md:grid-cols-2 md:gap-x-8 md:gap-y-16"
      >
        {ordered.map((video) => {
          const tallIndex = tall.indexOf(video);
          return (
            <li
              key={video.id}
              className={`rise w-full min-w-0 ${tallIndex % 2 === 1 ? "rise-late " : ""}${placeOf(tallIndex, tall.length)}`}
            >
              <VideoCard
                video={video}
                hold={open !== null}
                onOpen={(button) => {
                  trigger.current = button;
                  setOpen(video);
                }}
              />
            </li>
          );
        })}
      </ul>
      {open && <Player video={open} onClose={close} />}
    </div>
  );
}

function VideoCard({
  video,
  hold,
  onOpen,
}: {
  video: Project;
  /** True while the player is open: nothing plays behind it. */
  hold: boolean;
  onOpen: (button: HTMLButtonElement) => void;
}) {
  const { media } = video;
  const poster = posterOf(video);
  const shape = `${isWide(video) ? "aspect-video" : "aspect-[9/16]"} w-full`;
  const plays = media.type !== "images";

  return (
    <>
      <button
        type="button"
        onClick={(e) => onOpen(e.currentTarget)}
        aria-label={`${plays ? "Play with sound:" : "Open"} ${video.title}`}
        className="relative block w-full overflow-hidden rounded-xl bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        {media.type === "video" ? (
          <ReelVideo src={media.src} poster={media.poster} className={shape} hold={hold} />
        ) : (
          <span className={`relative block ${shape}`}>
            {poster && (
              <Image
                src={poster}
                alt=""
                fill
                sizes={isWide(video) ? "(max-width: 768px) 100vw, 60rem" : "(max-width: 768px) 100vw, 24rem"}
                className="object-cover"
              />
            )}
          </span>
        )}
        {plays && (
          <span className="absolute bottom-3 right-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-ink/80 px-4 text-sm font-medium text-paper">
            <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
              <path d="M2 6v4h2.5L8 13V3L4.5 6z" fill="currentColor" />
              <path d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12.5 3.5a6.4 6.4 0 0 1 0 9" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <span>Play with sound</span>
          </span>
        )}
      </button>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h4 className="text-[17px] font-semibold leading-[1.4]">{video.title}</h4>
        {video.sample ? (
          <span className="shrink-0 rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs font-medium text-ink">
            Sample
          </span>
        ) : (
          video.length && <span className="shrink-0 text-[15px] tabular-nums text-muted">{video.length}</span>
        )}
      </div>
      <p className="mt-1 max-w-[60ch] text-[15px] leading-[1.6] text-muted">{video.description}</p>
    </>
  );
}

function Player({ video, onClose }: { video: Project; onClose: () => void }) {
  const { media } = video;
  const wide = isWide(video);
  return (
    <VideoPlayer title={video.title} wide={wide} onClose={onClose}>
      {media.type === "video" && (
        <video
          src={media.src}
          poster={media.poster}
          controls
          autoPlay
          playsInline
          className="h-full w-full object-contain"
        />
      )}
      {media.type === "youtube" && (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${media.id}?autoplay=1`}
          title={video.title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      )}
      {media.type === "images" && (
        <Image src={media.srcs[0]} alt={video.title} fill sizes={wide ? "960px" : "400px"} className="object-contain" />
      )}
    </VideoPlayer>
  );
}
