"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/content/site";

type Message = { from: "visitor" | "me"; text: string };

/** Tap a question and I answer in a small chat, after a short typing pause. */
export function AskMe() {
  const { greeting, questions } = SITE.about.ask;
  const [messages, setMessages] = useState<Message[]>([{ from: "me", text: greeting }]);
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

  function ask(q: { question: string; answer: string }) {
    if (typing) return;
    setMessages((m) => [...m, { from: "visitor", text: q.question }]);
    setTyping(true);
    timer.current = setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { from: "me", text: q.answer }]);
    }, 800);
  }

  return (
    <div className="rounded-2xl border border-line bg-panel p-5">
      <div className="mb-4 flex flex-wrap gap-2">
        {questions.map((q) => (
          <button
            key={q.question}
            type="button"
            disabled={typing}
            onClick={() => ask(q)}
            className="rounded-full border border-line bg-white/50 px-4 py-2 text-[13.5px] font-medium transition-colors hover:bg-white disabled:cursor-default disabled:opacity-50"
          >
            {q.question}
          </button>
        ))}
      </div>
      <div
        ref={log}
        role="log"
        aria-live="polite"
        aria-label="Ask me"
        className="flex h-60 flex-col gap-2 overflow-y-auto pr-1"
      >
        {messages.map((m, i) => (
          <p
            key={i}
            className={`chat-bubble max-w-[82%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
              m.from === "visitor"
                ? "self-end rounded-br-sm bg-ink text-panel"
                : "self-start rounded-bl-sm border border-line bg-white"
            }`}
          >
            {m.text}
          </p>
        ))}
        {typing && (
          <div data-testid="typing" aria-hidden="true" className="chat-typing self-start rounded-2xl rounded-bl-sm bg-ink/10 px-4 py-3.5">
            <i />
            <i />
            <i />
          </div>
        )}
      </div>
    </div>
  );
}
