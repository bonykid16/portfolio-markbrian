import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { vi } from "vitest";
import { AskMe } from "@/components/AskMe";
import { SITE } from "@/content/site";

const { greeting, status, questions } = SITE.about.ask;

afterEach(() => vi.useRealTimers());

test("starts with a greeting and one button per question", () => {
  render(<AskMe />);
  const chat = screen.getByRole("log", { name: "Ask me" });
  expect(within(chat).getByText(greeting)).toBeInTheDocument();
  questions.forEach((q) => expect(screen.getByRole("button", { name: q.question })).toBeInTheDocument());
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

test("a question that was already asked cannot be asked again", async () => {
  vi.useFakeTimers();
  render(<AskMe />);
  const button = screen.getByRole("button", { name: questions[2].question });
  fireEvent.click(button);
  await act(() => vi.advanceTimersByTimeAsync(900));
  expect(button).toBeDisabled();
});
