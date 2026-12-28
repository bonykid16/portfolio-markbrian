import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ComponentType } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { vi } from "vitest";
import { CaseStudy } from "@/components/CaseStudy";
import MalolosPage from "@/app/work/discover-malolos/page";
import EarthbloomPage from "@/app/work/earthbloom/page";
import FaithPage from "@/app/work/faith-store/page";
import { CASE } from "@/content/case-discover-malolos";
import { EARTHBLOOM_CASE } from "@/content/case-earthbloom";
import { FAITH_CASE } from "@/content/case-faith-store";
import { PROJECTS } from "@/content/projects";
import type { CaseGroup, CaseImage, CaseStudyContent } from "@/content/types";
import { CHECK_STATUSES, PHASES, SECURITY_CHECKS, SEO_CHECKS } from "@/lib/caseTemplate";

// next/font only works inside a Next.js build.
vi.mock("next/font/google", () => {
  const font = () => ({ variable: "font-variable", className: "font-class" });
  return { Playfair_Display: font, Inter: font, Newsreader: font, Hanken_Grotesk: font, Lora: font, Lato: font };
});

const STUDIES: [string, ComponentType, CaseStudyContent][] = [
  ["discover-malolos", MalolosPage, CASE],
  ["earthbloom", EarthbloomPage, EARTHBLOOM_CASE],
  ["faith-store", FaithPage, FAITH_CASE],
];

const groupsOf = ({ phases: p }: CaseStudyContent): CaseGroup[] => [
  ...(p.requirements.groups ?? []),
  ...p.design.groups,
  ...p.build.groups,
  p.test.onPhones,
];
const wallPictures = ({ wall }: CaseStudyContent): CaseImage[] =>
  wall ? [...wall.pictures, ...("poster" in wall.wide ? [] : [wall.wide])] : [];
const imagesOf = (study: CaseStudyContent): CaseImage[] => [...groupsOf(study).flatMap((g) => g.images), ...wallPictures(study)];

