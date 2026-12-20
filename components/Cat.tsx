import type { ReactNode } from "react";

export type Pose = "sleep" | "peek" | "lie" | "sit" | "stretch" | "wave";

/** Size of the drawing on the page: one drawing unit is this many pixels. */
const SIZE = 0.55;

const INK = "#111111";
const SHADE = "#2e2e2e";
const INNER = "#4a4a4a";
const EYE = "#f5b32f";
const PINK = "#f2a7b5";

const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Two pointed ears on a head `w` wide whose centre is 0,0. */
function Ears({ w, top }: { w: number; top: number }) {
  const inner = top + 8;
  return (
    <>
      <path
        d={`M${-w} -6 L${-w - 5} ${top} L-5 ${-w * 0.75} Z M${w} -6 L${w + 5} ${top} L5 ${-w * 0.75} Z`}
        fill={INK}
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d={`M${-w + 3} -12 L${-w} ${inner} L-11 ${-w * 0.72} Z M${w - 3} -12 L${w} ${inner} L11 ${-w * 0.72} Z`} fill={INNER} />
    </>
  );
}

/** Big amber eyes. They blink together, and the pupils can wander. */
function Eyes({ x, y, r, look = false }: { x: number; y: number; r: number; look?: boolean }) {
  return (
    <g className="cat-blink">
      <circle cx={-x} cy={y} r={r} fill={EYE} />
      <circle cx={x} cy={y} r={r} fill={EYE} />
      <g className={look ? "cat-look" : undefined}>
        <circle cx={-x + 1} cy={y + 1} r={r * 0.55} fill="#0a0a0a" />
        <circle cx={x - 1} cy={y + 1} r={r * 0.55} fill="#0a0a0a" />
        <circle cx={-x + 4} cy={y - 3} r={r * 0.22} fill="#ffffff" />
        <circle cx={x + 2} cy={y - 3} r={r * 0.22} fill="#ffffff" />
      </g>
    </g>
  );
}

function Whiskers({ x, y }: { x: number; y: number }) {
  return (
    <path
      d={`M${-x} ${y} l-24 -4 M${-x} ${y + 4} l-23 3 M${x} ${y} l24 -4 M${x} ${y + 4} l23 3`}
      {...line}
      stroke="#8a8a8a"
      strokeWidth="1"
    />
  );
}

/** A tail, with a pale edge so it still reads where it crosses something dark. */
function Tail({ d, width = 8 }: { d: string; width?: number }) {
  return (
    <g className="cat-tail">
      <path d={d} {...line} stroke="#ffffff" strokeOpacity="0.6" strokeWidth={width + 2} />
      <path d={d} {...line} stroke={INK} strokeWidth={width} />
    </g>
  );
}

/**
 * Each pose is drawn with y = 0 as the edge the cat rests on: up is negative, and whatever hangs
 * over the edge is positive. `box` is [left, top, right, bottom] around all of it.
 */
