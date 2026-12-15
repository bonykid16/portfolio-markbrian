import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { vi } from "vitest";
import { AskMe } from "@/components/AskMe";
import { SITE } from "@/content/site";

const { greeting, questions } = SITE.about.ask;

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
