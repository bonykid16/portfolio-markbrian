"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/content/site";
import type { AskQuestion } from "@/content/types";

type Message = { from: "visitor" | "me"; text: string; card?: AskQuestion["card"] };

/** Tap a question and I answer in a small chat, after a short typing pause. */
export function AskMe() {
  const { greeting, status, questions } = SITE.about.ask;
  const [messages, setMessages] = useState<Message[]>([{ from: "me", text: greeting }]);
  const [asked, setAsked] = useState<string[]>([]);
  const [typing, setTyping] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    log.current?.scrollTo?.({ top: log.current.scrollHeight });
  }, [messages, typing]);

  // Leaving the page cancels a pending answer.
  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function ask(q: AskQuestion) {
    if (typing || asked.includes(q.question)) return;
    setAsked((a) => [...a, q.question]);
    setMessages((m) => [...m, { from: "visitor", text: q.question }]);
    setTyping(true);
    timer.current = setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { from: "me", text: q.answer, card: q.card }]);
    }, 800);
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-line bg-panel">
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
            {status}
          </p>
        </div>
      </div>

      <div
        ref={log}
        role="log"
        aria-live="polite"
        aria-label="Ask me"
        className="flex h-72 flex-col gap-1.5 overflow-y-auto p-5"
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={`chat-bubble flex max-w-[84%] flex-col gap-1.5 ${
              m.from === "visitor" ? "items-end self-end" : "items-start self-start"
            }`}
          >
            <p
              className={`rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
                m.from === "visitor"
                  ? "rounded-br-sm bg-ink text-panel"
                  : "rounded-bl-sm border border-line bg-white"
              }`}
            >
              {m.text}
            </p>
            {m.card && (
              <div role="group" aria-label={m.card.label} className="rounded-xl border border-line bg-white px-3.5 py-3">
                <p className="text-xs font-medium text-muted">{m.card.label}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {m.card.items.map((item) => (
                    <span key={item} className="rounded-full bg-ink/[0.07] px-3 py-1 text-[13px] font-medium">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {m.from === "visitor" && messages[i + 1] && <span className="px-1 text-[11px] text-muted">Seen</span>}
          </div>
        ))}
        {typing && (
          <div data-testid="typing" aria-hidden="true" className="chat-typing self-start rounded-2xl rounded-bl-sm bg-ink/10 px-4 py-3.5">
            <i />
            <i />
            <i />
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-line bg-white/50 px-5 py-4">
        {questions.map((q) => (
          <button
            key={q.question}
            type="button"
            disabled={typing || asked.includes(q.question)}
            onClick={() => ask(q)}
            className="rounded-full border border-line bg-white px-4 py-2 text-[13.5px] font-medium transition-colors hover:bg-panel disabled:cursor-default disabled:opacity-40"
          >
            {q.question}
          </button>
        ))}
      </div>
    </div>
  );
}
