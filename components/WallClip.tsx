"use client";

import { useRef, useState } from "react";
import { ReelVideo } from "@/components/ReelVideo";
import { VideoPlayer } from "@/components/VideoPlayer";
import type { Clip } from "@/content/types";

/** A video on the case study wall: silent while it is on screen, with sound and controls once it is pressed. */
export function WallClip({ clip, wide }: { clip: Clip; wide: boolean }) {
  const [open, setOpen] = useState(false);
  const tile = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={tile}
        type="button"
        aria-label={`Play ${clip.title}`}
        onClick={() => setOpen(true)}
        className="absolute inset-0 block size-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
      >
        <ReelVideo src={clip.src} poster={clip.poster} className="size-full" />
        <PlayMark className="absolute inset-0 m-auto" />
      </button>
      {open && (
        <VideoPlayer
          title={clip.title}
          wide={wide}
          onClose={() => {
            setOpen(false);
            tile.current?.focus();
          }}
        >
          <video src={clip.src} poster={clip.poster} controls autoPlay playsInline className="h-full w-full object-contain" />
        </VideoPlayer>
      )}
    </>
  );
}

export function PlayMark({ className = "" }: { className?: string }) {
  return (
    <span className={`grid size-12 place-items-center rounded-full bg-ink/60 text-paper ${className}`}>
      <svg viewBox="0 0 16 16" className="ml-0.5 size-4" aria-hidden="true">
        <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
      </svg>
    </span>
  );
}
