import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ComponentType } from "react";
import { render, screen } from "@testing-library/react";
import MalolosPage from "@/app/work/discover-malolos/page";
import FaithPage from "@/app/work/faith-store/page";
import { CASE } from "@/content/case-discover-malolos";
import { FAITH_CASE } from "@/content/case-faith-store";
import { PROJECTS } from "@/content/projects";
import type { CaseChapter, CaseImage, CaseStudyContent } from "@/content/types";

const STUDIES: [string, ComponentType, CaseStudyContent][] = [
  ["discover-malolos", MalolosPage, CASE],
  ["faith-store", FaithPage, FAITH_CASE],
];

const imagesOf = (study: CaseStudyContent): CaseImage[] => [
  study.cover,
  ...study.chapters.flatMap((c: CaseChapter) => [...(c.images ?? []), ...(c.phones ?? [])]),
];

describe.each(STUDIES)("%s", (id, Page, study) => {
  test("has one h1 and a heading for every chapter", () => {
    const { container } = render(<Page />);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    for (const chapter of study.chapters) {
      expect(screen.getByRole("heading", { level: 2, name: chapter.title })).toBeInTheDocument();
    }
  });

  test("every chapter is in the step list and links to its section", () => {
    render(<Page />);
    const steps = screen.getByRole("navigation", { name: "Steps" });
    for (const chapter of study.chapters) {
      expect(steps.querySelector(`a[href="#${chapter.id}"]`)).not.toBeNull();
      expect(document.getElementById(chapter.id)).not.toBeNull();
    }
  });

  test("every screenshot has alt text and a file behind it", () => {
    render(<Page />);
    for (const img of screen.getAllByRole("img")) expect(img.getAttribute("alt")).toBeTruthy();
    for (const image of imagesOf(study)) {
      expect(existsSync(join(process.cwd(), "public", image.src)), image.src).toBe(true);
    }
  });

  test("its card in Selected work links to it, with pictures that exist", () => {
    const project = PROJECTS.find((p) => p.id === id)!;
    expect(project.caseStudy).toBe(`/work/${id}`);
    if (project.media.type !== "site") throw new Error("not a website");
    for (const src of [project.media.screenshot, project.media.desktopScreenshot!]) {
      expect(existsSync(join(process.cwd(), "public", src)), src).toBe(true);
    }
  });
});

test("the code button shows only when the code is public", () => {
  const { unmount } = render(<MalolosPage />);
  expect(screen.getByRole("link", { name: "View the code on GitHub" })).toHaveAttribute("href", CASE.code);
  unmount();
  render(<FaithPage />);
  expect(screen.queryByRole("link", { name: /GitHub/ })).toBeNull();
});

test("Faith store tells the whole path in order, with a date on every step", () => {
  const ids = FAITH_CASE.chapters.map((c) => c.id);
  const path = ["brief", "design", "database", "build", "payments", "admin", "safety", "checks", "result"];
  expect(ids.filter((id) => path.includes(id))).toEqual(path);
  for (const chapter of FAITH_CASE.chapters) expect(chapter.when, chapter.id).toBeTruthy();
});

test("Faith store says it is a test project that was not hosted", () => {
  render(<FaithPage />);
  expect(screen.getByText("Status").nextElementSibling).toHaveTextContent(/Test project.*not hosted/);
  expect(document.getElementById("result")).toHaveTextContent(/not hosted/);
});

test("a wide diagram can be scrolled inside its own frame, also with the keyboard", () => {
  render(<FaithPage />);
  const frame = screen.getByRole("region", { name: /diagram/i });
  expect(frame).toHaveAttribute("tabindex", "0");
  expect(frame).toHaveClass("overflow-x-auto");
  expect(frame.querySelector("img")).not.toBeNull();
});
