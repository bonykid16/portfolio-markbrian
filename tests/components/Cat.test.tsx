import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";
import { Cat, type Pose } from "@/components/Cat";

const POSES: Pose[] = ["sleep", "peek", "lie", "sit", "stretch", "back"];

describe("Cat", () => {
  it("is decoration that never gets in the way", () => {
    const { container } = render(<Cat pose="sit" className="left-[50%]" />);
    const perch = container.firstElementChild!;
    expect(perch).toHaveAttribute("aria-hidden", "true");
    expect(perch).toHaveClass("cat", "pointer-events-none", "absolute", "top-px", "left-[50%]");
  });

  it.each(POSES)("draws the %s pose", (pose) => {
    const { container } = render(<Cat pose={pose} />);
    expect(container.querySelector(`[data-pose="${pose}"] svg path`)).not.toBeNull();
  });
});

describe("the cats on the home page", () => {
  const cat = (root: ParentNode, pose: Pose) => root.querySelector(`[data-pose="${pose}"]`);

  it("has one of each pose, no two alike", () => {
    const { container } = render(<Home />);
    const poses = Array.from(container.querySelectorAll(".cat"), (el) => el.getAttribute("data-pose"));
    expect([...poses].sort()).toEqual([...POSES].sort());
  });

  it("sleeps on Send a message, with room above when the buttons wrap or the screen is short", () => {
    const { container } = render(<Home />);
    const link = screen.getByRole("link", { name: "Send a message" });
    expect(cat(container, "sleep")!.parentElement).toBe(link.parentElement);
    expect(link.parentElement).toHaveClass("relative");
    expect(link.parentElement!.parentElement).toHaveClass("gap-y-8", "short:mt-8");
  });

  it("puts just one under Selected work, outside the card so nothing clips it", () => {
    render(<Home />);
    const cards = within(screen.getByRole("list", { name: "Websites" })).getAllByRole("listitem");
    expect(document.querySelectorAll("#selected-work .cat")).toHaveLength(1);
    expect(cat(cards[0], "peek")!.closest("article")).toBeNull();
    expect(cards[0]).toHaveClass("relative");
  });

  it("puts one on each of the other cards", () => {
    const { container } = render(<Home />);
    const lie = cat(container, "lie")!;
    // The services panel clips what is inside it, so its cat sits beside it.
    expect(lie.closest('[role="tabpanel"]')).toBeNull();
    expect(lie.parentElement!.querySelector('[role="tabpanel"]')).not.toBeNull();
    expect(cat(container, "sit")!.closest("#process")).not.toBeNull();
    expect(cat(container, "stretch")!.closest("#about")).not.toBeNull();
    expect(cat(container, "back")!.parentElement!.querySelector("form")).not.toBeNull();
    for (const pose of ["lie", "sit", "stretch", "back"] as const) {
      expect(cat(container, pose)!.parentElement, pose).toHaveClass("relative");
    }
  });
});
