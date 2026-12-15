"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/content/site";
import type { Project } from "@/content/types";
import { VIDEO_KIND } from "@/lib/videoWork";


function posterOf(p: Project) {
  const { media } = p;
  if (media.type === "video") return media.poster;
  if (media.type === "youtube") return media.poster;
  if (media.type === "images") return media.srcs[0];
  return undefined;
}

/** Upright cards for video edits and animated shorts; a card opens its video in a player. */
export function VideoEdits({ videos }: { videos: Project[] }) {
  const [open, setOpen] = useState<Project | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);

  function close() {
    setOpen(null);
    // Back to the card that opened it, so keyboard users keep their place.
    trigger.current?.focus();
  }

  return (
    <div className="mt-20">
      <h3 id="videos-heading" className="text-xl font-semibold tracking-[-0.02em]">
        {SITE.work.videosHeading}
      </h3>
      <ul aria-labelledby="videos-heading" className="mt-6 grid grid-cols-2 gap-5 md:gap-6 lg:grid-cols-4">
        {videos.map((video) => {
          const poster = posterOf(video);
          return (
            <li key={video.id} className="min-w-0">
              <button
                type="button"
                onClick={(e) => {
                  trigger.current = e.currentTarget;
                  setOpen(video);
                }}
                aria-label={`Play ${video.title}`}
                className="video-card group flex w-full flex-col gap-3 rounded-2xl text-left"
              >
                <span className="relative block aspect-[9/16] w-full overflow-hidden rounded-2xl border border-line bg-ink shadow-sm transition-[border-color,box-shadow] duration-300 group-hover:border-ink/30 group-hover:shadow-md">
                  {poster && (
                    <Image
                      src={poster}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 50vw, 18rem"
                      className="video-poster object-cover"
                    />
                  )}
                  <span className="absolute inset-0 bg-black/10" />
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="grid size-12 place-items-center rounded-full bg-black/45 text-white shadow-lg backdrop-blur-md">
                      <svg viewBox="0 0 16 16" className="ml-0.5 size-4" aria-hidden="true">
                        <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
                      </svg>
                    </span>
                  </span>
                  {video.sample && (
                    <span className="absolute left-3 top-3 rounded-[3px] bg-panel px-1.5 py-0.5 text-[11px] font-medium text-ink">
                      Sample
                    </span>
                  )}
                </span>
                <span className="px-1">
                  <span className="line-clamp-1 text-sm font-bold sm:text-base">{video.title}</span>
                  <span className="mt-0.5 line-clamp-1 text-xs font-medium text-muted">
                    {VIDEO_KIND[video.track]}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {open && <Player video={open} onClose={close} />}
    </div>
  );
}

function Player({ video, onClose }: { video: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  // Open as a modal so focus stays inside and the page behind is inert. No close() on cleanup:
  // React's dev double-run would fire "close" and shut the player straight away.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }, []);

  const { media } = video;
  return (
    // Escape fires "cancel"/"close"; a click on the dark backdrop lands on the dialog itself.
    <dialog
      ref={ref}
      aria-label={video.title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="video-player m-auto max-h-none max-w-none bg-transparent p-4 backdrop:bg-black/90 backdrop:backdrop-blur-md md:p-8"
    >
      <div className="relative aspect-[9/16] w-[min(400px,calc(100vw-2rem),calc((100dvh-4rem)*0.5625))] overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-white/10 md:rounded-3xl">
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
          <Image src={media.srcs[0]} alt={video.title} fill sizes="400px" className="object-contain" />
        )}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-black/55 text-white backdrop-blur-md"
        >
          <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
            <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          <span className="sr-only">Close</span>
        </button>
      </div>
    </dialog>
  );
}
