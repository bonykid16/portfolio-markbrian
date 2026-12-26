"use client";

import { useEffect, useRef } from "react";
import { canAutoplay } from "@/lib/autoplay";

/**
 * A demo reel: a silent, looping clip that sits on its poster until it is on screen, plays while it is,
 * and pauses when it scrolls away. With reduced motion or saved data it stays on its poster.
 */
export function ReelVideo({ src, poster, className = "aspect-video w-full" }: { src: string; poster: string; className?: string }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = video.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && canAutoplay()) {
          el.muted = true;
          el.play()?.catch(() => {});
        } else if (!el.paused) {
          el.pause();
        }
      },
      { threshold: 0.25 },
    );
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);

  return (
    <video
      ref={video}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      className={`block bg-paper object-cover ${className}`}
    />
  );
}
