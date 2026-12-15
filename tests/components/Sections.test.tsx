import { render, screen, within } from "@testing-library/react";
import { About } from "@/components/About";
import { Tools } from "@/components/Tools";

test("about introduces Mark and lets visitors ask him questions", () => {
  render(<About />);
  expect(screen.getByRole("heading", { level: 2, name: "Who you'll work with" })).toBeInTheDocument();
  expect(screen.getByText(/I'm Mark Bonilla/)).toBeInTheDocument();
  expect(screen.getByRole("log", { name: "Ask me" })).toBeInTheDocument();
  expect(screen.queryByRole("list", { name: "Tools I use" })).toBeNull();
});

test("tools are their own section with a big heading", () => {
  const { container } = render(<Tools />);
  expect(screen.getByRole("heading", { level: 2, name: "Tools I use" })).toBeInTheDocument();
  expect(container.querySelector("section#tools")).not.toBeNull();
  const tools = screen.getByRole("list", { name: "Tools I use" });
  expect(within(tools).getByText("Blender")).toBeInTheDocument();
  expect(within(tools).getAllByRole("listitem")).toHaveLength(14);
});

test("tools sit in one strip with a logo each, and a hidden copy for the loop", () => {
  const { container } = render(<Tools />);
  const tools = screen.getByRole("list", { name: "Tools I use" });
  const blender = within(tools).getByText("Blender").closest("li")!;
  const logo = blender.querySelector("img")!;
  expect(logo.getAttribute("src")).toBe("/tools/blender.svg");
  expect(logo.getAttribute("alt")).toBe("");
  expect(within(tools).getByText("Slack").closest("li")!.querySelector("img")!.getAttribute("src")).toBe(
    "/tools/slack.svg",
  );
  expect(tools.querySelectorAll("li img")).toHaveLength(14);
  const copy = container.querySelector('ul[aria-hidden="true"]')!;
  expect(copy).not.toBeNull();
  expect(copy.querySelectorAll("li")).toHaveLength(14);
  expect(tools.parentElement).toBe(copy.parentElement);
});
