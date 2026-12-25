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

test("sends the name, email and message, with no service question", async () => {
  const submit = vi.fn().mockResolvedValue({ ok: true });
  render(<ContactForm submit={submit} />);
  await fillValid();
  await userEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(submit.mock.calls[0][0]).toMatchObject({ name: "Ana", email: "ana@example.com", message: "Need a reel" });
  expect(submit.mock.calls[0][0]).not.toHaveProperty("service");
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

test("the card asks only for name, email and a message", () => {
  render(<ContactForm />);
  expect(screen.queryByText("What do you need?")).toBeNull();
  expect(screen.queryByRole("radiogroup")).toBeNull();
  expect(screen.queryAllByRole("radio")).toHaveLength(0);
  expect(screen.getAllByRole("textbox")).toHaveLength(3);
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

test("the form card is flat with one soft shadow and no gradient block behind it", () => {
  const { container } = render(<ContactForm />);
  expect(container.querySelector(".contact-tilt")).toBeNull();
  const card = screen.getByRole("heading", { level: 3, name: "Send a message" }).parentElement!;
  expect(card).toHaveClass("bg-surface", "rounded-2xl", "border-line");
  // One soft, wide, low shadow lifts the card (BIBLE section 3); nothing else shadowy.
  expect(card).toHaveClass("shadow-[0_16px_40px_-12px_rgba(10,10,10,0.12)]");
  expect(card.className.match(/shadow/g)).toHaveLength(1);
});

test("the contact section has no gradient and no track colors", () => {
  const { container } = render(<ContactForm />);
  const html = container.innerHTML;
  expect(html).not.toMatch(/gradient/);
  expect(html).not.toMatch(/(?:bg|text|border|ring|from|via|to)-(?:animation|video|social|web|playhead|bench|panel)\b/);
  expect(html).not.toMatch(/--color-/);
  expect(container.querySelector("section")).toHaveAttribute("id", "contact");
  expect(container.querySelector("section")).toHaveClass("scroll-mt-24", "py-16", "md:py-24");
});

test("the email sits under the intro, not pushed to the bottom of the column", () => {
  const { container } = render(<ContactForm />);
  expect(container.innerHTML).not.toMatch(/md:mt-auto/);
  expect(container.querySelector("section")).toHaveClass("md:items-center");
});
