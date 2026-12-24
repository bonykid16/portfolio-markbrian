import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { AskMe } from "@/components/AskMe";
import { FillLink } from "@/components/FillLink";
import { Hero } from "@/components/Hero";
import { HowIWork } from "@/components/HowIWork";
import { SiteHeader } from "@/components/SiteHeader";
import { SlideLabel } from "@/components/SlideLabel";
import { ContactForm } from "@/components/ContactForm";

describe("sliding label", () => {
  it("puts the words in the page once and keeps the rolling copy in CSS", () => {
    const { container } = render(<SlideLabel>Send message</SlideLabel>);
    const label = container.querySelector(".btn-label")!;
    expect(label).toHaveAttribute("data-label", "Send message");
    expect(label.textContent).toBe("Send message");
  });

  it("is on the main ink buttons: hero, header, contact form and the chat player", () => {
    render(
      <>
        <Hero />
        <SiteHeader />
        <ContactForm />
        <HowIWork />
      </>,
    );
    const names: [string, string][] = [
      ["link", "See my work"],
      ["link", "Contact"],
      ["button", "Send message"],
      ["button", "Play conversation"],
    ];
    for (const [role, name] of names) {
      const el = screen.getByRole(role as "link" | "button", { name });
      expect(el, name).toHaveClass("btn-slide");
      expect(el.querySelector(".btn-label"), name).not.toBeNull();
    }
  });
});

describe("ink fill", () => {
  it("is on the white hero button and fills from where the pointer enters and leaves", async () => {
    render(<Hero />);
    const link = screen.getByRole("link", { name: "Send a message" });
    expect(link).toHaveClass("btn-fill");
    await userEvent.pointer({ target: link, coords: { clientX: 30, clientY: 10 } });
    expect(link.style.getPropertyValue("--x")).toMatch(/^\d+(\.\d+)?px$/);
    expect(link.style.getPropertyValue("--y")).toMatch(/^\d+(\.\d+)?px$/);
  });

  it("FillLink is a plain link that passes its props through", () => {
    render(
      <FillLink href="https://example.com" target="_blank" rel="noreferrer" className="x">
        Open
      </FillLink>,
    );
    const link = screen.getByRole("link", { name: "Open" });
    expect(link).toHaveAttribute("href", "https://example.com");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveClass("btn-fill", "x");
  });
});

describe("pressed key", () => {
  it("is the chat Send button: a ledge under a face that sinks", () => {
    vi.useFakeTimers();
    render(<AskMe />);
    const send = screen.getByRole("button", { name: "Send" });
    expect(send).toHaveClass("btn-key");
    expect(send.querySelector(".btn-key-face")).toHaveTextContent("Send");
    vi.useRealTimers();
  });
});
