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

test("the chat has a header with my name and that I am active", () => {
  render(<HowIWork />);
  const header = screen.getByRole("group", { name: "Chat with Mark Bonilla" });
  expect(within(header).getByText("Mark Bonilla")).toBeInTheDocument();
  expect(within(header).getByText("Active now")).toBeInTheDocument();
  const dot = header.querySelector('[data-testid="status-dot"]')!;
  expect(dot).toHaveClass("bg-online");
  expect(dot).toHaveAttribute("aria-hidden", "true");
  expect(dot).not.toHaveClass("bg-ink");
});

test("messages carry their time, and a day divider opens each step", () => {
  render(<HowIWork />);
  const chat = screen.getByRole("log", { name: "Sample conversation" });
  expect(within(chat).getByText("Day 1")).toBeInTheDocument();
  expect(within(chat).getByText(/9:12 AM/)).toBeInTheDocument();
  expect(within(chat).getByText(/9:14 AM/)).toBeInTheDocument();
  expect(within(chat).queryByText("Day 4")).toBeNull();
});

test("the client's message shows Seen once I have answered it", async () => {
  vi.useFakeTimers();
  render(<HowIWork />);
  const chat = screen.getByRole("log", { name: "Sample conversation" });
  expect(within(chat).getAllByText(/Seen/)).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: steps[2].title }));
  expect(within(chat).getAllByText(/Seen/)).toHaveLength(3);
  fireEvent.click(screen.getByRole("button", { name: "Play conversation" }));
  expect(within(chat).queryByText(/Seen/)).toBeNull();
  await act(() => vi.advanceTimersByTimeAsync(2100));
  expect(within(chat).getAllByText(/Seen/)).toHaveLength(1);
});

test("files and videos arrive with the messages that carry them", () => {
  render(<HowIWork />);
  const chat = screen.getByRole("log", { name: "Sample conversation" });
  expect(within(chat).getByText("bakery-logo.png")).toBeInTheDocument();
  expect(within(chat).getByText("footage.zip")).toBeInTheDocument();
  expect(within(chat).queryByText("promo-draft-1.mp4")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: steps[3].title }));
  expect(within(chat).getByText("promo-draft-1.mp4")).toBeInTheDocument();
  expect(within(chat).getByText("promo-draft-2.mp4")).toBeInTheDocument();
  expect(within(chat).getByText("promo-9x16.mp4")).toBeInTheDocument();
  expect(within(chat).getByText("promo-16x9.mp4")).toBeInTheDocument();
});

test("the client's heart appears only on the message they liked", () => {
  render(<HowIWork />);
  const chat = screen.getByRole("log", { name: "Sample conversation" });
  expect(within(chat).queryByRole("img", { name: "Liked" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: steps[2].title }));
  expect(within(chat).getAllByRole("img", { name: "Liked" })).toHaveLength(1);
});

test("steps sit in one centered row above the chat", () => {
  render(<HowIWork />);
  const list = screen.getByRole("list");
  expect(list).toHaveClass("justify-center");
  const chat = screen.getByRole("group", { name: "Chat with Mark Bonilla" });
  expect(list.compareDocumentPosition(chat) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

test("my bubbles are ink and the client's are bordered white", () => {
  render(<HowIWork />);
  const mine = screen.getByText(steps[0].answer);
  const theirs = screen.getByText(steps[0].ask);
  expect(mine).toHaveClass("bg-ink", "text-paper");
  expect(theirs).toHaveClass("border-line", "bg-white");
});

test("the chat uses no track colours and no gradient", () => {
  const { container } = render(<HowIWork />);
  expect(container.innerHTML).not.toMatch(/conic-gradient|--color-(animation|social|video|web|playhead)|playhead|text-social|bg-panel|emerald/);
});
