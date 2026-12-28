"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** The dialog a video opens in, with controls and sound. Used by the video edits and by the case study wall. */
export function VideoPlayer({
  title,
  wide,
  onClose,
  children,
}: {
  title: string;
  /** 16:9 when true, 9:16 when not. */
  wide: boolean;
  /** The place to give focus back to whatever opened the player. */
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  // Open as a modal so focus stays inside and the page behind is inert. No close() on cleanup:
  // React's dev double-run would fire "close" and shut the player straight away.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }, []);

  // Close through the dialog itself so the browser lifts the modal first, then fires "close".
  function closeDialog() {
    const dialog = ref.current;
    if (dialog && typeof dialog.close === "function") dialog.close();
    else onClose();
  }

  return (
    // Escape, the Close button and the backdrop all end in the native "close" event, which is the
    // one place focus goes back to the card (the page is no longer inert by then).
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && closeDialog()}
      className="m-auto max-h-none max-w-none bg-transparent p-4 backdrop:bg-ink/90 md:p-8"
    >
      <div
        className={`relative overflow-hidden rounded-2xl bg-ink ${
          wide
            ? "aspect-video w-[min(960px,calc(100vw-2rem),calc((100dvh-4rem)*1.7778))]"
            : "aspect-[9/16] w-[min(400px,calc(100vw-2rem),calc((100dvh-4rem)*0.5625))]"
        }`}
      >
        {children}
        <button
          type="button"
          onClick={closeDialog}
          className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-ink/60 text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
            <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          <span className="sr-only">Close</span>
        </button>
      </div>
    </dialog>
  );
}
