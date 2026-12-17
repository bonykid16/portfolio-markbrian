"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { SocialIcon, SOCIAL_LABEL } from "@/components/SocialIcon";
import { SITE } from "@/content/site";
import type { SocialPlatform } from "@/content/types";
import {
  submitContact,
  validateContact,
  type ContactErrors,
  type ContactInput,
  type ServiceChoice,
} from "@/lib/contact";

type Status = "idle" | "sending" | "sent" | "error";
type Field = "name" | "email" | "message";

const EMPTY: ContactInput = {
  name: "",
  email: "",
  service: "unsure",
  budget: "",
  message: "",
  botcheck: false,
};

const FIELD_ORDER: Field[] = ["name", "email", "message"];

const inputClass =
  "mt-2 w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-base text-ink placeholder:text-muted focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent aria-[invalid=true]:border-error";

type Fallback = { label: string; href: string };

type Social = { platform: SocialPlatform; href: string };

export function ContactForm({
  submit = submitContact,
  fallback = SITE.contact.fallback,
  email = SITE.contact.email,
  socials = SITE.contact.socials,
}: {
  submit?: typeof submitContact;
  fallback?: Fallback;
  email?: string;
  socials?: Social[];
}) {
  const [values, setValues] = useState<ContactInput>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const sending = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const L = SITE.contact.labels;

  const set = <K extends keyof ContactInput>(key: K, value: ContactInput[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    const found = validateContact(values);
    setErrors(found);
    const first = FIELD_ORDER.find((f) => found[f]);
    if (first) {
      ({ name: nameRef, email: emailRef, message: messageRef })[first].current?.focus();
      return;
    }
    sending.current = true;
    setStatus("sending");
    const result = await submit(values, process.env.NEXT_PUBLIC_WEB3FORMS_KEY);
    sending.current = false;
    if (result.ok) {
      setValues(EMPTY);
      setStatus("sent");
    } else {
      setStatus("error");
    }
  }

  const errorProps = (field: Field) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
  });

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="mx-auto grid max-w-5xl scroll-mt-24 items-stretch gap-12 px-5 py-24 md:grid-cols-[1.1fr_1fr] md:gap-14 md:px-8 md:py-36"
    >
      <div className="flex flex-col">
        <div className="rise">
          <h2
            id="contact-heading"
            className="text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.04em]"
          >
            <span className="block text-ink">{SITE.contact.heading[0]}</span>
            <span className="block text-muted">{SITE.contact.heading[1]}</span>
          </h2>
          <p className="mt-6 max-w-[60ch] text-muted">{SITE.contact.sub}</p>
        </div>

        {(email || socials.length > 0) && (
          <div className="rise mt-12 md:mt-auto md:pt-16">
            {email && <CopyEmail email={email} />}
            {socials.length > 0 && (
              <ul aria-label="Social links" className="mt-5 flex gap-3">
                {socials.map((s) => (
                  <li key={s.platform}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className="grid size-9 place-items-center rounded-full border border-line bg-paper text-ink motion-safe:transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                    >
                      <SocialIcon platform={s.platform} />
                      <span className="sr-only">{SOCIAL_LABEL[s.platform]}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="rise">
        <div className="rounded-2xl border border-line bg-surface p-6 md:p-8">
          <h3 className="text-2xl font-semibold tracking-[-0.02em] md:text-[1.75rem]">
            {SITE.contact.formHeading}
          </h3>
          <p className="mt-2 text-sm text-muted">{SITE.contact.formSub}</p>

          <form noValidate onSubmit={onSubmit} className="mt-6 grid gap-5">
            <div>
              <label htmlFor="name" className="text-sm font-medium">
                {L.name}
              </label>
              <input
                id="name"
                ref={nameRef}
                autoComplete="name"
                placeholder="Your name"
                value={values.name}
                onChange={(e) => set("name", e.target.value)}
                className={inputClass}
                {...errorProps("name")}
              />
              <ErrorText field="name" message={errors.name} />
            </div>

            <div>
              <label htmlFor="email" className="text-sm font-medium">
                {L.email}
              </label>
              <input
                id="email"
                ref={emailRef}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={(e) => set("email", e.target.value)}
                className={inputClass}
                {...errorProps("email")}
              />
              <ErrorText field="email" message={errors.email} />
            </div>

            <fieldset>
              <legend id="service-label" className="text-sm font-medium">
                {L.service}
              </legend>
              <div role="radiogroup" aria-labelledby="service-label" className="mt-2.5 flex flex-wrap gap-2">
                {SITE.contact.serviceOptions.map((o) => (
                  <label key={o.value} className="cursor-pointer">
                    <input
                      type="radio"
                      name="service"
                      value={o.value}
                      checked={values.service === o.value}
                      onChange={() => set("service", o.value as ServiceChoice)}
                      className="peer sr-only"
                    />
                    <span className="flex items-center rounded-full border border-line bg-paper px-4 py-2 text-sm motion-safe:transition-colors hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2">
                      {o.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="message" className="text-sm font-medium">
                {L.message}
              </label>
              <textarea
                id="message"
                ref={messageRef}
                rows={4}
                placeholder="What are we creating?"
                value={values.message}
                onChange={(e) => set("message", e.target.value)}
                className={`${inputClass} resize-y`}
                {...errorProps("message")}
              />
              <ErrorText field="message" message={errors.message} />
            </div>

            {/* Honeypot for spam bots; hidden from people and screen readers. */}
            <input
              type="checkbox"
              name="botcheck"
              tabIndex={-1}
              aria-hidden="true"
              className="hidden"
              checked={values.botcheck}
              onChange={(e) => set("botcheck", e.target.checked)}
            />

            <div className="grid gap-3">
              <button
                type="submit"
                disabled={status === "sending"}
                className="flex h-11 items-center justify-center rounded-full bg-ink px-6 font-medium text-paper motion-safe:transition-colors hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {status === "sending" ? SITE.contact.sending : SITE.contact.submit}
              </button>
              <p aria-live="polite" className="text-sm">
                {status === "sent" && SITE.contact.success}
                {status === "error" && (
                  <span className="text-error">
                    {SITE.contact.error}
                    {fallback.href && (
                      <>
                        {" "}
                        <a href={fallback.href} className="font-medium underline underline-offset-2">
                          {fallback.label}
                        </a>
                      </>
                    )}
                  </span>
                )}
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      // Clipboard blocked: the address is still there to select by hand.
    }
  }

  return (
    <div>
      <p className="text-sm text-muted">Prefer to write directly?</p>
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <a
          href={`mailto:${email}`}
          className="break-all text-xl font-semibold tracking-[-0.02em] hover:text-accent focus-visible:text-accent md:text-2xl"
        >
          {email}
        </a>
        <button
          type="button"
          onClick={copy}
          className="grid size-8 place-items-center rounded-md text-ink motion-safe:transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <svg viewBox="0 0 16 16" className="size-[18px]" aria-hidden="true">
            <rect x="5.5" y="5.5" width="8" height="8" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <path d="M10.5 3.5v-.4A1.6 1.6 0 0 0 8.9 1.5H3.1a1.6 1.6 0 0 0-1.6 1.6v5.8a1.6 1.6 0 0 0 1.6 1.6h.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
          <span className="sr-only">Copy email</span>
        </button>
        <span aria-live="polite" className="text-sm text-muted">
          {copied ? "Copied" : ""}
        </span>
      </div>
    </div>
  );
}

function ErrorText({ field, message }: { field: Field; message?: string }) {
  if (!message) return null;
  return (
    <p id={`${field}-error`} className="mt-1 text-sm text-error">
      {message}
    </p>
  );
}
