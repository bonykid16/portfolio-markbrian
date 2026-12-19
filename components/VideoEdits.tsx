"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/content/site";
import type { Orientation, Project } from "@/content/types";

/** The order the mosaic is drawn for: wide, tall, tall, wide, then the same again. */
const PATTERN: Orientation[] = ["landscape", "portrait", "portrait", "landscape"];

const orientationOf = (p: Project): Orientation => p.orientation ?? "portrait";

function posterOf(p: Project) {
  const { media } = p;
  if (media.type === "video") return media.poster;
  if (media.type === "youtube") return media.poster;
  if (media.type === "images") return media.srcs[0];
  return undefined;
}

/** A mosaic of video edits and animated shorts; a tile opens its video in a player. */
export function VideoEdits({ videos }: { videos: Project[] }) {
  const [open, setOpen] = useState<Project | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);

  function close() {
    setOpen(null);
    // Back to the tile that opened it, so keyboard users keep their place.
    trigger.current?.focus();
  }

  // The columns 81fr 175fr 81fr give a 16:9 tile and a 9:16 tile the same height, but only when the
  // shapes come in the pattern's order. Any other order gets equal columns, so nothing is stretched.
  const mosaic = videos.every((v, i) => orientationOf(v) === PATTERN[i % PATTERN.length]);

  return (
    <div className="mt-16">
      <h3
        id="videos-heading"
        className="rise text-center text-2xl font-semibold leading-[1.2] tracking-[-0.02em]"
      >
        {SITE.work.videosHeading}
      </h3>
      <ul
        aria-labelledby="videos-heading"
        className={`mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-3 ${mosaic ? "md:grid-cols-[81fr_175fr_81fr]" : "items-start md:grid-cols-4"}`}
      >
        {videos.map((video, i) => {
          const span = orientationOf(video) === "landscape" ? "col-span-2" : "col-span-1";
          return (
            <li key={video.id} className={`${i % 2 ? "rise rise-late" : "rise"} min-w-0 ${span}`}>
              <Tile
                video={video}
                fill={mosaic}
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

/** Hover previews are for mouse users who have not asked for less motion. */
function canPreview() {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(hover: hover)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** True when focus came from the keyboard; a click or a closing player should not start a preview. */
function focusedByKeyboard(el: Element) {
  try {
    return el.matches(":focus-visible");
  } catch {
    return true;
  }
}

function Tile({
  video,
  fill,
  onOpen,
}: {
  video: Project;
  /** Let the box take up the few pixels the grid gap leaves between a wide and a tall tile. */
  fill: boolean;
  onOpen: (button: HTMLButtonElement) => void;
}) {
  const player = useRef<HTMLVideoElement>(null);
  const [previewing, setPreviewing] = useState(false);
  const poster = posterOf(video);
  const wide = orientationOf(video) === "landscape";
  const { media } = video;

  function startPreview() {
    const el = player.current;
    if (!el || !canPreview()) return;
    // Set on the element too: browsers only allow unprompted playback when it is muted.
    el.muted = true;
    setPreviewing(true);
    // A refused or interrupted play() just leaves the poster showing.
    el.play()?.catch(() => {});
  }

  function stopPreview() {
    const el = player.current;
    if (!el) return;
    el.pause();
    el.currentTime = 0;
    setPreviewing(false);
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        stopPreview();
        onOpen(e.currentTarget);
      }}
      onPointerEnter={startPreview}
      onPointerLeave={stopPreview}
      onFocus={(e) => focusedByKeyboard(e.currentTarget) && startPreview()}
      onBlur={stopPreview}
      aria-label={`Play ${video.title}`}
      className="flex h-full w-full flex-col rounded-xl text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
    >
      <span
        className={`relative block w-full overflow-hidden rounded-xl border border-line bg-surface ${wide ? "aspect-video" : "aspect-[9/16]"} ${fill ? "md:flex-1" : ""}`}
      >
        {poster && (
          <Image
            src={poster}
            alt=""
            fill
            sizes={wide ? "(max-width: 768px) 100vw, 55rem" : "(max-width: 768px) 50vw, 18rem"}
            className="object-cover"
          />
        )}
        {media.type === "video" && (
          <video
            ref={player}
            src={media.src}
            preload="none"
            muted
            loop
            playsInline
            aria-hidden="true"
            tabIndex={-1}
            className={`absolute inset-0 h-full w-full object-cover ${previewing ? "opacity-100" : "opacity-0"}`}
          />
        )}
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid size-12 place-items-center rounded-full bg-ink/60 text-paper">
            <svg viewBox="0 0 16 16" className="ml-0.5 size-4" aria-hidden="true">
              <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
            </svg>
          </span>
        </span>
      </span>
      <span className="flex items-center justify-center gap-2 px-1 py-3">
        <span className="text-center text-base font-semibold text-balance">{video.title}</span>
        {video.sample && (
          <span className="shrink-0 rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs font-medium text-ink">
            Sample
          </span>
        )}
      </span>
    </button>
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
  const wide = orientationOf(video) === "landscape";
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
      <div
        className={`relative overflow-hidden rounded-2xl bg-ink ${
          wide
            ? "aspect-video w-[min(960px,calc(100vw-2rem),calc((100dvh-4rem)*1.7778))]"
            : "aspect-[9/16] w-[min(400px,calc(100vw-2rem),calc((100dvh-4rem)*0.5625))]"
        }`}
      >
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
        <button
          type="button"
          onClick={closeDialog}
          className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-ink/60 text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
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
