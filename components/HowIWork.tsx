"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/content/site";
import type { ProcessStep } from "@/content/types";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

type Status = "idle" | "playing" | "done";

/** The four steps, told as one sample conversation between a client and me. */
export function HowIWork() {
  const steps = SITE.process.steps;
  // Messages alternate client, me: step i owns messages 2i and 2i + 1.
  const messages = steps.flatMap((step, i) => [
    { from: "client" as const, step, first: true, answered: 2 * i + 2 },
    { from: "me" as const, step, first: false, answered: 0 },
  ]);
  const [count, setCount] = useState(2);
  const [typing, setTyping] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const run = useRef(0);
  const log = useRef<HTMLDivElement>(null);
  const current = Math.max(0, Math.floor((count - 1) / 2));

  // A newer run (or leaving the page) cancels the one that is still waiting.
  useEffect(() => {
    return () => {
      // The counter itself is what we bump, not a DOM node, so reading it at cleanup time is the point.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      run.current++;
    };
  }, []);

  useEffect(() => {
    log.current?.scrollTo?.({ top: log.current.scrollHeight });
  }, [count, typing]);

  function jumpTo(step: number) {
    run.current++;
    setTyping(false);
    setStatus("idle");
    setCount((step + 1) * 2);
  }

  async function play() {
    const id = ++run.current;
    setStatus("playing");
    setTyping(false);
    setCount(0);
    for (let i = 0; i < messages.length; i += 2) {
      setCount(i + 1);
      await wait(900);
      if (id !== run.current) return;
      setTyping(true);
      await wait(1100);
      if (id !== run.current) return;
      setTyping(false);
      setCount(i + 2);
      await wait(1000);
      if (id !== run.current) return;
    }
    setStatus("done");
  }

  return (
    <section id="process" aria-labelledby="process-heading" className="mx-auto mt-24 max-w-6xl px-5 md:mt-32 md:px-8">
      <h2 id="process-heading" className="text-3xl font-bold tracking-[-0.03em] md:text-4xl">
        {SITE.process.heading}
      </h2>

      <div className="mt-10 grid gap-8 md:grid-cols-[18rem_1fr] md:gap-10">
        <div>
          <ol className="grid gap-1.5">
            {steps.map((step, i) => (
              <li key={step.title}>
                <button
                  type="button"
                  onClick={() => jumpTo(i)}
                  aria-current={i === current ? "step" : undefined}
                  className="flex w-full items-center gap-3 rounded-xl border border-transparent px-3.5 py-2.5 text-left text-[15px] font-medium text-muted transition-colors hover:bg-white/50 aria-[current=step]:border-line aria-[current=step]:bg-panel aria-[current=step]:text-ink"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-6 shrink-0 place-items-center rounded-full bg-ink/10 text-xs font-semibold text-ink"
                  >
                    {i + 1}
                  </span>
                  {step.title}
                </button>
                <p className="px-3.5 pb-1 pl-[3.25rem] text-sm leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={play}
            disabled={status === "playing"}
            className="mt-6 h-11 rounded-full bg-ink px-6 text-sm font-medium text-panel transition-colors hover:bg-ink/85 disabled:opacity-60"
          >
            {status === "playing" ? "Playing…" : status === "done" ? "Replay conversation" : "Play conversation"}
          </button>
        </div>

        <div className="flex h-[30rem] flex-col overflow-hidden rounded-2xl border border-line bg-panel">
          <div
            role="group"
            aria-label={`Chat with ${SITE.name}`}
            className="flex items-center gap-3 border-b border-line bg-white/50 px-5 py-3"
          >
            <span
              aria-hidden="true"
              className="grid size-10 place-items-center rounded-full bg-[conic-gradient(var(--color-animation),var(--color-social),var(--color-video),var(--color-web),var(--color-animation))]"
            >
              <span className="grid size-[34px] place-items-center rounded-full bg-ink text-xs font-semibold text-panel">
                {SITE.name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")}
              </span>
            </span>
            <div>
              <p className="text-sm font-semibold leading-tight">{SITE.name}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                <span aria-hidden="true" className="size-2 rounded-full bg-emerald-500" />
                Active now
              </p>
            </div>
          </div>

          <div
            ref={log}
            role="log"
            aria-live="polite"
            aria-label="Sample conversation"
            className="flex flex-1 flex-col gap-1.5 overflow-y-auto p-5"
          >
            {messages.slice(0, count).map((m, i) => (
              <Message key={i} message={m} seen={m.from === "client" && count >= m.answered} />
            ))}
            {typing && (
              <div data-testid="typing" aria-hidden="true" className="chat-typing mt-1 self-end rounded-2xl rounded-br-sm bg-ink/10 px-4 py-3.5">
                <i />
                <i />
                <i />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

type ChatMessage = { from: "client" | "me"; step: ProcessStep; first: boolean };

function Message({ message, seen }: { message: ChatMessage; seen: boolean }) {
  const { from, step, first } = message;
  const mine = from === "me";
  const text = mine ? step.answer : step.ask;
  const time = mine ? step.answerTime : step.askTime;
  const files = mine ? step.answerFiles : step.askFiles;
  const liked = !mine && step.askLiked;

  return (
    <>
      {first && (
        <p className="chat-bubble my-3 self-center rounded-full bg-ink/[0.07] px-3 py-1 text-xs font-medium text-muted">
          {step.day}
        </p>
      )}
      <div className={`chat-bubble flex max-w-[82%] flex-col gap-1.5 ${mine ? "items-end self-end" : "items-start self-start"}`}>
        <div className="relative">
          <p
            className={`rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
              mine ? "rounded-br-sm bg-ink text-panel" : "rounded-bl-sm border border-line bg-white"
            }`}
          >
            {text}
          </p>
          {liked && (
            <span
              role="img"
              aria-label="Liked"
              className="absolute -bottom-2.5 -right-2 grid size-6 place-items-center rounded-full border border-line bg-white text-social"
            >
              <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
                <path
                  d="M8 13.6S2.2 10.2 2.2 6.1A3 3 0 0 1 8 5a3 3 0 0 1 5.8 1.1C13.8 10.2 8 13.6 8 13.6z"
                  fill="currentColor"
                />
              </svg>
            </span>
          )}
        </div>

        {mine && step.answerVideo && (
          <div className="w-56 overflow-hidden rounded-xl border border-line bg-white">
            <div className="relative grid aspect-video place-items-center bg-ink">
              <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-white/20 text-white">
                <svg viewBox="0 0 16 16" className="ml-0.5 size-3.5">
                  <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
                </svg>
              </span>
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
                <span className="block h-full w-1/3 bg-playhead" />
              </span>
            </div>
            <p className="flex justify-between gap-3 px-3 py-2 text-[13px]">
              <span className="truncate font-medium">{step.answerVideo.name}</span>
              <span className="text-muted">{step.answerVideo.length}</span>
            </p>
          </div>
        )}

        {files && (
          <div className={`flex flex-wrap gap-1.5 ${mine ? "justify-end" : ""}`}>
            {files.map((name) => (
              <span key={name} className="flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-[13px]">
                <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-muted" aria-hidden="true">
                  <path d="M4 1.5h5l3 3v10H4zM9 1.5v3h3" fill="none" stroke="currentColor" strokeWidth="1.2" />
                </svg>
                {name}
              </span>
            ))}
          </div>
        )}

        <span className="px-1 text-[11px] text-muted">
          {time}
          {seen && " · Seen"}
        </span>
      </div>
    </>
  );
}
