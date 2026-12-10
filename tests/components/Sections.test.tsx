import { render, screen, within } from "@testing-library/react";
import { About } from "@/components/About";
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

test("about introduces Mark with facts and the tools he uses", () => {
  render(<About />);
  expect(screen.getByRole("heading", { level: 2, name: "Who you'll work with" })).toBeInTheDocument();
  expect(screen.getByText(/I'm Mark Bonilla/)).toBeInTheDocument();
  expect(screen.getByText("Within a day")).toBeInTheDocument();
  const tools = screen.getByRole("list", { name: "Tools I use" });
  expect(within(tools).getByText("Blender")).toBeInTheDocument();
  expect(within(tools).getAllByRole("listitem")).toHaveLength(14);
});

test("tools sit in one strip with a logo each, and a hidden copy for the loop", () => {
  const { container } = render(<About />);
  const tools = screen.getByRole("list", { name: "Tools I use" });
  const blender = within(tools).getByText("Blender").closest("li")!;
  const logo = blender.querySelector("img")!;
  expect(logo.getAttribute("src")).toBe("/tools/blender.svg");
  expect(logo.getAttribute("alt")).toBe("");
  expect(within(tools).getByText("Slack").closest("li")!.querySelector("img")!.getAttribute("src")).toBe(
    "/tools/slack.svg",
  );
  expect(tools.querySelectorAll("li img")).toHaveLength(14);
  expect(blender.style.getPropertyValue("--brand")).toBe("#E87D0D");
  const copy = container.querySelector('ul[aria-hidden="true"]')!;
  expect(copy).not.toBeNull();
  expect(copy.querySelectorAll("li")).toHaveLength(14);
  expect(tools.parentElement).toBe(copy.parentElement);
});
