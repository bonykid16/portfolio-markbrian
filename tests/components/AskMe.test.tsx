import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { vi } from "vitest";
import { AskMe } from "@/components/AskMe";
import { SITE } from "@/content/site";

const { greeting, status, fallback, questions } = SITE.about.ask;
const chips = questions.slice(0, 4);

afterEach(() => vi.useRealTimers());

test("starts with a greeting and one button per question", () => {
  render(<AskMe />);
  const chat = screen.getByRole("log", { name: "Ask me" });
  expect(within(chat).getByText(greeting)).toBeInTheDocument();
  chips.forEach((q) => expect(screen.getByRole("button", { name: q.question })).toBeInTheDocument());
  expect(screen.queryByRole("button", { name: questions[4].question })).toBeNull();
});

test("asking shows the question, a typing pause, then the answer", async () => {
  vi.useFakeTimers();
  render(<AskMe />);
  const chat = screen.getByRole("log", { name: "Ask me" });
  fireEvent.click(screen.getByRole("button", { name: questions[1].question }));
  expect(within(chat).getByText(questions[1].question)).toBeInTheDocument();
  expect(within(chat).getByTestId("typing")).toBeInTheDocument();
  expect(within(chat).queryByText(questions[1].answer)).toBeNull();
  await act(() => vi.advanceTimersByTimeAsync(900));
  expect(within(chat).getByText(questions[1].answer)).toBeInTheDocument();
  expect(within(chat).queryByTestId("typing")).toBeNull();
});

test("questions are locked while an answer is on its way", async () => {
  vi.useFakeTimers();
  render(<AskMe />);
  fireEvent.click(screen.getByRole("button", { name: questions[0].question }));
  expect(screen.getByRole("button", { name: questions[2].question })).toBeDisabled();
  await act(() => vi.advanceTimersByTimeAsync(900));
  expect(screen.getByRole("button", { name: questions[2].question })).toBeEnabled();
});

test("several questions pile up in order", async () => {
  vi.useFakeTimers();
  render(<AskMe />);
  const chat = screen.getByRole("log", { name: "Ask me" });
  for (const q of [questions[0], questions[3]]) {
    fireEvent.click(screen.getByRole("button", { name: q.question }));
    await act(() => vi.advanceTimersByTimeAsync(900));
  }
  const text = chat.textContent ?? "";
  expect(text.indexOf(questions[0].answer)).toBeLessThan(text.indexOf(questions[3].question));
  expect(text).toContain(questions[3].answer);
});

test("the chat has a header with my name and that I am available", () => {
  render(<AskMe />);
  const header = screen.getByRole("group", { name: `Chat with ${SITE.name}` });
  expect(within(header).getByText(SITE.name)).toBeInTheDocument();
  expect(within(header).getByText(status)).toBeInTheDocument();
});

test("an answer arrives with a small card of facts", async () => {
  vi.useFakeTimers();
  render(<AskMe />);
  const chat = screen.getByRole("log", { name: "Ask me" });
  const q = questions[1];
  expect(q.card).toBeDefined();
  expect(within(chat).queryByText(q.card!.label)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: q.question }));
  await act(() => vi.advanceTimersByTimeAsync(900));
  const card = within(chat).getByRole("group", { name: q.card!.label });
  q.card!.items.forEach((item) => expect(within(card).getByText(item)).toBeInTheDocument());
});

test("the visitor's question shows Seen once I have answered it", async () => {
  vi.useFakeTimers();
  render(<AskMe />);
  const chat = screen.getByRole("log", { name: "Ask me" });
  fireEvent.click(screen.getByRole("button", { name: questions[0].question }));
  expect(within(chat).queryByText("Seen")).toBeNull();
  await act(() => vi.advanceTimersByTimeAsync(900));
  expect(within(chat).getByText("Seen")).toBeInTheDocument();
});

test("a used suggestion is replaced by the next question", async () => {
  vi.useFakeTimers();
  render(<AskMe />);
  fireEvent.click(screen.getByRole("button", { name: chips[0].question }));
  await act(() => vi.advanceTimersByTimeAsync(900));
  expect(screen.queryByRole("button", { name: chips[0].question })).toBeNull();
  expect(screen.getByRole("button", { name: questions[4].question })).toBeInTheDocument();
});

