import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ComponentType } from "react";
import { render, screen } from "@testing-library/react";
import { CaseStudy } from "@/components/CaseStudy";
import MalolosPage from "@/app/work/discover-malolos/page";
import EarthbloomPage from "@/app/work/earthbloom/page";
import FaithPage from "@/app/work/faith-store/page";
import { CASE } from "@/content/case-discover-malolos";
import { EARTHBLOOM_CASE } from "@/content/case-earthbloom";
import { FAITH_CASE } from "@/content/case-faith-store";
import { PROJECTS } from "@/content/projects";
import type { CaseChapter, CaseImage, CaseStudyContent } from "@/content/types";

const STUDIES: [string, ComponentType, CaseStudyContent][] = [
  ["discover-malolos", MalolosPage, CASE],
  ["earthbloom", EarthbloomPage, EARTHBLOOM_CASE],
  ["faith-store", FaithPage, FAITH_CASE],
];

const imagesOf = (study: CaseStudyContent): CaseImage[] => [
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
    for (const img of screen.getAllByRole("img")) {
      // A picture has alt text; the reel placeholder is not a picture file, so it has an aria-label instead.
      expect(img.getAttribute("alt") ?? img.getAttribute("aria-label")).toBeTruthy();
    }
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

test("Faith store tells the path in order, without the history", () => {
  const ids = FAITH_CASE.chapters.map((c) => c.id);
  const path = ["design", "payments", "admin", "phones"];
  expect(ids.filter((id) => path.includes(id))).toEqual(path);
  expect(ids).not.toContain("brief");
});

test("Faith store says it is a test project that was not hosted", () => {
  render(<FaithPage />);
  expect(screen.getByText("Status").nextElementSibling).toHaveTextContent(/Test project.*not hosted/);
  expect(FAITH_CASE.summary).toMatch(/not hosted/);
});

test("a wide diagram can be scrolled inside its own frame, also with the keyboard", () => {
  const study: CaseStudyContent = {
    ...FAITH_CASE,
    chapters: [
      {
        id: "architecture",
        title: "Architecture",
        paragraphs: ["Too detailed to shrink."],
        images: [{ src: "/work/case/faith-store/erd.png", alt: "A wide diagram", width: 2392, height: 1696, wide: true }],
      },
    ],
  };
  render(<CaseStudy study={study} />);
  const frame = screen.getByRole("region", { name: /diagram/i });
  expect(frame).toHaveAttribute("tabindex", "0");
  expect(frame).toHaveClass("overflow-x-auto");
  expect(frame.querySelector("img")).not.toBeNull();
});

describe.each(STUDIES)("%s: the shared format", (_id, Page, study) => {
  test("the demo reel comes first, beside the spec sheet, in that order in the page", () => {
    const { container } = render(<Page />);
    const grid = container.querySelector("[data-case-top]")!;
    expect(grid).toHaveClass("md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]");
    const [reel, spec] = grid.children;
    expect(reel.querySelector("video, [role='img'][aria-label*='coming soon']")).not.toBeNull();
    expect(spec.querySelector("dl")).not.toBeNull();
    // The reel stays in view on wide screens while the spec sheet is read.
    expect(reel).toHaveClass("md:sticky");
  });

  test("every spec row has its words, and the objective comes first", () => {
    render(<Page />);
    const labels = [...document.querySelectorAll("dt")].map((dt) => dt.textContent);
    expect(labels.slice(0, 3)).toEqual(["Objective", "Role", "Status"]);
    expect(labels).not.toContain("Timeline");
    expect(labels).toContain("Stack");
    for (const text of [study.spec.objective, study.spec.role, study.spec.status]) {
      expect(document.body).toHaveTextContent(text);
    }
  });

  test("colours are real hex codes and fonts are named", () => {
    for (const color of study.spec.colors ?? []) expect(color.hex).toMatch(/^#[0-9a-f]{6}$/i);
    for (const font of study.spec.fonts ?? []) expect(font.name.length).toBeGreaterThan(0);
    expect(study.spec.stack.length).toBeGreaterThan(0);
  });

  test("it shows a video when it has a reel, and the placeholder when it does not", () => {
    const { container } = render(<Page />);
    if (study.reel) {
      expect(container.querySelector("video")!.getAttribute("src")).toBe(study.reel.src);
      expect(screen.queryByText("Demo reel coming soon")).toBeNull();
    } else {
      expect(container.querySelector("video")).toBeNull();
      expect(screen.getByText("Demo reel coming soon")).toBeInTheDocument();
    }
  });

  test("a reel's files exist", () => {
    for (const src of [study.reel?.src, study.reel?.poster, study.reel?.phone?.src, study.reel?.phone?.poster]) {
      if (src) expect(existsSync(join(process.cwd(), "public", src)), src).toBe(true);
    }
  });
});

test("Discover Malolos says it was made with Claude Opus 5.6, shows its real palette, and has the reel", () => {
  expect(CASE.spec.madeWith).toBe("Claude Opus 5.6");
  expect(CASE.spec.colors!.map((c) => c.hex)).toEqual(["#17363a", "#e8b84f", "#faf7f0", "#252a2b"]);
  expect(CASE.spec.fonts!.map((f) => f.name)).toEqual(["Playfair Display", "Inter"]);
  expect(CASE.reel!.phone).toBeDefined();
});

test("a study with no reel shows its placeholder at the PC and phone frames", () => {
  const { container } = render(<CaseStudy study={{ ...FAITH_CASE, reel: undefined }} />);
  expect(container.querySelector("[data-phone-placeholder]")).not.toBeNull();
  expect(screen.getByText("Demo reel coming soon")).toBeInTheDocument();
});

test("a reel with only the PC video shows no phone frame and no phone placeholder yet", () => {
  const { container } = render(<FaithPage />);
  expect(container.querySelector("video")!.getAttribute("src")).toBe("/work/web/faith-store-walkthrough.mp4");
  expect(container.querySelectorAll("video")).toHaveLength(1);
  expect(container.querySelector("[data-phone-placeholder]")).toBeNull();
});

describe.each(STUDIES)("%s: short and visual", (_id, _Page, study) => {
  // _Page is used below for the render.
  test("no chapter is more than one short sentence of text, and none lists bullet points or dates", () => {
    for (const chapter of study.chapters) {
      expect(chapter.paragraphs, chapter.id).toHaveLength(1);
      expect(chapter.paragraphs[0].length, chapter.id).toBeLessThanOrEqual(170);
      expect(chapter.points, chapter.id).toBeUndefined();
      expect(chapter.when, chapter.id).toBeUndefined();
    }
  });

  test("there are five chapters at most, and no loose cover picture: the reel is the front page", () => {
    expect(study.chapters.length).toBeLessThanOrEqual(5);
    expect("cover" in study).toBe(false);
    const { container } = render(<_Page />);
    const pictures = container.querySelectorAll("main img");
    expect(pictures.length).toBeGreaterThan(0);
    for (const picture of pictures) expect(picture.closest("section[id]"), picture.getAttribute("src")!).not.toBeNull();
  });

  test("every chapter shows at least one picture", () => {
    for (const chapter of study.chapters) {
      expect((chapter.images?.length ?? 0) + (chapter.phones?.length ?? 0), chapter.id).toBeGreaterThan(0);
    }
  });

  test("the page has no timeline and no summary longer than two sentences", () => {
    expect(study.summary.split(/(?<=[.!?])\s/).length).toBeLessThanOrEqual(2);
    expect(JSON.stringify(study.spec)).not.toMatch(/timeline/i);
  });
});

describe.each(STUDIES)("%s: nothing moves, and headings stay on one line", (_id, Page, study) => {
  test("no chapter text or picture rises on scroll", () => {
    const { container } = render(<Page />);
    expect(container.querySelectorAll(".rise, .rise-late, .rise-hidden")).toHaveLength(0);
  });

  test("chapter headings are modest in size, so a title fits on one line", () => {
    render(<Page />);
    for (const chapter of study.chapters) {
      const heading = screen.getByRole("heading", { level: 2, name: chapter.title });
      expect(heading.className, chapter.id).not.toMatch(/clamp/);
      expect(heading, chapter.id).toHaveClass("text-2xl", "md:text-3xl", "text-balance");
      expect(chapter.title.length, chapter.id).toBeLessThanOrEqual(36);
    }
  });
});

/** Width and height of a JPEG, read from its header. */
function jpegSize(path: string) {
  const buf = readFileSync(path);
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    const length = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + length;
  }
  return null;
}

test("every jpg in a case study is the size its content says, so nothing is stretched or cropped", () => {
  for (const [, , study] of STUDIES) {
    for (const image of imagesOf(study).filter((im) => im.src.endsWith(".jpg"))) {
      const size = jpegSize(join(process.cwd(), "public", image.src));
      expect(size, image.src).toEqual({ width: image.width, height: image.height });
    }
  }
});

describe("Discover Malolos describes the new design", () => {
  const ids = CASE.chapters.map((c) => c.id);
  const allText = JSON.stringify(CASE.chapters) + CASE.summary + CASE.spec.objective;

  test("the chapters are the rebuild, the sources, the 3D walk, the 3D landmarks and book, and phones", () => {
    expect(ids).toEqual(["first-build", "content", "walk", "landmarks", "phones"]);
  });

  test("nothing describes the old design", () => {
    expect(allText).not.toMatch(/parallax|then and now|then-and-now|layer|sky|cut out|photo that comes forward|slideshow|filmstrip/i);
    const project = PROJECTS.find((p) => p.id === "discover-malolos")!;
    expect(project.description).not.toMatch(/parallax|then-and-now|layered|sepia/i);
    expect(project.description).toMatch(/3D/);
  });

  test("the walk shows the 3D bell tower and the nave, and the landmarks show Casa Real, the cathedral and the book", () => {
    const srcs = (id: string) => (CASE.chapters.find((c) => c.id === id)!.images ?? []).map((i) => i.src.split("/").pop());
    expect(srcs("walk")).toEqual(["home-bell-tower.jpg", "home-nave.jpg"]);
    expect(srcs("landmarks")).toEqual(["page-casa-real-3d.jpg", "page-cathedral-3d.jpg", "page-book-closed.jpg", "page-book-open.jpg"]);
    expect(srcs("first-build")[1]).toBe("home-hero.jpg");
  });

  test("the phone pictures are the new home and the new 3D walk, not the old comparison", () => {
    const phones = (CASE.chapters.find((c) => c.id === "phones")!.phones ?? []).map((i) => i.src.split("/").pop());
    expect(phones).toEqual(["phone-hero.jpg", "phone-home-bell-tower.jpg"]);
  });

  test("every caption and alt text names what is in the picture", () => {
    for (const chapter of CASE.chapters) {
      for (const image of [...(chapter.images ?? []), ...(chapter.phones ?? [])]) {
        expect(image.alt.length, image.src).toBeGreaterThan(25);
      }
    }
  });
});

describe("EarthBloom", () => {
  test("says the charity is fictional and that the site is not hosted", () => {
    expect(EARTHBLOOM_CASE.summary).toMatch(/fictional/);
    expect(EARTHBLOOM_CASE.spec.status).toMatch(/not hosted/);
    expect(PROJECTS.find((p) => p.id === "earthbloom")!.description).toMatch(/fictional/);
  });

  test("made with and skills stay out until the owner confirms them", () => {
    expect(EARTHBLOOM_CASE.spec.madeWith).toBeUndefined();
    expect(EARTHBLOOM_CASE.spec.skills).toBeUndefined();
  });

  test("its card has the same reel as its page, and phone slides that exist and are described", () => {
    const { media } = PROJECTS.find((p) => p.id === "earthbloom")!;
    if (media.type !== "site") throw new Error("not a website");
    expect(media.reel).toMatchObject(EARTHBLOOM_CASE.reel!);
    expect(media.reel!.slides).toHaveLength(5);
    for (const slide of media.reel!.slides!) {
      expect(jpegSize(join(process.cwd(), "public", slide.src)), slide.src).toEqual({ width: 780, height: 1688 });
      expect(slide.alt.length, slide.src).toBeGreaterThan(25);
    }
  });
});
