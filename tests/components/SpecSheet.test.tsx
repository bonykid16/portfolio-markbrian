import { render, screen, within } from "@testing-library/react";
import { SpecSheet } from "@/components/SpecSheet";
import type { CaseSpec } from "@/content/types";

const spec: CaseSpec = {
  objective: "A city guide with real photos.",
  role: "Design and front end",
  status: "Front end done",
  stack: ["Next.js 16", "React 19"],
  fonts: [
    { role: "Headings", name: "Playfair Display" },
    { role: "Text", name: "Inter" },
  ],
  colors: [
    { name: "Teal", hex: "#17363a" },
    { name: "Gold", hex: "#e8b84f" },
  ],
  madeWith: "Claude Opus 5.6",
  skills: ["Design review", "Frontend design"],
};

const row = (label: string) => screen.getByText(label, { selector: "dt" }).nextElementSibling as HTMLElement;

test("it shows the fixed rows, each label with its value", () => {
  render(<SpecSheet spec={spec} />);
  expect(row("Objective")).toHaveTextContent("A city guide with real photos.");
  expect(row("Role")).toHaveTextContent("Design and front end");
  expect(row("Status")).toHaveTextContent("Front end done");
  expect(row("Stack")).toHaveTextContent("Next.js 16");
  expect(row("Stack")).toHaveTextContent("React 19");
  expect(row("Made with")).toHaveTextContent("Claude Opus 5.6");
  expect(row("Skills")).toHaveTextContent("Design review");
});

test("fonts show their job and name as text", () => {
  render(<SpecSheet spec={spec} />);
  expect(row("Fonts")).toHaveTextContent("Headings: Playfair Display");
  expect(row("Fonts")).toHaveTextContent("Text: Inter");
});

test("each colour is a swatch with its name and hex written out, so colour alone is never the message", () => {
  render(<SpecSheet spec={spec} />);
  const colours = row("Colours");
  expect(colours.querySelectorAll("[data-swatch]")).toHaveLength(2);
  expect(colours).toHaveTextContent("Teal #17363a");
  expect(colours).toHaveTextContent("Gold #e8b84f");
  expect(colours.querySelector<HTMLElement>("[data-swatch]")!.style.backgroundColor).toBe("rgb(23, 54, 58)");
  expect(colours.querySelector("[data-swatch]")).toHaveAttribute("aria-hidden", "true");
});

test("the sheet is compact: short rows sit two to a line, long ones span the line, colours wrap in one row", () => {
  const { container } = render(<SpecSheet spec={spec} />);
  expect(container.querySelector("dl")).toHaveClass("grid", "grid-cols-2");
  const wide = (label: string) => screen.getByText(label, { selector: "dt" }).parentElement!;
  for (const label of ["Objective", "Colours", "Stack"]) expect(wide(label)).toHaveClass("col-span-2");
  for (const label of ["Role", "Status", "Fonts"]) expect(wide(label)).not.toHaveClass("col-span-2");
  expect(row("Colours").querySelector("ul")).toHaveClass("flex-wrap");
});

test("rows without data are left out, not shown empty", () => {
  const { container } = render(
    <SpecSheet spec={{ objective: "o", role: "r", status: "s", stack: ["x"] }} />,
  );
  for (const label of ["Fonts", "Colours", "Made with", "Skills"]) {
    expect(within(container).queryByText(label, { selector: "dt" })).toBeNull();
  }
  expect(container.querySelectorAll("dt")).toHaveLength(4);
  expect(within(container).queryByText("Timeline", { selector: "dt" })).toBeNull();
});

test("the code link shows only when there is public code", () => {
  const { unmount } = render(<SpecSheet spec={spec} code="https://github.com/x/y" />);
  expect(screen.getByRole("link", { name: "View the code on GitHub" })).toHaveAttribute("href", "https://github.com/x/y");
  unmount();
  render(<SpecSheet spec={spec} />);
  expect(screen.queryByRole("link", { name: /GitHub/ })).toBeNull();
});

test("the swatch is the only thing with an inline colour", () => {
  const { container } = render(<SpecSheet spec={spec} />);
  const styled = [...container.querySelectorAll("[style]")];
  expect(styled).toHaveLength(2);
  styled.forEach((el) => expect(el).toHaveAttribute("data-swatch"));
});
