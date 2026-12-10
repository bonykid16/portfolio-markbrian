"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/content/types";

type MonitorProps = {
  project: Project | null;
  playing: boolean;
  timecode: string;
  reducedMotion: boolean;
};

const IMAGE_SECONDS = 2;

/** The phone (or tablet on wide screens) that shows whichever project the playhead is on. */
export function Monitor({ project, playing, timecode, reducedMotion }: MonitorProps) {
  return (
    <figure
      data-testid="monitor"
      className="mx-auto w-full max-w-[min(17rem,29vh)] md:max-w-[min(25rem,40vh)]"
    >
      {/* A phone on small screens, a tablet from the md breakpoint up (see globals.css). */}
      <div className="device">
        <span aria-hidden className="device-key device-key-phone left-[-2px] top-[15%] h-[5.5%]" />
        <span aria-hidden className="device-key device-key-phone left-[-2px] top-[24%] h-[9%]" />
        <span aria-hidden className="device-key device-key-phone left-[-2px] top-[35%] h-[9%]" />
        <span aria-hidden className="device-key device-key-phone right-[-2px] top-[27%] h-[13%]" />
        <span aria-hidden className="device-key device-key-tablet right-[-2px] top-[8%] h-[6%]" />
        <span aria-hidden className="device-key device-key-tablet right-[-2px] top-[15.5%] h-[6%]" />
        <div className="device-rim">
          <div className="device-bezel">
            <div className="device-screen">
              {project ? (
                <MonitorMedia
                  key={project.id}
                  project={project}
                  playing={playing}
                  reducedMotion={reducedMotion}
                />
              ) : (
                <p className="absolute inset-0 grid place-items-center px-4 text-center text-sm text-[#a9a8a3]">
                  Work coming soon
                </p>
              )}
              {project?.sample && (
                <span className="absolute left-[7%] top-[6.5%] z-10 rounded-[3px] bg-panel px-1.5 py-0.5 text-[11px] font-medium text-ink md:top-[3.5%]">
                  Sample
                </span>
              )}
              <span aria-hidden className="device-island" />
              <span aria-hidden className="device-homebar" />
            </div>
          </div>
        </div>
        <span aria-hidden className="device-floor" />
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 px-1 text-[11px] text-muted">
        <span className="tabular-nums">{timecode}</span>
        <span className="truncate">{project?.title ?? ""}</span>
      </div>
      {project && <Caption project={project} />}
    </figure>
  );
}

function Caption({ project }: { project: Project }) {
  const { media } = project;
  const link =
    media.type === "site"
      ? { href: media.url, label: "Visit site" }
      : media.type === "youtube"
        ? { href: `https://www.youtube.com/watch?v=${media.id}`, label: "Watch on YouTube" }
        : null;

  return (
    <figcaption className="mt-3 text-sm leading-relaxed text-muted">
      {project.client && <span className="block font-medium text-ink">{project.client}</span>}
      <span className="block">{project.description}</span>
      {link && (
        <a
          href={link.href}
          target="_blank"
          rel="noreferrer"
          className="mt-1 inline-block font-medium text-ink underline underline-offset-4"
        >
          {link.label}
        </a>
      )}
    </figcaption>
  );
}

function MonitorMedia({
  project,
  playing,
  reducedMotion,
}: {
  project: Project;
  playing: boolean;
  reducedMotion: boolean;
}) {
  const { media } = project;
  switch (media.type) {
    case "video":
      return (
        <VideoMedia
          src={media.src}
          poster={media.poster}
          title={project.title}
          playing={playing}
          reducedMotion={reducedMotion}
        />
      );
    case "images":
      return (
        <ImageSet
          srcs={media.srcs}
          title={project.title}
          playing={playing}
          reducedMotion={reducedMotion}
        />
      );
    case "youtube":
      return <Still src={media.poster} alt={project.title} />;
    case "site":
      return <Still src={media.screenshot} alt={`${project.title}, phone view`} cover />;
  }
}

function Still({ src, alt, cover = false }: { src: string; alt: string; cover?: boolean }) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 768px) 60vw, 20rem"
      className={cover ? "object-cover object-top" : "object-contain"}
    />
  );
}

function VideoMedia({
  src,
  poster,
  title,
  playing,
  reducedMotion,
}: {
  src: string;
  poster?: string;
  title: string;
  playing: boolean;
  reducedMotion: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const autoplay = playing && !reducedMotion;

  useEffect(() => {
    const v = ref.current;
    if (!v || reducedMotion) return;
    if (playing) v.play().catch(() => {});
    else v.pause();
  }, [playing, reducedMotion]);

  if (reducedMotion && !started) {
    return (
      <>
        {poster && <Still src={poster} alt={title} />}
        <button
          type="button"
          onClick={() => setStarted(true)}
          className="absolute inset-x-0 bottom-3 mx-auto w-max rounded-[4px] bg-panel px-3 py-1.5 text-sm font-medium text-ink"
        >
          Play video
        </button>
      </>
    );
  }

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      playsInline
      loop
      autoPlay={autoplay || started}
      controls={reducedMotion}
      preload="metadata"
      aria-label={title}
      className="absolute inset-0 h-full w-full object-contain"
    />
  );
}

function ImageSet({
  srcs,
  title,
  playing,
  reducedMotion,
}: {
  srcs: string[];
  title: string;
  playing: boolean;
  reducedMotion: boolean;
}) {
  const [index, setIndex] = useState(0);
  const cycles = playing && !reducedMotion && srcs.length > 1;

  useEffect(() => {
    if (!cycles) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % srcs.length), IMAGE_SECONDS * 1000);
    return () => clearInterval(id);
  }, [cycles, srcs.length]);

  const step = (delta: number) => setIndex((i) => (i + delta + srcs.length) % srcs.length);
  const alt = srcs.length > 1 ? `${title}, image ${index + 1} of ${srcs.length}` : title;

  return (
    <>
      <Still src={srcs[index]} alt={alt} />
      {srcs.length > 1 && !cycles && (
        <div className="absolute inset-x-0 bottom-2 flex justify-center gap-2">
          <button
            type="button"
            onClick={() => step(-1)}
            className="rounded-[4px] bg-panel px-2.5 py-1 text-xs font-medium text-ink"
          >
            Previous image
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            className="rounded-[4px] bg-panel px-2.5 py-1 text-xs font-medium text-ink"
          >
            Next image
          </button>
        </div>
      )}
    </>
  );
}
