"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/content/site";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

type Status = "idle" | "playing" | "done";

/** The four steps, told as one sample conversation between a client and me. */
export function HowIWork() {
  const steps = SITE.process.steps;
  // Messages alternate client, me: step i owns messages 2i and 2i + 1.
  const messages = steps.flatMap((s) => [
    { from: "client" as const, text: s.ask },
    { from: "me" as const, text: s.answer },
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

        <div
          ref={log}
          role="log"
          aria-live="polite"
          aria-label="Sample conversation"
          className="flex h-[26rem] flex-col gap-2.5 overflow-y-auto rounded-2xl border border-line bg-panel p-5"
        >
          {messages.slice(0, count).map((m, i) => (
            <p
              key={i}
              className={`chat-bubble max-w-[78%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
                m.from === "me"
                  ? "self-end rounded-br-sm bg-ink text-panel"
                  : "self-start rounded-bl-sm border border-line bg-white"
              }`}
            >
              {m.text}
            </p>
          ))}
          {typing && (
            <div data-testid="typing" aria-hidden="true" className="chat-typing self-end rounded-2xl rounded-br-sm bg-ink/10 px-4 py-3.5">
              <i />
              <i />
              <i />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
