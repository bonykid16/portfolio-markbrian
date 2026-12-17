import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Services } from "@/components/Services";

test("four services are tabs in track order", () => {
  render(<Services />);
  const tabs = screen.getAllByRole("tab");
  expect(tabs.map((t) => t.textContent)).toEqual([
    "Animated reels",
    "Video editing",
    "Social media design",
    "Websites",
  ]);
});

test("tabs are centered above one panel", () => {
  render(<Services />);
  const tablist = screen.getByRole("tablist");
  expect(tablist.className).toContain("justify-center");
  expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
});

test("the selected tab shows an accent underline", () => {
  render(<Services />);
  const [first, second] = screen.getAllByRole("tab");
  expect(first.className).toContain("border-accent");
  expect(first.className).toContain("border-b-2");
  expect(first.className).toContain("aria-selected:text-ink");
  expect(second.className).toContain("border-transparent");
  expect(first).toHaveAttribute("aria-selected", "true");
  expect(second).toHaveAttribute("aria-selected", "false");
});

test("no element uses a track colour class", () => {
  const { container } = render(<Services />);
  for (const c of ["bg-animation", "bg-video", "bg-social", "bg-web", "bg-panel", "bg-bench"]) {
    expect(container.innerHTML).not.toContain(c);
  }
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
  await userEvent.keyboard("{ArrowRight}");
  expect(screen.getByRole("tab", { name: "Animated reels" })).toHaveFocus();
  await userEvent.keyboard("{ArrowLeft}");
  expect(screen.getByRole("tab", { name: "Websites" })).toHaveFocus();
});

test("the animated sketch is decoration only", () => {
  const { container } = render(<Services />);
  expect(container.querySelector("[data-sketch]")).toHaveAttribute("aria-hidden", "true");
});
