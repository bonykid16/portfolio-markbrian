"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { SITE } from "@/content/site";
import { StatusDot } from "@/components/StatusDot";
import type { AskQuestion } from "@/content/types";
import { matchQuestion } from "@/lib/matchQuestion";

type Message = {
  from: "visitor" | "me";
  text: string;
  card?: AskQuestion["card"];
  /** Shown when I have no answer: a way to reach me instead. */
  link?: { label: string; href: string };
};

/** Tap a suggestion or type a question; I answer from my own list, after a short typing pause. */
export function AskMe() {
  const { greeting, status, fallback, questions } = SITE.about.ask;
  const [messages, setMessages] = useState<Message[]>([{ from: "me", text: greeting }]);
  const [asked, setAsked] = useState<string[]>([]);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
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

  /** Shows the visitor's words, then my answer after a short typing pause. */
  function send(visitorText: string, reply: Message, answered?: AskQuestion) {
    if (answered) setAsked((a) => (a.includes(answered.question) ? a : [...a, answered.question]));
    setMessages((m) => [...m, { from: "visitor", text: visitorText }]);
    setTyping(true);
    timer.current = setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, reply]);
    }, 800);
  }

  function ask(q: AskQuestion) {
    if (typing) return;
    send(q.question, { from: "me", text: q.answer, card: q.card }, q);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (typing || !text) return;
    setDraft("");
    const found = matchQuestion(text, questions);
    send(
      text,
      found
        ? { from: "me", text: found.answer, card: found.card }
        : { from: "me", text: fallback, link: { label: "Send me a message", href: "#contact" } },
      found ?? undefined,
    );
  }

  const suggestions = questions.filter((q) => !asked.includes(q.question)).slice(0, 4);

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <div
        role="group"
        aria-label={`Chat with ${SITE.name}`}
        className="flex items-center gap-3 border-b border-line bg-white px-5 py-3"
      >
        <span
          aria-hidden="true"
          className="grid size-10 place-items-center rounded-full bg-ink text-xs font-semibold text-paper"
        >
          {SITE.name
            .split(" ")
            .map((w) => w[0])
            .join("")}
        </span>
        <div>
          <p className="text-sm font-semibold leading-tight">{SITE.name}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
            <StatusDot />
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
                  ? "rounded-br-sm bg-ink text-paper"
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
                    <span key={item} className="rounded-full border border-line bg-white px-3 py-1 text-[13px] font-medium">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {m.link && (
              <a href={m.link.href} className="px-1 text-sm font-medium underline underline-offset-4">
                {m.link.label}
              </a>
            )}
            {m.from === "visitor" && messages[i + 1] && <span className="px-1 text-[11px] text-muted">Seen</span>}
          </div>
        ))}
        {typing && (
          <div data-testid="typing" aria-hidden="true" className="chat-typing self-start rounded-2xl rounded-bl-sm bg-line px-4 py-3.5">
            <i />
            <i />
            <i />
          </div>
        )}
      </div>

      <div className="border-t border-line bg-white px-5 py-4">
        {suggestions.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {suggestions.map((q) => (
              <button
                key={q.question}
                type="button"
                disabled={typing}
                onClick={() => ask(q)}
                className="min-h-11 rounded-full border border-line bg-white px-4 py-2 text-[13.5px] font-medium motion-safe:transition-colors hover:bg-surface disabled:cursor-default disabled:opacity-40"
              >
                {q.question}
              </button>
            ))}
          </div>
        )}
        <form onSubmit={submit} className="flex gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label="Type your question"
            placeholder="Type your question"
            autoComplete="off"
            maxLength={200}
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-2 text-base caret-accent placeholder:text-sm placeholder:text-muted/70 sm:px-4 sm:placeholder:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
          <button
            type="submit"
            disabled={typing}
            className="min-h-11 rounded-full bg-ink px-4 py-2 text-[14px] sm:px-5 font-medium text-paper motion-safe:transition-colors hover:bg-ink/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-default disabled:opacity-40"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
