import { ReelVideo } from "@/components/ReelVideo";
import type { Reel } from "@/content/types";

const phoneFrame =
  "absolute right-[3%] bottom-[6%] hidden w-[16%] overflow-hidden rounded-[1.1rem] border-[3px] border-ink bg-ink md:block";

/**
 * The demo reel. Wide screens: the PC video with a light copy of the phone version in its corner. Phones: the tall phone
 * version, full width. A hidden video never loads or plays (see ReelVideo). With no phone version, the PC one shows on both.
 * Without a reel it shows a placeholder in the same two frames, so the page keeps its shape.
 */
export function ReelFrames({ reel }: { reel?: Reel }) {
  if (!reel) {
    return (
      <div className="relative">
        <div
          role="img"
          aria-label="Demo reel, coming soon"
          className="flex aspect-video w-full items-center justify-center bg-surface px-4 text-center text-sm text-muted"
        >
          Demo reel coming soon
        </div>
        <div data-phone-placeholder aria-hidden="true" className={phoneFrame}>
          <div className="flex aspect-[9/16] w-full items-center justify-center bg-surface px-1 text-center text-[10px] leading-tight text-muted">
            Phone reel coming soon
          </div>
        </div>
      </div>
    );
  }

  if (!reel.phone) return <ReelVideo src={reel.src} poster={reel.poster} />;

  const { src, poster, small } = reel.phone;
  const tall = "aspect-[9/16] w-full";
  return (
    <>
      <div className="relative hidden md:block">
        <ReelVideo src={reel.src} poster={reel.poster} />
        <div className={phoneFrame}>
          <ReelVideo src={small} poster={poster} className={tall} />
        </div>
      </div>
      <div className="md:hidden">
        <ReelVideo src={src} poster={poster} className={tall} />
      </div>
    </>
  );
}
