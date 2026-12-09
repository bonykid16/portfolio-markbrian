export type ServiceChoice = "animation" | "video" | "social" | "web" | "unsure";

export type ContactInput = {
  name: string;
  email: string;
  service: ServiceChoice;
  budget: string;
  message: string;
  /** Web3Forms honeypot: real people never tick it. */
  botcheck: boolean;
};

export type ContactErrors = Partial<Record<"name" | "email" | "message", string>>;

const WEB3FORMS_URL = "https://api.web3forms.com/submit";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContact(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  if (!input.name.trim()) errors.name = "Enter your name.";
  const email = input.email.trim();
  if (!email) errors.email = "Enter your email.";
  else if (!EMAIL_PATTERN.test(email)) errors.email = "Enter an email like name@example.com.";
  if (!input.message.trim()) errors.message = "Write a short message about your project.";
  return errors;
}

type FetchLike = (url: string, init: RequestInit) => Promise<{ json(): Promise<unknown> }>;

export async function submitContact(
  input: ContactInput,
  key: string | undefined,
  fetchFn: FetchLike = fetch,
): Promise<{ ok: true } | { ok: false }> {
  if (!key) {
    console.error(
      "Contact form: NEXT_PUBLIC_WEB3FORMS_KEY is not set. Add it to .env.local (see HOW-TO-ADD-WORK.md).",
    );
    return { ok: false };
  }
  try {
    const res = await fetchFn(WEB3FORMS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: key,
        subject: `New project inquiry from ${input.name.trim()}`,
        name: input.name.trim(),
        email: input.email.trim(),
        service: input.service,
        budget: input.budget.trim(),
        message: input.message.trim(),
        botcheck: input.botcheck,
      }),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success ? { ok: true } : { ok: false };
  } catch {
    return { ok: false };
  }
}
