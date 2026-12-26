import { render, screen } from "@testing-library/react";
import { ReelFrames } from "@/components/ReelFrames";

const reel = { src: "/r.mp4", poster: "/r.jpg", phone: { src: "/p.mp4", poster: "/p.jpg" } };

test("with a reel, the PC video comes first and the phone sits in its corner, wide screens only", () => {
  const { container } = render(<ReelFrames reel={reel} />);
  const [pc, phone] = container.querySelectorAll("video");
  expect(pc.getAttribute("src")).toBe("/r.mp4");
  expect(phone.getAttribute("src")).toBe("/p.mp4");
  const frame = phone.parentElement!;
  expect(frame).toHaveClass("absolute", "hidden", "md:block");
  expect(frame.parentElement).toBe(pc.parentElement);
  expect(frame.parentElement).toHaveClass("relative");
  expect(screen.queryByText("Demo reel coming soon")).toBeNull();
});

test("a reel without a phone version has one video", () => {
  const { container } = render(<ReelFrames reel={{ src: "/r.mp4", poster: "/r.jpg" }} />);
  expect(container.querySelectorAll("video")).toHaveLength(1);
});

test("without a reel it shows a placeholder in the PC frame and in the phone frame, with no video", () => {
  const { container } = render(<ReelFrames />);
  expect(container.querySelector("video")).toBeNull();
  const placeholder = screen.getByRole("img", { name: /demo reel.*coming soon/i });
  expect(placeholder).toBeInTheDocument();
  expect(placeholder).toHaveTextContent("Demo reel coming soon");
  const phone = container.querySelector("[data-phone-placeholder]")!;
  expect(phone).toHaveClass("absolute", "hidden", "md:block");
  expect(phone.className).not.toMatch(/shadow|gradient/);
});

test("the PC placeholder keeps the 16:9 shape so the page does not jump when the reel arrives", () => {
  render(<ReelFrames />);
  expect(screen.getByRole("img", { name: /coming soon/i })).toHaveClass("aspect-video");
});