function type(text: string) {
  fireEvent.change(screen.getByRole("textbox", { name: "Type your question" }), { target: { value: text } });
  fireEvent.click(screen.getByRole("button", { name: "Send" }));
}

test("a typed question gets the answer from the knowledge base", async () => {
  vi.useFakeTimers();
  render(<AskMe />);
  const chat = screen.getByRole("log", { name: "Ask me" });
  const target = questions.find((q) => q.keywords.includes("pric"))!;
  type("what are your prices?");
  expect(within(chat).getByText("what are your prices?")).toBeInTheDocument();
  expect(within(chat).getByTestId("typing")).toBeInTheDocument();
  await act(() => vi.advanceTimersByTimeAsync(900));
  expect(within(chat).getByText(target.answer)).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Type your question" })).toHaveValue("");
});

test("a question with no answer says so and points to the contact form", async () => {
  vi.useFakeTimers();
  render(<AskMe />);
  const chat = screen.getByRole("log", { name: "Ask me" });
  type("do you like pizza");
  await act(() => vi.advanceTimersByTimeAsync(900));
  expect(within(chat).getByText(fallback)).toBeInTheDocument();
  expect(within(chat).getByRole("link", { name: "Send me a message" })).toHaveAttribute("href", "#contact");
});

test("an empty message is not sent, and typing is locked while an answer is on its way", async () => {
  vi.useFakeTimers();
  render(<AskMe />);
  const chat = screen.getByRole("log", { name: "Ask me" });
  type("   ");
  expect(within(chat).queryByTestId("typing")).toBeNull();
  expect(within(chat).getAllByText(/./).length).toBe(1);
  type("where are you");
  expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  await act(() => vi.advanceTimersByTimeAsync(900));
  expect(screen.getByRole("button", { name: "Send" })).toBeEnabled();
});

test("my bubbles are bordered white and the visitor's are ink", async () => {
  vi.useFakeTimers();
  render(<AskMe />);
  const chat = screen.getByRole("log", { name: "Ask me" });
  const mine = within(chat).getByText(greeting);
  expect(mine.className).toContain("bg-white");
  expect(mine.className).toContain("border-line");
  fireEvent.click(screen.getByRole("button", { name: questions[0].question }));
  const visitor = within(chat).getByText(questions[0].question);
  expect(visitor.className).toContain("bg-ink");
  expect(visitor.className).toContain("text-paper");
  await act(() => vi.advanceTimersByTimeAsync(900));
});

test("the send button is a pressed key with an ink face", () => {
  render(<AskMe />);
  const send = screen.getByRole("button", { name: "Send" });
  expect(send).toHaveClass("btn-key", "rounded-full", "min-h-11");
  // The face is ink with white text, set in buttons.css.
  expect(send.querySelector(".btn-key-face")).toHaveTextContent("Send");
});

test("the header avatar is plain ink and the status dot is the green online dot", () => {
  const { container } = render(<AskMe />);
  const header = screen.getByRole("group", { name: `Chat with ${SITE.name}` });
  expect(header.querySelector(".bg-ink")).not.toBeNull();
  const dot = header.querySelector('[data-testid="status-dot"]')!;
  expect(dot).toHaveClass("bg-online");
  expect(dot).toHaveAttribute("aria-hidden", "true");
  expect(dot).not.toHaveClass("bg-ink");
  expect(container.innerHTML).not.toMatch(/conic-gradient|emerald|var\(--color-(animation|social|video|web)\)/);
});

test("the typing box has a 12px radius and an accent focus ring", () => {
  render(<AskMe />);
  const input = screen.getByRole("textbox", { name: "Type your question" });
  expect(input.className).toContain("rounded-xl");
  expect(input.className).toContain("focus-visible:ring-accent");
});

test("every knowledge base entry has keywords, so typing can find it", () => {
  questions.forEach((q) => expect(q.keywords.length).toBeGreaterThan(0));
  expect(questions.length).toBeGreaterThanOrEqual(8);
});

test("the typing box is 16px so iOS does not zoom, and has an accent caret", () => {
  render(<AskMe />);
  const input = screen.getByRole("textbox", { name: "Type your question" });
  expect(input.className).toContain("text-base");
  expect(input.className).toContain("caret-accent");
  expect(input.className).not.toContain("text-[15px]");
});
