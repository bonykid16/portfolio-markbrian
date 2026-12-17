import { render, screen, within } from "@testing-library/react";
import { vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { ContactForm } from "@/components/ContactForm";

async function fillValid() {
  await userEvent.type(screen.getByLabelText("Name"), "Ana");
  await userEvent.type(screen.getByLabelText("Email"), "ana@example.com");
  await userEvent.type(screen.getByLabelText("Message"), "Need a reel");
}

test("shows inline errors and does not submit when invalid", async () => {
  const submit = vi.fn();
  render(<ContactForm submit={submit} />);
  await userEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(screen.getByText("Enter your name.")).toBeInTheDocument();
  expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
  expect(screen.getByLabelText("Name")).toHaveFocus();
  expect(submit).not.toHaveBeenCalled();
});

test("sends the chosen service", async () => {
  const submit = vi.fn().mockResolvedValue({ ok: true });
  render(<ContactForm submit={submit} />);
  await fillValid();
  await userEvent.click(screen.getByRole("radio", { name: "Animated reel" }));
  await userEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(submit.mock.calls[0][0]).toMatchObject({ name: "Ana", service: "animation", botcheck: false });
});

test("success clears form and shows message", async () => {
  const submit = vi.fn().mockResolvedValue({ ok: true });
  render(<ContactForm submit={submit} />);
  await fillValid();
  await userEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(await screen.findByText("Message sent. I'll reply within 1–2 days.")).toBeInTheDocument();
  expect(screen.getByLabelText("Name")).toHaveValue("");
});

test("error keeps typed values", async () => {
  const submit = vi.fn().mockResolvedValue({ ok: false });
  render(<ContactForm submit={submit} />);
  await fillValid();
  await userEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(
    await screen.findByText("Your message didn't send. Check your connection and try again."),
  ).toBeInTheDocument();
  expect(screen.getByLabelText("Name")).toHaveValue("Ana");
  expect(screen.getByLabelText("Message")).toHaveValue("Need a reel");
});

test("double click sends once", async () => {
  let resolve!: (v: { ok: true }) => void;
  const submit = vi.fn(() => new Promise<{ ok: true }>((r) => (resolve = r)));
  render(<ContactForm submit={submit} />);
  await fillValid();
  await userEvent.dblClick(screen.getByRole("button", { name: "Send message" }));
  expect(submit).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "Sending…" })).toBeDisabled();
  resolve({ ok: true });
  expect(await screen.findByText("Message sent. I'll reply within 1–2 days.")).toBeInTheDocument();
});

test("error text uses the accessible error color, not the playhead red", async () => {
  render(<ContactForm submit={vi.fn()} />);
  await userEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(screen.getByText("Enter your name.")).toHaveClass("text-error");
});

test("a failed send offers another way to reach me when one is set", async () => {
  const submit = vi.fn().mockResolvedValue({ ok: false });
  render(<ContactForm submit={submit} fallback={{ label: "Message me on Facebook", href: "https://facebook.com/example" }} />);
  await fillValid();
  await userEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(await screen.findByRole("link", { name: "Message me on Facebook" })).toHaveAttribute(
    "href",
    "https://facebook.com/example",
  );
});

test("the heading has two lines and the form sits in a card with its own heading", () => {
  render(<ContactForm />);
  expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Got a project?Let's make it.");
  expect(screen.getByRole("heading", { level: 3, name: "Send a message" })).toBeInTheDocument();
  expect(screen.queryByLabelText(/Budget/)).toBeNull();
});

test("the service is picked from chips, with Not sure yet chosen to start", () => {
  render(<ContactForm />);
  const group = screen.getByRole("radiogroup", { name: "What do you need?" });
  expect(within(group).getAllByRole("radio")).toHaveLength(5);
  expect(within(group).getByRole("radio", { name: "Not sure yet" })).toBeChecked();
});

test("choosing a chip moves the selection to it", async () => {
  render(<ContactForm />);
  await userEvent.click(screen.getByRole("radio", { name: "Website" }));
  expect(screen.getByRole("radio", { name: "Website" })).toBeChecked();
  expect(screen.getByRole("radio", { name: "Not sure yet" })).not.toBeChecked();
});

test("no email or social links show until they are set", () => {
  render(<ContactForm email="" socials={[]} />);
  expect(screen.queryByRole("button", { name: "Copy email" })).toBeNull();
  expect(screen.queryByRole("list", { name: "Social links" })).toBeNull();
});

test("the email can be copied with one click", async () => {
  const user = userEvent.setup();
  const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
  render(<ContactForm email="hello@example.com" socials={[]} />);
  expect(screen.getByText("hello@example.com")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Copy email" }));
  expect(writeText).toHaveBeenCalledWith("hello@example.com");
  expect(await screen.findByText("Copied")).toBeInTheDocument();
});

test("social links open the profiles", () => {
  render(
    <ContactForm email="" socials={[{ platform: "facebook", href: "https://facebook.com/me" }]} />,
  );
  const list = screen.getByRole("list", { name: "Social links" });
  expect(within(list).getByRole("link", { name: "Facebook" })).toHaveAttribute(
    "href",
    "https://facebook.com/me",
  );
});

test("the form card has no gradient block behind it", () => {
  const { container } = render(<ContactForm />);
  expect(container.querySelector(".contact-tilt")).toBeNull();
  const card = screen.getByRole("heading", { level: 3, name: "Send a message" }).parentElement!;
  expect(card).toHaveClass("bg-surface", "rounded-2xl", "border-line");
  expect(card.className).not.toMatch(/shadow/);
});

test("selected chip is ink with white text", () => {
  render(<ContactForm />);
  const radio = screen.getByRole("radio", { name: "Not sure yet" });
  expect(radio).toBeChecked();
  const chip = radio.nextElementSibling as HTMLElement;
  expect(chip).toHaveClass("peer-checked:bg-ink", "peer-checked:text-paper", "rounded-full", "border-line");
});

test("the contact section has no gradient and no track colors", () => {
  const { container } = render(<ContactForm />);
  const html = container.innerHTML;
  expect(html).not.toMatch(/gradient/);
  expect(html).not.toMatch(/(?:bg|text|border|ring|from|via|to)-(?:animation|video|social|web|playhead|bench|panel)\b/);
  expect(html).not.toMatch(/--color-/);
  expect(container.querySelector("section")).toHaveAttribute("id", "contact");
  expect(container.querySelector("section")).toHaveClass("scroll-mt-24", "py-24", "md:py-36");
});
