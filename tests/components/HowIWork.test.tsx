import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { HowIWork } from "@/components/HowIWork";
import { SITE } from "@/content/site";

const steps = SITE.process.steps;

afterEach(() => vi.useRealTimers());

test("the four steps are an ordered list, with the first one open", () => {
  render(<HowIWork />);
  const list = screen.getByRole("list");
  expect(list.tagName).toBe("OL");
  expect(within(list).getAllByRole("listitem")).toHaveLength(4);
  expect(screen.getByRole("button", { name: steps[0].title })).toHaveAttribute("aria-current", "step");
});

test("the chat starts with the first exchange only", () => {
  render(<HowIWork />);
  const chat = screen.getByRole("log", { name: "Sample conversation" });
  expect(within(chat).getByText(steps[0].ask)).toBeInTheDocument();
  expect(within(chat).getByText(steps[0].answer)).toBeInTheDocument();
  expect(within(chat).queryByText(steps[1].ask)).toBeNull();
});

test("clicking a step shows the conversation up to that step", async () => {
  render(<HowIWork />);
  await userEvent.click(screen.getByRole("button", { name: steps[2].title }));
  const chat = screen.getByRole("log", { name: "Sample conversation" });
  expect(within(chat).getByText(steps[2].answer)).toBeInTheDocument();
  expect(within(chat).getByText(steps[1].ask)).toBeInTheDocument();
  expect(within(chat).queryByText(steps[3].ask)).toBeNull();
  expect(screen.getByRole("button", { name: steps[2].title })).toHaveAttribute("aria-current", "step");
});

test("each step's description sits under its title", () => {
  render(<HowIWork />);
  steps.forEach((s) => expect(screen.getByText(s.body)).toBeInTheDocument());
});

test("play runs the whole project with a typing pause before each reply", async () => {
  // Fake timers and userEvent do not mix here, so these two use plain click events.
  vi.useFakeTimers();
  render(<HowIWork />);
  const chat = screen.getByRole("log", { name: "Sample conversation" });
  fireEvent.click(screen.getByRole("button", { name: "Play conversation" }));
  expect(within(chat).getByText(steps[0].ask)).toBeInTheDocument();
  expect(within(chat).queryByText(steps[0].answer)).toBeNull();
  await act(() => vi.advanceTimersByTimeAsync(1000));
  expect(within(chat).getByTestId("typing")).toBeInTheDocument();
  await act(() => vi.advanceTimersByTimeAsync(1200));
  expect(within(chat).getByText(steps[0].answer)).toBeInTheDocument();
  expect(within(chat).queryByTestId("typing")).toBeNull();
  await act(() => vi.advanceTimersByTimeAsync(20000));
  expect(within(chat).getByText(steps[3].answer)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Replay conversation" })).toBeInTheDocument();
});

test("picking a step while it plays stops the playback", async () => {
  // Fake timers and userEvent do not mix here, so these two use plain click events.
  vi.useFakeTimers();
  render(<HowIWork />);
  fireEvent.click(screen.getByRole("button", { name: "Play conversation" }));
  fireEvent.click(screen.getByRole("button", { name: steps[1].title }));
  await act(() => vi.advanceTimersByTimeAsync(20000));
  const chat = screen.getByRole("log", { name: "Sample conversation" });
  expect(within(chat).getByText(steps[1].answer)).toBeInTheDocument();
  expect(within(chat).queryByText(steps[2].ask)).toBeNull();
});
