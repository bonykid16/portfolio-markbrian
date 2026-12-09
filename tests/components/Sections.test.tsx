import { render, screen, within } from "@testing-library/react";
import { HowIWork } from "@/components/HowIWork";
import { Services } from "@/components/Services";

test("services list four items in track order with color swatches", () => {
  const { container } = render(<Services />);
  expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
    "Animated reels",
    "Video editing",
    "Social media design",
    "Websites",
  ]);
  ["bg-animation", "bg-video", "bg-social", "bg-web"].forEach((c) =>
    expect(container.querySelector(`.${c}`)).not.toBeNull(),
  );
});

test("how I work is an ordered list of four steps", () => {
  render(<HowIWork />);
  const list = screen.getByRole("list");
  expect(list.tagName).toBe("OL");
  expect(within(list).getAllByRole("listitem")).toHaveLength(4);
});
