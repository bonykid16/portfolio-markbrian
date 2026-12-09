import { render, screen } from "@testing-library/react";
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
  await userEvent.selectOptions(screen.getByLabelText("Which service"), "Animated reel");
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
