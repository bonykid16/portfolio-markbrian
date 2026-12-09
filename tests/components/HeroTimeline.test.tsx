import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HeroTimeline } from "@/components/HeroTimeline";

test("shows headline and a Message me link to the form", () => {
  render(<HeroTimeline />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "Websites, edits and animated reels for small businesses.",
  );
  expect(screen.getByRole("link", { name: "Message me" })).toHaveAttribute("href", "#contact");
});

test("clicking a clip shows it in the monitor and pauses", async () => {
  render(<HeroTimeline />);
  await userEvent.click(screen.getByRole("button", { name: /Sample website/ }));
  expect(within(screen.getByTestId("monitor")).getByText("Sample website")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
});

test("renders with no projects", () => {
  render(<HeroTimeline projects={[]} />);
  expect(screen.getByText("Work coming soon")).toBeInTheDocument();
});