const POSES: Record<Pose, { box: [number, number, number, number]; art: ReactNode }> = {
  // Curled up with its chin on the edge.
  sleep: {
    box: [-70, -90, 72, 24],
    art: (
      <>
        <Tail d="M24 -8 C46 -10 54 0 50 9 C46 19 60 22 64 11" />
        <path className="cat-breath" d="M-40 0 C-45 -28 -12 -37 10 -35 C35 -33 46 -16 40 0 Z" fill={INK} />
        <g transform="translate(-18 -21)">
          <path d="M-22 -5 L-27 -32 L-4 -17 Z M22 -5 L27 -32 L4 -17 Z" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M-19 -11 L-22 -25 L-10 -17 Z M19 -11 L22 -25 L10 -17 Z" fill={INNER} />
          <ellipse rx="25" ry="20" fill={INK} />
          <path d="M-17 -1 q7 7 14 0 M3 -1 q7 7 14 0" {...line} stroke="#f4efe0" strokeWidth="2.4" />
          <ellipse cy="9" rx="3" ry="2" fill={PINK} />
          <Whiskers x={15} y={9} />
        </g>
        <circle cx="-30" cy="-3" r="6.5" fill={SHADE} />
        <circle cx="-7" cy="-3" r="6.5" fill={SHADE} />
        <g fill="#525252" fontWeight="500">
          <text className="cat-z" x="16" y="-42" fontSize="14">z</text>
          <text className="cat-z" x="26" y="-52" fontSize="18">z</text>
          <text className="cat-z" x="37" y="-62" fontSize="23">Z</text>
        </g>
      </>
    ),
  },

  // Hiding behind the card: head and paws only.
  peek: {
    box: [-58, -66, 58, 10],
    art: (
      <>
        {/* A frame of its own, so nothing of the head shows below the edge. */}
        <svg x="-58" y="-66" width="116" height="66" viewBox="-58 -66 116 66">
          <g transform="translate(0 -12)">
            <Ears w={30} top={-46} />
            <ellipse rx="36" ry="29" fill={INK} />
            <Eyes x={14} y={-5} r={12} look />
            <Whiskers x={22} y={9} />
          </g>
        </svg>
        <circle cx="-25" cy="1" r="7.5" fill={INK} />
        <circle cx="25" cy="1" r="7.5" fill={INK} />
      </>
    ),
  },

  // Lying along the edge, one paw and its tail hanging over.
  lie: {
    box: [-84, -60, 72, 56],
    art: (
      <>
        <Tail d="M38 -8 C54 -4 46 18 48 32 C50 46 62 46 62 36" />
        <path className="cat-breath" d="M-40 0 C-44 -24 -18 -30 10 -28 C36 -26 48 -14 44 0 Z" fill={INK} />
        <path d="M-26 -8 C-30 4 -30 14 -28 20 C-30 28 -18 30 -16 22 C-18 14 -16 4 -12 -4 Z" fill={INK} stroke="#ffffff" strokeOpacity="0.6" />
        <g transform="translate(-34 -24)">
          <Ears w={22} top={-33} />
          <ellipse rx="26" ry="21" fill={INK} />
          <Eyes x={11} y={-1} r={9.5} />
          {/* Heavy lids. */}
          <path d="M-22 -12 h44 v6 h-44 Z" fill={INK} />
          <ellipse cy="10" rx="3" ry="2" fill={PINK} />
          <Whiskers x={16} y={10} />
        </g>
      </>
    ),
  },

  // Sitting up and watching, tail over the side.
  sit: {
    box: [-60, -100, 60, 46],
    art: (
      <>
        <Tail d="M14 -6 C34 -4 28 16 32 28 C36 40 48 36 45 28" />
        <path d="M-19 0 C-27 -20 -12 -42 0 -42 C12 -42 27 -20 19 0 Z" fill={INK} />
        <ellipse cy="-15" rx="8" ry="11" fill={SHADE} />
        <circle cx="-11" cy="-3" r="7" fill={INK} />
        <circle cx="11" cy="-3" r="7" fill={INK} />
        <g transform="translate(0 -56)">
          <Ears w={26} top={-40} />
          <ellipse rx="30" ry="25" fill={INK} />
          <Eyes x={13} y={-2} r={11.5} look />
          <ellipse cy="12" rx="3" ry="2" fill={PINK} />
          <Whiskers x={19} y={12} />
        </g>
      </>
    ),
  },

  // Chest down, rump up, tail high: just woken.
  stretch: {
    box: [-84, -78, 62, 6],
    art: (
      <>
        <Tail d="M38 -34 C54 -42 54 -62 42 -66 C32 -68 30 -56 39 -56" />
        <path d="M-30 -6 C-28 -22 -8 -20 4 -28 C16 -42 38 -46 43 -30 C47 -18 40 -8 40 0 L28 0 C30 -10 22 -14 14 -12 C0 -6 -12 0 -30 -6 Z" fill={INK} />
        <path d="M-16 -15 C-30 -9 -42 -8 -52 -8 C-62 -7 -60 2 -50 1 C-38 0 -24 0 -12 -4 Z" fill={INK} />
        <g transform="translate(-24 -28)">
          <Ears w={22} top={-33} />
          <ellipse rx="26" ry="21" fill={INK} />
          <path d="M-18 1 q7 -9 14 0 M4 1 q7 -9 14 0" {...line} stroke="#f4efe0" strokeWidth="2.4" />
          <ellipse cy="9" rx="3" ry="2" fill={PINK} />
          <Whiskers x={16} y={10} />
        </g>
      </>
    ),
  },

  // Sitting up facing us, one paw raised to say hello.
  wave: {
    box: [-60, -100, 64, 46],
    art: (
      <>
        <Tail d="M14 -6 C34 -4 28 16 32 28 C36 40 48 36 45 28" />
        <path d="M-19 0 C-27 -20 -12 -42 0 -42 C12 -42 27 -20 19 0 Z" fill={INK} />
        <ellipse cy="-15" rx="8" ry="11" fill={SHADE} />
        <circle cx="-11" cy="-3" r="7" fill={INK} />
        <g transform="translate(0 -56)">
          <Ears w={26} top={-40} />
          <ellipse rx="30" ry="25" fill={INK} />
          <Eyes x={13} y={-2} r={11.5} />
          <ellipse cy="12" rx="3" ry="2" fill={PINK} />
          <Whiskers x={19} y={12} />
        </g>
        {/* The arm turns about the shoulder, which is where this group's 0,0 is. */}
        <g transform="translate(13 -22)">
          <g className="cat-wave">
            <path d="M0 0 Q22 0 28 -20" {...line} stroke="#ffffff" strokeOpacity="0.6" strokeWidth="13" />
            <path d="M0 0 Q22 0 28 -20" {...line} stroke={INK} strokeWidth="11" />
            <circle cx="29" cy="-24" r="9.5" fill={INK} stroke="#ffffff" strokeOpacity="0.6" />
            <ellipse cx="29" cy="-22" rx="3.6" ry="3" fill={PINK} />
            <path d="M23.5 -27 h0.1 M29 -29.5 h0.1 M34.5 -27 h0.1" {...line} stroke={PINK} strokeWidth="3.2" />
          </g>
        </g>
      </>
    ),
  },
};

/**
 * A small black cat resting on top of whatever it is placed beside. Put it in a `relative` box
 * around the card, not inside a card that clips, and say how far along with a `left-[..%]` class.
 * Decoration only.
 */
export function Cat({ pose, className = "" }: { pose: Pose; className?: string }) {
  const { box, art } = POSES[pose];
  const [left, top, right, bottom] = box;
  const width = right - left;
  const height = bottom - top;

  return (
    <span aria-hidden="true" data-pose={pose} className={`cat pointer-events-none absolute top-px z-10 size-0 ${className}`}>
      <svg
        viewBox={`${left} ${top} ${width} ${height}`}
        width={width * SIZE}
        height={height * SIZE}
        overflow="visible"
        className="absolute max-w-none"
        style={{ left: left * SIZE, top: top * SIZE }}
      >
        {art}
      </svg>
    </span>
  );
}
