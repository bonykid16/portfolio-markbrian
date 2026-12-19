import { render, screen } from "@testing-library/react";
import CaseStudy from "@/app/work/discover-malolos/page";
import { CASE } from "@/content/case-discover-malolos";
import { PROJECTS } from "@/content/projects";

test("the case study has one h1 and a heading for every chapter", () => {
  const { container } = render(<CaseStudy />);
  expect(container.querySelectorAll("h1")).toHaveLength(1);
  for (const chapter of CASE.chapters) {
    expect(screen.getByRole("heading", { level: 2, name: chapter.title })).toBeInTheDocument();
  }
});

test("every chapter is in the step list and links to its section", () => {
  render(<CaseStudy />);
  const steps = screen.getByRole("navigation", { name: "Steps" });
  for (const chapter of CASE.chapters) {
    expect(steps.querySelector(`a[href="#${chapter.id}"]`)).not.toBeNull();
    expect(document.getElementById(chapter.id)).not.toBeNull();
  }
});

test("every screenshot has alt text", () => {
  render(<CaseStudy />);
  for (const img of screen.getAllByRole("img")) expect(img.getAttribute("alt")).toBeTruthy();
});

test("the Discover Malolos card links to this case study", () => {
  const project = PROJECTS.find((p) => p.id === "discover-malolos");
  expect(project?.caseStudy).toBe("/work/discover-malolos");
});
