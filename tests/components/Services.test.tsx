import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Services } from "@/components/Services";

test("four services are tabs in track order, each with its track color", () => {
  render(<Services />);
  const tabs = screen.getAllByRole("tab");
  expect(tabs.map((t) => t.textContent)).toEqual([
    "Animated reels",
    "Video editing",
    "Social media design",
    "Websites",
  ]);
  ["bg-animation", "bg-video", "bg-social", "bg-web"].forEach((c, i) =>
    expect(tabs[i].querySelector(`.${c}`)).not.toBeNull(),
  );
});

test("the first service is open and its description shows in the panel", () => {
  render(<Services />);
  expect(screen.getByRole("tab", { name: "Animated reels" })).toHaveAttribute("aria-selected", "true");
  const panel = screen.getByRole("tabpanel");
  expect(panel).toHaveAccessibleName("Animated reels");
  expect(panel).toHaveTextContent(/15–30 second cartoon/);
});

test("clicking a service swaps the panel", async () => {
  render(<Services />);
  await userEvent.click(screen.getByRole("tab", { name: "Websites" }));
  expect(screen.getByRole("tab", { name: "Websites" })).toHaveAttribute("aria-selected", "true");
  expect(screen.getByRole("tab", { name: "Animated reels" })).toHaveAttribute("aria-selected", "false");
  expect(screen.getByRole("tabpanel")).toHaveTextContent(/fast site that works on phones/);
});

test("hovering a service previews it too", async () => {
  render(<Services />);
  await userEvent.hover(screen.getByRole("tab", { name: "Social media design" }));
  expect(screen.getByRole("tabpanel")).toHaveTextContent(/pubmats and ads/);
});

test("arrow keys move between services", async () => {
  render(<Services />);
  screen.getByRole("tab", { name: "Animated reels" }).focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(screen.getByRole("tab", { name: "Video editing" })).toHaveFocus();
  expect(screen.getByRole("tabpanel")).toHaveTextContent(/raw footage/);
  await userEvent.keyboard("{ArrowUp}{ArrowUp}");
  expect(screen.getByRole("tab", { name: "Websites" })).toHaveFocus();
});

test("the animated sketch is decoration only", () => {
  const { container } = render(<Services />);
  expect(container.querySelector("[data-sketch]")).toHaveAttribute("aria-hidden", "true");
});
