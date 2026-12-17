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
    <div className="mt-24">
      <h3
        id="videos-heading"
        className="rise text-center text-2xl font-semibold leading-[1.2] tracking-[-0.02em]"
      >
        {SITE.work.videosHeading}
      </h3>
      <ul aria-labelledby="videos-heading" className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
        {videos.map((video, i) => {
          const poster = posterOf(video);
          return (
            <li key={video.id} className={i % 2 ? "rise rise-late min-w-0" : "rise min-w-0"}>
              <button
                type="button"
                onClick={(e) => {
                  trigger.current = e.currentTarget;
                  setOpen(video);
                }}
                aria-label={`Play ${video.title}`}
                className="flex h-full w-full flex-col rounded-2xl text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                <span className="block rounded-[1.75rem] border border-line bg-surface p-2">
                  <span aria-hidden="true" className="mx-auto mb-2 mt-1 block h-1 w-12 rounded-full bg-line" />
                  <span className="relative block aspect-[9/16] w-full overflow-hidden rounded-[1.25rem] bg-ink">
                    {poster && (
                      <Image
                        src={poster}
                        alt=""
                        fill
                        sizes="(max-width: 1024px) 50vw, 18rem"
                        className="object-cover"
                      />
                    )}
                    <span className="absolute inset-0 grid place-items-center">
                      <span className="grid size-12 place-items-center rounded-full bg-ink/60 text-paper">
                        <svg viewBox="0 0 16 16" className="ml-0.5 size-4" aria-hidden="true">
                          <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
                        </svg>
                      </span>
                    </span>
                    {video.sample && (
                      <span className="absolute left-3 top-3 rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs font-medium text-ink">
                        Sample
                      </span>
                    )}
                  </span>
                </span>
                <span className="block px-1 pt-4">
                  <span className="line-clamp-1 text-base font-semibold">{video.title}</span>
                  <span className="mt-1 line-clamp-1 text-sm text-muted">{VIDEO_KIND[video.track]}</span>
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

  // Close through the dialog itself so the browser lifts the modal first, then fires "close".
  function closeDialog() {
    const dialog = ref.current;
    if (dialog && typeof dialog.close === "function") dialog.close();
    else onClose();
  }

  const { media } = video;
  return (
    // Escape, the Close button and the backdrop all end in the native "close" event, which is the
    // one place focus goes back to the card (the page is no longer inert by then).
    <dialog
      ref={ref}
      aria-label={video.title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && closeDialog()}
      className="m-auto max-h-none max-w-none bg-transparent p-4 backdrop:bg-ink/90 md:p-8"
    >
      <div className="relative aspect-[9/16] w-[min(400px,calc(100vw-2rem),calc((100dvh-4rem)*0.5625))] overflow-hidden rounded-2xl bg-ink">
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
          onClick={closeDialog}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-ink/60 text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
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