describe.each(STUDIES)("%s", (id, Page, study) => {
  test("has one h1 and the same seven phases, in order, numbered", () => {
    const { container } = render(<Page />);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    const phases = [...container.querySelectorAll("section[data-phase]")];
    expect(phases.map((s) => s.id)).toEqual(["plan", "requirements", "design", "build", "test", "launch", "maintain"]);
    expect(phases.map((s) => s.querySelector("h2")!.textContent)).toEqual(PHASES.map((p, i) => `${i + 1}. ${p.name}`));
  });

  test("every phase is linked from the header, and lands below it", () => {
    const { container } = render(<Page />);
    const nav = screen.getByRole("navigation", { name: "Phases" });
    expect(nav.closest("header")).not.toBeNull();
    expect(within(nav).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(PHASES.map((p) => `#${p.id}`));
    for (const hash of [...PHASES.map((p) => p.id), "security", "seo"]) {
      expect(container.querySelector(`#${hash}`), hash).toHaveClass("scroll-mt-32");
    }
  });

  test("the same facts show in every phase", () => {
    const { container } = render(<Page />);
    const facts = (phase: string) => [...container.querySelectorAll(`#${phase} dt`)].map((dt) => dt.textContent);
    expect(facts("plan")).toEqual(["Problem", "Built for", "Left out on purpose"]);
    expect(facts("requirements")).toEqual(["Must do", "Rules", "Limits"]);
    expect(facts("build")).toEqual(["Pages", "Data", "The hard part"]);
    expect(facts("test")).toEqual(["Automated tests", "Accessibility", "Phones"]);
    expect(facts("launch")).toEqual(["Hosting", "Code", "Before launch"]);
    expect(facts("maintain")).toEqual(["Version control", "Backups", "Next"]);
  });

  test("the same six security and six SEO checks, each with its status written out and a note", () => {
    const { container } = render(<Page />);
    for (const [hash, names, checks] of [
      ["security", SECURITY_CHECKS, study.phases.test.security],
      ["seo", SEO_CHECKS, study.phases.launch.seo],
    ] as const) {
      const rows = [...container.querySelectorAll(`#${hash} [data-check]`)];
      expect(rows).toHaveLength(6);
      Object.entries(names).forEach(([key, name], i) => {
        const check = (checks as Record<string, { status: string; note: string }>)[key];
        expect(CHECK_STATUSES).toContain(check.status);
        expect(rows[i]).toHaveTextContent(name);
        expect(within(rows[i] as HTMLElement).getByText(check.status)).toBeInTheDocument();
        expect(rows[i]).toHaveTextContent(check.note);
      });
    }
  });

  test("the design phase shows each font and colour large, with its name", () => {
    const { container } = render(<Page />);
    const design = container.querySelector("#design") as HTMLElement;
    for (const font of study.spec.fonts!) expect(design).toHaveTextContent(`${font.role}: ${font.name}`);
    expect(within(design).getAllByText(study.phases.design.sample)).toHaveLength(study.spec.fonts!.length);
    expect(design.querySelectorAll("[data-swatch]")).toHaveLength(study.spec.colors!.length);
    for (const c of study.spec.colors!) expect(design).toHaveTextContent(`${c.name}${c.hex}`);
  });

  test("every screenshot has alt text and a file behind it", () => {
    render(<Page />);
    for (const img of screen.getAllByRole("img")) {
      // A picture has alt text; the reel placeholder is not a picture file, so it has an aria-label instead.
      expect(img.getAttribute("alt") ?? img.getAttribute("aria-label")).toBeTruthy();
    }
    expect(imagesOf(study).length).toBeGreaterThan(0);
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

test("Faith store says it is a test project that was not hosted", () => {
  render(<FaithPage />);
  expect(screen.getByText("Status").nextElementSibling).toHaveTextContent(/Test project.*not hosted/);
  expect(FAITH_CASE.summary).toMatch(/not hosted/);
});

test("a wide diagram can be scrolled inside its own frame, also with the keyboard", () => {
  const study: CaseStudyContent = {
    ...FAITH_CASE,
    phases: {
      ...FAITH_CASE.phases,
      requirements: {
        ...FAITH_CASE.phases.requirements,
        groups: [
          {
            title: "Architecture",
            text: "Too detailed to shrink.",
            images: [{ src: "/work/case/faith-store/erd.png", alt: "A wide diagram", width: 2392, height: 1696, wide: true }],
          },
        ],
      },
    },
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
    expect(reel).toHaveClass("md:sticky", "md:top-36");
  });

  test("every spec row has its words, and the objective comes first", () => {
    render(<Page />);
    const labels = [...document.querySelectorAll("[data-case-top] dt")].map((dt) => dt.textContent);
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
  expect(container.querySelectorAll("[data-case-top] video")).toHaveLength(1);
  expect(container.querySelector("[data-phone-placeholder]")).toBeNull();
});

/** Every sentence of the phases, with where it is. */
function textsOf(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (!value || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, v]) => textsOf(v, `${path}.${key}`));
}

describe.each(STUDIES)("%s: short and visual", (_id, _Page, study) => {
  test("no text is longer than one or two short sentences, and none is empty", () => {
    for (const [path, text] of textsOf(study.phases)) {
      expect(text.trim().length, path).toBeGreaterThan(0);
      expect(text.length, path).toBeLessThanOrEqual(170);
    }
  });

  test("every picture group has a short title and at least one picture", () => {
    for (const group of groupsOf(study)) {
      expect(group.title.length, group.title).toBeLessThanOrEqual(36);
      expect(group.images.length, group.title).toBeGreaterThan(0);
    }
  });

  test("no picture is shown twice", () => {
    // By what is in the file: the same picture can be saved under two names.
    const seen = new Map<string, string>();
    for (const { src } of imagesOf(study)) {
      const bytes = readFileSync(join(process.cwd(), "public", src)).toString("base64");
      expect(seen.get(bytes), src).toBeUndefined();
      seen.set(bytes, src);
    }
  });
});

describe("see it in action", () => {
  test("it sits after the facts and before the first phase, and is not a numbered phase", () => {
    const { container } = render(<MalolosPage />);
    const wall = screen.getByRole("region", { name: "See it in action" });
    expect(container.querySelector("[data-case-top]")!.compareDocumentPosition(wall)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(wall.compareDocumentPosition(container.querySelector("#plan")!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(wall).not.toHaveAttribute("data-phase");
    expect(wall.querySelectorAll("[data-pin]")).toHaveLength(5);
  });

  test("without a tall video visitors see no wall and no empty box", () => {
    expect(FAITH_CASE.wall!.tall).toBeUndefined();
    render(<FaithPage />);
    expect(screen.queryByText("See it in action")).toBeNull();
    expect(screen.queryByText("Your demo reel")).toBeNull();
  });

  test("while developing, the empty slot shows with the size of the video it needs", () => {
    vi.stubEnv("NODE_ENV", "development");
    try {
      render(<FaithPage />);
      expect(screen.getByText("Your demo reel")).toBeInTheDocument();
      expect(screen.getByText("Tall video, 9:16")).toBeInTheDocument();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  test("a study with no wall at all shows none, also while developing", () => {
    vi.stubEnv("NODE_ENV", "development");
    try {
      render(<CaseStudy study={{ ...FAITH_CASE, wall: undefined }} />);
      expect(screen.queryByText("See it in action")).toBeNull();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  test("the video is silent on the wall; pressing it opens the player with controls, and closing gives focus back", () => {
    render(<MalolosPage />);
    const tile = screen.getByRole("button", { name: `Play ${CASE.wall!.tall!.title}` });
    expect(tile.querySelector("video")!.muted).toBe(true);
    fireEvent.click(tile);
    const player = screen.getByRole("dialog", { name: CASE.wall!.tall!.title });
    const video = player.querySelector("video")!;
    expect(video).toHaveAttribute("controls");
    expect(video.getAttribute("src")).toBe(CASE.wall!.tall!.src);
    // Escape, the backdrop and the Close button all end in the dialog's own close event.
    fireEvent(player, new Event("close"));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(tile).toHaveFocus();
  });

  test("a second, wide video takes the place of the picture", () => {
    const wide = { src: CASE.reel!.src, poster: CASE.reel!.poster, title: "Wide demo" };
    render(<CaseStudy study={{ ...CASE, wall: { ...CASE.wall!, wide } }} />);
    expect(screen.getByRole("button", { name: "Play Wide demo" })).toBeInTheDocument();
    expect(document.querySelectorAll("[data-pin]")).toHaveLength(5);
  });

  test("the videos on the wall exist", () => {
    for (const [, , study] of STUDIES) {
      const clips = [study.wall?.tall, study.wall && "poster" in study.wall.wide ? study.wall.wide : undefined];
      for (const file of clips.flatMap((c) => (c ? [c.src, c.poster] : []))) {
        expect(existsSync(join(process.cwd(), "public", file)), file).toBe(true);
      }
    }
  });
});

describe("Lighthouse scores", () => {
  const scores = { performance: 91, accessibility: 100, bestPractices: 96, seo: 0, measured: "Measured for a test." };
  const withScores = (value?: typeof scores): CaseStudyContent => ({
    ...CASE,
    phases: { ...CASE.phases, launch: { ...CASE.phases.launch, scores: value } },
  });

  test("they show with how they were measured, a zero included", () => {
    render(<CaseStudy study={withScores(scores)} />);
    const list = screen.getByRole("list", { name: "Google Lighthouse scores" });
    expect(within(list).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "91Performance",
      "100Accessibility",
      "96Best practices",
      "0SEO",
    ]);
    expect(screen.getByText("Measured for a test.")).toBeInTheDocument();
  });

  test("they are left out until they are measured", () => {
    render(<CaseStudy study={withScores(undefined)} />);
    expect(screen.queryByRole("list", { name: "Google Lighthouse scores" })).toBeNull();
  });
});

test("the header takes two rows, so it lets go of the screen on a phone held sideways", () => {
  const { container } = render(<MalolosPage />);
  expect(container.querySelector("header")).toHaveClass("sticky", "short:static");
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
  const allText = JSON.stringify([CASE.phases, CASE.wall]) + CASE.summary + CASE.spec.objective;
  const files = (images: CaseImage[]) => images.map((i) => i.src.split("/").pop());

  test("nothing describes the old design", () => {
    expect(allText).not.toMatch(/parallax|then and now|then-and-now|layer|sky|cut out|photo that comes forward|slideshow|filmstrip/i);
    const project = PROJECTS.find((p) => p.id === "discover-malolos")!;
    expect(project.description).not.toMatch(/parallax|then-and-now|layered|sepia/i);
    expect(project.description).toMatch(/3D/);
  });

  test("the 3D walk and the landmarks are under Build, the first hero and the new one under Design", () => {
    expect(CASE.phases.build.groups.map((g) => files(g.images))).toEqual([
      ["home-bell-tower.jpg", "home-nave.jpg"],
      ["page-casa-real-3d.jpg", "page-cathedral-3d.jpg", "page-book-closed.jpg", "page-book-open.jpg"],
    ]);
    expect(CASE.phases.design.groups.map((g) => files(g.images))).toEqual([["02-first-hero.jpg", "home-hero.jpg"]]);
  });

  test("the phone pictures are the new home and the new 3D walk, not the old comparison", () => {
    expect(files(CASE.phases.test.onPhones.images)).toEqual(["phone-hero.jpg", "phone-home-bell-tower.jpg"]);
  });

  test("every alt text names what is in the picture", () => {
    for (const image of imagesOf(CASE)) expect(image.alt.length, image.src).toBeGreaterThan(25);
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
