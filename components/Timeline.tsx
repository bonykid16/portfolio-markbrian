"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { TRACKS } from "@/content/tracks";
import { formatTimecode, SLOT_SECONDS, type Clip } from "@/lib/timeline";

type TimelineProps = {
  clips: Clip[];
  total: number;
  time: number;
  playing: boolean;
  activeId: string | null;
  onSelect(clip: Clip): void;
  onToggle(): void;
};

const LABEL_WIDTH = 76;
/** Horizontal pixels per second; below this the timeline scrolls instead of squashing. */
const PX_PER_SECOND = 20;
const TICK_EVERY = SLOT_SECONDS * 2;

const pct = (t: number, total: number) => (total > 0 ? (t / total) * 100 : 0);

export function Timeline({
  clips,
  total,
  time,
  playing,
  activeId,
  onSelect,
  onToggle,
}: TimelineProps) {
  const scroller = useRef<HTMLDivElement>(null);
  // Follow the playhead until the visitor scrolls or touches the timeline; pressing Play resumes.
  const follow = useRef(true);

  useEffect(() => {
    if (playing) follow.current = true;
  }, [playing]);

  // While playing, keep the playhead in view when the timeline is wider than the screen.
  useEffect(() => {
    const el = scroller.current;
    if (!el || !playing || !follow.current || total <= 0 || el.scrollWidth <= el.clientWidth) return;
    const laneWidth = el.scrollWidth - LABEL_WIDTH;
    const x = LABEL_WIDTH + (time / total) * laneWidth;
    const left = el.scrollLeft + LABEL_WIDTH;
    const right = el.scrollLeft + el.clientWidth - 24;
    if (x < left || x > right) el.scrollLeft = x - LABEL_WIDTH - 24;
  }, [time, total, playing]);

  const stopFollowing = () => {
    follow.current = false;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === " " && e.target === e.currentTarget) {
      e.preventDefault();
      onToggle();
    }
  };

  const ticks: number[] = [];
  for (let t = 0; t < total; t += TICK_EVERY) ticks.push(t);

  return (
    <div
      role="group"
      aria-label="Project timeline"
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="rounded-[4px] border border-line bg-panel"
    >
      <div
        ref={scroller}
        className="overflow-x-auto"
        onPointerDown={stopFollowing}
        onWheel={stopFollowing}
        onTouchStart={stopFollowing}
        onFocus={stopFollowing}
      >
        <div
          role="table"
          aria-label="Projects by service"
          className="relative"
          style={{ width: `max(100%, ${LABEL_WIDTH + total * PX_PER_SECOND}px)` }}
        >
          <div className="flex h-8 items-center border-b border-[#dddbd5]">
            <div
              className="sticky left-0 z-20 flex h-full shrink-0 items-center bg-panel pl-2"
              style={{ width: LABEL_WIDTH }}
            >
              <button
                type="button"
                onClick={onToggle}
                className="rounded-[3px] bg-ink px-2 py-0.5 text-[11px] font-medium text-panel"
              >
                {playing ? "Pause" : "Play"}
              </button>
            </div>
            <div className="relative h-full flex-1 text-[10px] text-muted" aria-hidden="true">
              {ticks.map((t) => (
                <span
                  key={t}
                  className="absolute top-1/2 -translate-y-1/2 tabular-nums"
                  style={{ left: `calc(${pct(t, total)}% + 4px)` }}
                >
                  {formatTimecode(t)}
                </span>
              ))}
            </div>
          </div>

          {TRACKS.map((track) => {
            const trackClips = clips.filter((c) => c.project.track === track.id);
            return (
              <div
                key={track.id}
                role="row"
                className="flex h-10 items-center border-b border-[#e6e4df] last:border-b-0"
              >
                <div
                  role="rowheader"
                  className="sticky left-0 z-20 flex h-full shrink-0 items-center bg-panel pl-2.5 text-[11px] font-semibold text-[#3a3936]"
                  style={{ width: LABEL_WIDTH }}
                >
                  {track.label}
                </div>
                <div role="cell" className="relative h-7 flex-1">
                  {trackClips.length === 0 ? (
                    <div className="absolute inset-y-0 left-1 flex w-40 items-center rounded-[3px] border border-dashed border-line px-2 text-[11px] text-muted">
                      Coming soon
                    </div>
                  ) : (
                    trackClips.map((clip) => {
                      const active = clip.project.id === activeId;
                      return (
                        <button
                          key={clip.project.id}
                          type="button"
                          aria-label={clip.project.title}
                          aria-current={active ? "true" : undefined}
                          title={clip.project.title}
                          onClick={() => onSelect(clip)}
                          className={`absolute top-0 h-full truncate rounded-[3px] px-2 text-left text-[11px] font-semibold text-ink ${track.colorClass} ${
                            active ? "ring-2 ring-ink ring-offset-1 ring-offset-panel" : ""
                          }`}
                          style={{
                            left: `${pct(clip.start, total)}%`,
                            width: `calc(${pct(clip.end - clip.start, total)}% - 2px)`,
                          }}
                        >
                          {clip.project.title}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}

          {total > 0 && (
            <div
              className="pointer-events-none absolute bottom-0 top-0 z-10"
              style={{ left: LABEL_WIDTH, right: 0 }}
              aria-hidden="true"
            >
              <div
                className="absolute bottom-0 top-0 w-0.5 bg-playhead"
                style={{ left: `${pct(time, total)}%` }}
              >
                <span className="absolute -left-[5px] top-0 border-x-[6px] border-t-8 border-x-transparent border-t-playhead" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
