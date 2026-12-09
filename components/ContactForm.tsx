"use client";

import { useRef, useState, type FormEvent } from "react";
import { SITE } from "@/content/site";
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
  "mt-1.5 w-full rounded-[4px] border border-line bg-panel px-3 py-2.5 text-[15px] text-ink placeholder:text-muted/70 aria-[invalid=true]:border-error";

type Fallback = { label: string; href: string };

export function ContactForm({
  submit = submitContact,
  fallback = SITE.contact.fallback,
}: {
  submit?: typeof submitContact;
  fallback?: Fallback;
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
      className="mx-auto mt-24 grid max-w-6xl gap-10 px-5 md:mt-32 md:grid-cols-[0.8fr_1.2fr] md:px-8"
    >
      <div>
        <h2 id="contact-heading" className="text-3xl font-bold tracking-[-0.03em] md:text-4xl">
          {SITE.contact.heading}
        </h2>
        <p className="mt-4 max-w-[36ch] leading-relaxed text-muted">{SITE.contact.sub}</p>
      </div>

      <form noValidate onSubmit={onSubmit} className="grid gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="text-sm font-medium">
              {L.name}
            </label>
            <input
              id="name"
              ref={nameRef}
              autoComplete="name"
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
              value={values.email}
              onChange={(e) => set("email", e.target.value)}
              className={inputClass}
              {...errorProps("email")}
            />
            <ErrorText field="email" message={errors.email} />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="service" className="text-sm font-medium">
              {L.service}
            </label>
            <select
              id="service"
              value={values.service}
              onChange={(e) => set("service", e.target.value as ServiceChoice)}
              className={inputClass}
            >
              {SITE.contact.serviceOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="budget" className="text-sm font-medium">
              {L.budget}
            </label>
            <input
              id="budget"
              value={values.budget}
              onChange={(e) => set("budget", e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="message" className="text-sm font-medium">
            {L.message}
          </label>
          <textarea
            id="message"
            ref={messageRef}
            rows={5}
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

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={status === "sending"}
            className="rounded-[4px] bg-ink px-5 py-3 text-sm font-semibold text-bench disabled:opacity-60"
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
    </section>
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
