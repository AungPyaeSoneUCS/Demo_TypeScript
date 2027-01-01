"use client";

import {
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type {
  CSSProperties,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
} from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";
import {
  CheckCheck,
  Download,
  FileCode2,
  Heart,
  Mail,
  MessageCircle,
  RotateCcw,
  Sparkles,
} from "lucide-react";

export type FloresMoradasDemoProps = {
  onStatusChange?: (status: string) => void;
  compact?: boolean;
  autoPlay?: boolean;
};

type Stage = "inbox" | "loading" | "bouquet" | "blossom" | "letter";

const EASE_GROW = [0.22, 1, 0.36, 1] as const;
const EASE_BAR = [0.35, 0.1, 0.25, 1] as const;
const EASE_CARD = [0.22, 1, 0.36, 1] as const;
const EASE_CARD_EXIT = [0.4, 0, 1, 1] as const;

const BAR_DELAY_S = 0.3;
const BAR_DURATION_S = 2.3;
const LOADER_TO_BOUQUET_MS = 3050;
const BOUQUET_HOLD_MS = 4200;
const BLOSSOM_HOLD_MS = 950;
const LETTER_HOLD_MS = 4050;
const LOOP_SETTLED_MS = 1500;
const INBOX_CLICK_MS = 600;
const INBOX_LAUNCH_MS = 1050;

const STATUS_BY_STAGE: Record<Stage, string> = {
  inbox: "INBOX",
  loading: "LOADING",
  bouquet: "BOUQUET",
  blossom: "BLOSSOM",
  letter: "FOR YOU",
};

const COPY = {
  loadingLine1: "Loading your bouquet of",
  loadingLine2: "Purple Flowers...",
  headingLine1: "Happy Day of",
  headingLine2: "Purple Flowers",
  letterTo: "For You",
  letterLine1: "The more time I spend",
  letterLine2: "with you, the more I love you.",
  letterSignoff: "I Love You",
  chatDate: "Today",
  chatName: "My Love",
  chatStatus: "online",
  attachmentName: "For You ❤️.html",
  attachmentMeta: "HTML · 217 B",
  inboxTime: "5:15 PM",
} as const;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* Seamless flat-top hexagonal lattice on Demo_TypeScript lavender-white #F5F4FD */
const HEX_PATTERN_BG: CSSProperties = (() => {
  const r = 16;
  const half = 8;
  const q = 13.8564;
  const h = 27.7128;
  const w = 48;
  const polyPoints = (cx: number, cy: number) =>
    [
      [cx + r, cy],
      [cx + half, cy + q],
      [cx - half, cy + q],
      [cx - r, cy],
      [cx - half, cy - q],
      [cx + half, cy - q],
    ]
      .map(([x, y]) => `${Number(x.toFixed(4))},${Number(y.toFixed(4))}`)
      .join(" ");

  const centers: [number, number][] = [
    [24, 13.8564],
    [0, 0],
    [48, 0],
    [0, 27.7128],
    [48, 27.7128],
  ];

  const polygons = centers
    .map(([cx, cy]) => `<polygon points="${polyPoints(cx, cy)}"/>`)
    .join("");

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<defs><clipPath id="hexclip-fm34"><rect width="${w}" height="${h}"/></clipPath></defs>` +
    `<g clip-path="url(#hexclip-fm34)" fill="none" stroke="#605dff" stroke-opacity="0.075" stroke-width="1">` +
    polygons +
    `</g></svg>`;

  return {
    backgroundColor: "#F5F4FD",
    backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
  };
})();

const SERIF_FONT = "Georgia, 'Palatino Linotype', 'Book Antiqua', 'Times New Roman', serif";

/* Deterministic PRNG so SSR markup matches client hydration exactly */
function mulberry32(seed: number) {
  let s = seed;
  return () => {
    s += 0x6d2b79f5;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SKY_STARS = (() => {
  const rand = mulberry32(3407);
  return Array.from({ length: 48 }, (_, i) => ({
    id: i,
    left: 2.5 + rand() * 95,
    top: 2.5 + rand() * 84,
    size: 1.2 + rand() * 1.9,
    base: 0.45 + rand() * 0.4,
    dur: 2.2 + rand() * 2.8,
    delay: rand() * 2.5,
    bright: i % 9 === 0,
  }));
})();

const DRIFT_PETALS = (() => {
  const rand = mulberry32(9134);
  const colors = ["#C084FC", "#A855F7", "#D8B4FE", "#9333EA", "#E9D5FF"];
  return Array.from({ length: 10 }, (_, i) => ({
    id: i,
    left: 6 + rand() * 88,
    top: -8 - rand() * 22,
    size: 8 + rand() * 6,
    dur: 11 + rand() * 5,
    delay: -(rand() * 12),
    curveA: 18 + rand() * 24,
    curveB: -(14 + rand() * 24),
    color: colors[i % colors.length],
  }));
})();

const CARD_BOKEH = (() => {
  const rand = mulberry32(5519);
  return Array.from({ length: 24 }, (_, i) => ({
    id: i,
    left: 4 + rand() * 92,
    top: 3 + rand() * 94,
    size: 3 + rand() * 7,
    dur: 2.6 + rand() * 3.4,
    delay: rand() * 3,
    base: 0.22 + rand() * 0.45,
  }));
})();

/* ------------------------------ Shared SVG art ----------------------------- */

type FivePetalFlowerProps = {
  idPrefix: string;
  className?: string;
  glow?: boolean;
};

const FivePetalFlower = memo(function FivePetalFlower({
  idPrefix,
  className,
  glow = false,
}: FivePetalFlowerProps) {
  const petalGrad = `${idPrefix}-fp-petal`;
  const coreGrad = `${idPrefix}-fp-core`;
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      style={
        glow
          ? {
              filter:
                "drop-shadow(0 0 10px rgba(192,132,252,0.75)) drop-shadow(0 0 26px rgba(168,85,247,0.45))",
            }
          : undefined
      }
    >
      <defs>
        <linearGradient id={petalGrad} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#6D28D9" />
          <stop offset="42%" stopColor="#A855F7" />
          <stop offset="82%" stopColor="#D8B4FE" />
          <stop offset="100%" stopColor="#F3E8FF" />
        </linearGradient>
        <radialGradient id={coreGrad} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#F5D0FE" />
          <stop offset="62%" stopColor="#C084FC" />
          <stop offset="100%" stopColor="#9333EA" />
        </radialGradient>
      </defs>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`rotate(${i * 72} 50 50)`}>
          <path
            d="M50 54 C32 45 27 23 39 10 Q50 2 60 10 C73 23 68 45 50 54 Z"
            fill={`url(#${petalGrad})`}
            stroke="#E9D5FF"
            strokeOpacity="0.35"
            strokeWidth="0.9"
          />
          <path
            d="M50 48 C43 36 42 23 47 12"
            fill="none"
            stroke="#F5D0FE"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M50 48 C57 36 58 23 53 12"
            fill="none"
            stroke="#F5D0FE"
            strokeOpacity="0.28"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
      ))}
      <circle cx="50" cy="50" r="12.5" fill="#7E22CE" />
      <circle cx="50" cy="50" r="9.5" fill={`url(#${coreGrad})`} />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i * 72 - 90) * (Math.PI / 180);
        return (
          <circle
            key={i}
            cx={50 + Math.cos(a) * 5.4}
            cy={50 + Math.sin(a) * 5.4}
            r="1.55"
            fill="#FFFFFF"
          />
        );
      })}
      <circle cx="50" cy="50" r="2" fill="#FFFFFF" />
    </svg>
  );
});

type DaisyBloomProps = {
  idPrefix: string;
  index: number;
  scaleFactor: number;
};

function DaisyBloom({ idPrefix, index, scaleFactor }: DaisyBloomProps) {
  const outerGrad = `${idPrefix}-b${index}-outer`;
  const midGrad = `${idPrefix}-b${index}-mid`;
  const innerGrad = `${idPrefix}-b${index}-inner`;
  const centerGrad = `${idPrefix}-b${index}-center`;
  const haloGrad = `${idPrefix}-b${index}-halo`;

  return (
    <g transform={`scale(${scaleFactor})`}>
      <circle cx="0" cy="0" r="54" fill={`url(#${haloGrad})`} />
      {/* Outer pointed petals (12) */}
      {Array.from({ length: 12 }, (_, k) => (
        <g key={`o-${k}`} transform={`rotate(${k * 30 + (index % 3) * 7})`}>
          <path
            d="M0 -4 C-9.5 -14, -10.5 -31, 0 -47 C10.5 -31, 9.5 -14, 0 -4 Z"
            fill={`url(#${outerGrad})`}
            stroke="#DDD6FE"
            strokeOpacity="0.22"
            strokeWidth="0.7"
          />
        </g>
      ))}
      {/* Middle pointed petals (12, offset) */}
      {Array.from({ length: 12 }, (_, k) => (
        <g key={`m-${k}`} transform={`rotate(${k * 30 + 15 + (index % 3) * 7})`}>
          <path
            d="M0 -3 C-8 -11, -9 -25, 0 -37 C9 -25, 8 -11, 0 -3 Z"
            fill={`url(#${midGrad})`}
          />
        </g>
      ))}
      {/* Inner pointed petals (8) */}
      {Array.from({ length: 8 }, (_, k) => (
        <g key={`i-${k}`} transform={`rotate(${k * 45 + 20})`}>
          <path
            d="M0 -2 C-6 -8, -6.5 -17, 0 -26 C6.5 -17, 6 -8, 0 -2 Z"
            fill={`url(#${innerGrad})`}
          />
        </g>
      ))}
      {/* Dark plum center with pollen ring */}
      <circle cx="0" cy="0" r="11.5" fill="#2E0A3E" />
      <circle cx="0" cy="0" r="10.2" fill={`url(#${centerGrad})`} />
      {Array.from({ length: 10 }, (_, k) => {
        const a = (k * 36 * Math.PI) / 180;
        return (
          <circle
            key={`p-${k}`}
            cx={Math.cos(a) * 7.4}
            cy={Math.sin(a) * 7.4}
            r="1.2"
            fill="#C084FC"
            opacity="0.85"
          />
        );
      })}
      {Array.from({ length: 6 }, (_, k) => {
        const a = ((k * 60 + 30) * Math.PI) / 180;
        return (
          <circle
            key={`q-${k}`}
            cx={Math.cos(a) * 3.8}
            cy={Math.sin(a) * 3.8}
            r="1.05"
            fill="#A855F7"
            opacity="0.8"
          />
        );
      })}
    </g>
  );
}

function DaisyBloomDefs({ idPrefix }: { idPrefix: string }) {
  return (
    <defs>
      {Array.from({ length: 8 }, (_, index) => (
        <g key={index}>
          <linearGradient
            id={`${idPrefix}-b${index}-outer`}
            x1="0"
            y1="1"
            x2="0"
            y2="0"
          >
            <stop offset="0%" stopColor="#4C1D95" />
            <stop offset="48%" stopColor="#7C3AED" />
            <stop offset="86%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#E9D5FF" />
          </linearGradient>
          <linearGradient
            id={`${idPrefix}-b${index}-mid`}
            x1="0"
            y1="1"
            x2="0"
            y2="0"
          >
            <stop offset="0%" stopColor="#5B21B6" />
            <stop offset="55%" stopColor="#9333EA" />
            <stop offset="100%" stopColor="#DDD6FE" />
          </linearGradient>
          <linearGradient
            id={`${idPrefix}-b${index}-inner`}
            x1="0"
            y1="1"
            x2="0"
            y2="0"
          >
            <stop offset="0%" stopColor="#6D28D9" />
            <stop offset="100%" stopColor="#C4B5FD" />
          </linearGradient>
          <radialGradient
            id={`${idPrefix}-b${index}-center`}
            cx="46%"
            cy="42%"
            r="60%"
          >
            <stop offset="0%" stopColor="#581C4A" />
            <stop offset="55%" stopColor="#3B0A3E" />
            <stop offset="100%" stopColor="#1A0524" />
          </radialGradient>
          <radialGradient
            id={`${idPrefix}-b${index}-halo`}
            cx="50%"
            cy="50%"
            r="50%"
          >
            <stop offset="0%" stopColor="#A855F7" stopOpacity="0.2" />
            <stop offset="65%" stopColor="#9333EA" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#9333EA" stopOpacity="0" />
          </radialGradient>
        </g>
      ))}
      <linearGradient id={`${idPrefix}-stem`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stopColor="#14532D" />
        <stop offset="60%" stopColor="#16A34A" />
        <stop offset="100%" stopColor="#4ADE80" />
      </linearGradient>
      <linearGradient id={`${idPrefix}-grass`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stopColor="#052E16" />
        <stop offset="45%" stopColor="#15803D" />
        <stop offset="85%" stopColor="#22C55E" />
        <stop offset="100%" stopColor="#86EFAC" />
      </linearGradient>
      <linearGradient id={`${idPrefix}-leaf`} x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stopColor="#14532D" />
        <stop offset="55%" stopColor="#16A34A" />
        <stop offset="100%" stopColor="#4ADE80" />
      </linearGradient>
      <radialGradient id={`${idPrefix}-bow-loop`} cx="38%" cy="26%" r="80%">
        <stop offset="0%" stopColor="#F5F3FF" />
        <stop offset="20%" stopColor="#E9D5FF" />
        <stop offset="48%" stopColor="#C084FC" />
        <stop offset="78%" stopColor="#9333EA" />
        <stop offset="100%" stopColor="#6D28D9" />
      </radialGradient>
      <linearGradient id={`${idPrefix}-bow-tail`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#C084FC" />
        <stop offset="42%" stopColor="#9333EA" />
        <stop offset="100%" stopColor="#5B21B6" />
      </linearGradient>
      <linearGradient id={`${idPrefix}-bow-knot`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#EDE9FE" />
        <stop offset="32%" stopColor="#D8B4FE" />
        <stop offset="68%" stopColor="#A855F7" />
        <stop offset="100%" stopColor="#7E22CE" />
      </linearGradient>
      <radialGradient id={`${idPrefix}-moon`} cx="42%" cy="38%" r="65%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="62%" stopColor="#FAFAFF" />
        <stop offset="88%" stopColor="#EDE9FE" />
        <stop offset="100%" stopColor="#C4B5FD" />
      </radialGradient>
    </defs>
  );
}

type SatinBowPalette = "lavender" | "magenta";

function SatinBowArtwork({
  idPrefix,
  palette,
}: {
  idPrefix: string;
  palette: SatinBowPalette;
}) {
  if (palette === "magenta") {
    return (
      <g>
        <defs>
          <radialGradient id={`${idPrefix}-m-loop`} cx="38%" cy="25%" r="82%">
            <stop offset="0%" stopColor="#FDF4FF" />
            <stop offset="20%" stopColor="#F5D0FE" />
            <stop offset="50%" stopColor="#E879F9" />
            <stop offset="80%" stopColor="#C026D3" />
            <stop offset="100%" stopColor="#86198F" />
          </radialGradient>
          <linearGradient id={`${idPrefix}-m-tail`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E879F9" />
            <stop offset="48%" stopColor="#C026D3" />
            <stop offset="100%" stopColor="#701A75" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-m-knot`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5D0FE" />
            <stop offset="36%" stopColor="#F0ABFC" />
            <stop offset="72%" stopColor="#D946EF" />
            <stop offset="100%" stopColor="#A21CAF" />
          </linearGradient>
        </defs>
        {/* Tails */}
        <path
          d="M -9 7 L -35 44 L -23 40 L -19 48 L 0 12 Z"
          fill={`url(#${idPrefix}-m-tail)`}
        />
        <path
          d="M 9 7 L 35 44 L 23 40 L 19 48 L 0 12 Z"
          fill={`url(#${idPrefix}-m-tail)`}
        />
        <path
          d="M -11 12 L -27 38"
          stroke="#F5D0FE"
          strokeOpacity="0.4"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M 11 12 L 27 38"
          stroke="#F5D0FE"
          strokeOpacity="0.4"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Loops */}
        <g>
          <path
            d="M -4 -6 C -24 -34, -70 -33, -70 -4 C -70 21, -28 25, -4 8 Z"
            fill={`url(#${idPrefix}-m-loop)`}
          />
          <path
            d="M -8 -1 C -28 -12, -54 -12, -60 -1 C -48 4, -26 9, -8 5 Z"
            fill="#701A75"
            opacity="0.36"
          />
          <path
            d="M -16 -13 C -34 -26, -56 -24, -61 -11"
            fill="none"
            stroke="#FDF4FF"
            strokeOpacity="0.65"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </g>
        <g transform="scale(-1, 1)">
          <path
            d="M -4 -6 C -24 -34, -70 -33, -70 -4 C -70 21, -28 25, -4 8 Z"
            fill={`url(#${idPrefix}-m-loop)`}
          />
          <path
            d="M -8 -1 C -28 -12, -54 -12, -60 -1 C -48 4, -26 9, -8 5 Z"
            fill="#701A75"
            opacity="0.36"
          />
          <path
            d="M -16 -13 C -34 -26, -56 -24, -61 -11"
            fill="none"
            stroke="#FDF4FF"
            strokeOpacity="0.65"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </g>
        {/* Knot */}
        <path
          d="M -12 -13 Q 0 -17 12 -13 L 13 11 Q 0 15 -13 11 Z"
          fill={`url(#${idPrefix}-m-knot)`}
        />
        <path
          d="M -7 -10 Q 0 -12 7 -10"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.65"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
    );
  }

  return (
    <g>
      {/* Lavender satin tails */}
      <path
        d="M -11 9 L -48 60 L -34 54 L -30 64 L -2 16 Z"
        fill={`url(#${idPrefix}-bow-tail)`}
      />
      <path
        d="M 11 9 L 48 60 L 34 54 L 30 64 L 2 16 Z"
        fill={`url(#${idPrefix}-bow-tail)`}
      />
      <path
        d="M -14 16 L -36 50"
        stroke="#E9D5FF"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M 14 16 L 36 50"
        stroke="#E9D5FF"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Loops */}
      {[1, -1].map((dir) => (
        <g key={dir} transform={dir === -1 ? "scale(-1, 1)" : undefined}>
          <path
            d="M -6 -9 C -34 -44, -92 -44, -92 -6 C -92 25, -42 30, -6 9 Z"
            fill={`url(#${idPrefix}-bow-loop)`}
          />
          <path
            d="M -9 -2 C -32 -16, -62 -15, -72 -2 C -56 5, -32 11, -9 7 Z"
            fill="#5B21B6"
            opacity="0.4"
          />
          <path
            d="M -19 -18 C -40 -33, -72 -30, -81 -12"
            fill="none"
            stroke="#F5F3FF"
            strokeOpacity="0.7"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </g>
      ))}
      {/* Center knot */}
      <path
        d="M -15 -16 Q 0 -21 15 -16 L 16 14 Q 0 19 -16 14 Z"
        fill={`url(#${idPrefix}-bow-knot)`}
      />
      <path
        d="M -9 -12 Q 0 -15 9 -12"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.7"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </g>
  );
}

/**
 * Pure SVG user-space growth + sway around exact local (0, 0) using plain <g>
 * transform attributes driven by framer-motion's animate() engine.
 * Avoids CSS fill-box transform-origin overrides on SVG <g> elements so stems
 * and grass always grow from the bow tie and sway around the bow knot.
 */
function GrowGroup({
  x,
  y,
  delay,
  duration = 0.7,
  instant,
  reducedMotion,
  swayDuration = 5,
  swayPhase = 0,
  withSway = true,
  attrName,
  attrIndex,
  children,
  head,
  headX = 0,
  headY = 0,
}: {
  x: number;
  y: number;
  delay: number;
  duration?: number;
  instant: boolean;
  reducedMotion: boolean;
  swayDuration?: number;
  swayPhase?: number;
  withSway?: boolean;
  attrName?: string;
  attrIndex?: number;
  children: ReactNode;
  head?: ReactNode;
  headX?: number;
  headY?: number;
}) {
  const growthRef = useRef<SVGGElement>(null);
  const swayRef = useRef<SVGGElement>(null);
  const headRef = useRef<SVGGElement>(null);

  useIsomorphicLayoutEffect(() => {
    const gEl = growthRef.current;
    const sEl = swayRef.current;
    const hEl = headRef.current;
    if (!gEl) return;
    const stops: Array<() => void> = [];
    const setGrowth = (sy: number) => {
      const safeY = Math.max(0, sy);
      gEl.setAttribute(
        "transform",
        safeY === 1 ? "scale(1, 1)" : `scale(1, ${safeY.toFixed(5)})`,
      );
      if (hEl) {
        hEl.setAttribute(
          "transform",
          `translate(${headX.toFixed(2)}, ${(headY * safeY).toFixed(2)})`,
        );
      }
    };

    if (instant) {
      setGrowth(1);
    } else {
      setGrowth(0);
      const controls = animate(0, 1, {
        duration,
        delay,
        ease: EASE_GROW,
        onUpdate: (v) => {
          setGrowth(v);
        },
        onComplete: () => {
          setGrowth(1);
        },
      });
      stops.push(() => controls.stop());
    }

    if (sEl) {
      if (reducedMotion) {
        sEl.setAttribute("transform", "rotate(0)");
      } else if (withSway) {
        const startPhase = swayPhase % (Math.PI * 2);
        const swayControls = animate(
          startPhase,
          startPhase + Math.PI * 2,
          {
            duration: swayDuration,
            repeat: Infinity,
            ease: "linear",
            onUpdate: (p) => {
              // Analytic easeInOut cycle matching [-1.8, 1.8, -1.8] over one period
              const angle = -Math.cos(p) * 1.8;
              sEl.setAttribute("transform", `rotate(${angle.toFixed(4)})`);
            },
          },
        );
        stops.push(() => swayControls.stop());
      } else {
        sEl.setAttribute("transform", "rotate(0)");
      }
    }

    return () => {
      stops.forEach((stop) => stop());
    };
  }, [
    instant,
    reducedMotion,
    delay,
    duration,
    swayDuration,
    swayPhase,
    withSway,
    headX,
    headY,
  ]);

  const dataProps = attrName ? { [attrName]: attrIndex } : {};

  return (
    <g transform={`translate(${x.toFixed(2)}, ${y.toFixed(2)})`}>
      <g ref={swayRef} transform="rotate(0)">
        <g ref={growthRef} transform={`scale(1, ${instant ? 1 : 0})`} {...dataProps}>
          {children}
        </g>
        {head ? (
          <g
            ref={headRef}
            transform={`translate(${headX.toFixed(2)}, ${(headY * (instant ? 1 : 0)).toFixed(2)})`}
          >
            {head}
          </g>
        ) : null}
      </g>
    </g>
  );
}

/* ------------------------------ Bouquet scene ------------------------------ */

type BloomSpec = {
  x: number;
  y: number;
  scale: number;
};

/* Depth-ordered (back to front), mirrored in pairs around bowX = 280 so the dome is balanced */
const BLOOM_SPECS: BloomSpec[] = [
  { x: 280, y: 76, scale: 1.06 }, // crown top-center
  { x: 224, y: 116, scale: 0.99 }, // upper-left
  { x: 336, y: 116, scale: 0.99 }, // upper-right
  { x: 176, y: 170, scale: 0.95 }, // left-mid
  { x: 384, y: 170, scale: 0.95 }, // right-mid
  { x: 144, y: 232, scale: 0.88 }, // far-left low
  { x: 416, y: 232, scale: 0.88 }, // far-right low
  { x: 280, y: 178, scale: 1.14 }, // front-center hero
];

const GRASS_BLADES = [
  { x: 140, bend: -32, h: 92 },
  { x: 158, bend: -30, h: 110 },
  { x: 176, bend: -26, h: 122 },
  { x: 194, bend: -20, h: 112 },
  { x: 212, bend: -14, h: 124 },
  { x: 230, bend: -8, h: 110 },
  { x: 248, bend: -4, h: 96 },
  { x: 262, bend: -2, h: 86 },
  { x: 298, bend: 2, h: 86 },
  { x: 312, bend: 4, h: 96 },
  { x: 330, bend: 8, h: 110 },
  { x: 348, bend: 14, h: 124 },
  { x: 366, bend: 20, h: 112 },
  { x: 384, bend: 26, h: 122 },
  { x: 402, bend: 30, h: 110 },
  { x: 420, bend: 32, h: 92 },
];

type BouquetSceneProps = {
  idPrefix: string;
  instant: boolean;
  reducedMotion: boolean;
  headingLine1: string;
  headingLine2: string;
};

const BouquetScene = memo(function BouquetScene({
  idPrefix,
  instant,
  reducedMotion,
  headingLine1,
  headingLine2,
}: BouquetSceneProps) {
  const bowX = 280;
  const bowY = 356;
  const bowRef = useRef<SVGGElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = bowRef.current;
    if (!el) return;
    if (instant || reducedMotion) {
      el.setAttribute("transform", "scale(1)");
      el.setAttribute("opacity", "1");
      return;
    }
    el.setAttribute("transform", "scale(0.85)");
    el.setAttribute("opacity", "0");
    const controls = animate(0, 1, {
      duration: 0.45,
      delay: 0.1,
      ease: "easeOut",
      onUpdate: (t) => {
        el.setAttribute("transform", `scale(${(0.85 + 0.15 * t).toFixed(4)})`);
        el.setAttribute("opacity", t.toFixed(3));
      },
      onComplete: () => {
        el.setAttribute("transform", "scale(1)");
        el.setAttribute("opacity", "1");
      },
    });
    return () => controls.stop();
  }, [instant, reducedMotion]);

  return (
    <div
      data-testid="fm-bouquet-scene"
      className="relative h-full w-full overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #000000 0%, #080412 58%, #110722 100%)",
      }}
    >
      <DaisyBloomDefs idPrefix={idPrefix} />

      {/* Twinkling star field */}
      <div
        data-testid="fm-stars"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {SKY_STARS.map((s) => (
          <motion.span
            key={s.id}
            data-star={s.id}
            className="absolute rounded-full"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              backgroundColor: s.bright ? "#FFFFFF" : "#EDE9FE",
              boxShadow: s.bright
                ? "0 0 8px rgba(233,213,255,0.85)"
                : "0 0 4px rgba(216,180,254,0.45)",
            }}
            initial={{ opacity: s.base }}
            animate={{
              opacity: reducedMotion ? s.base : [0.25, 1, 0.25],
            }}
            transition={{
              duration: reducedMotion ? 0 : s.dur,
              repeat: reducedMotion ? 0 : Infinity,
              delay: reducedMotion ? 0 : s.delay,
              ease: "easeInOut",
            }}
          />
        ))}
        {/* Bright star cross-glints */}
        {[
          { l: "18%", t: "16%" },
          { l: "44%", t: "11%" },
          { l: "74%", t: "28%" },
        ].map((g, idx) => (
          <motion.span
            key={idx}
            className="absolute text-[10px] leading-none text-[#E9D5FF]"
            style={{ left: g.l, top: g.t }}
            animate={{ opacity: reducedMotion ? 0.65 : [0.2, 0.95, 0.2] }}
            transition={{
              duration: 3.4 + idx,
              repeat: reducedMotion ? 0 : Infinity,
              delay: idx * 0.8,
              ease: "easeInOut",
            }}
          >
            ✦
          </motion.span>
        ))}
      </div>

      {/* Full glowing moon top-right */}
      <div
        data-testid="fm-moon"
        className="pointer-events-none absolute right-[6.5%] top-[6.5%] flex h-12 w-12 items-center justify-center sm:right-[7.5%] sm:top-[7%] sm:h-16 sm:w-16"
      >
        <motion.div
          className="absolute -inset-12 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.3) 0%, rgba(196,181,253,0.16) 32%, rgba(168,85,247,0.06) 56%, rgba(168,85,247,0) 72%)",
          }}
          animate={{ opacity: reducedMotion ? 1 : [0.82, 1, 0.82] }}
          transition={{
            duration: 6,
            repeat: reducedMotion ? 0 : Infinity,
            ease: "easeInOut",
          }}
        />
        <svg viewBox="0 0 64 64" className="relative h-full w-full" aria-hidden="true">
          <circle cx="32" cy="32" r="29" fill={`url(#${idPrefix}-moon)`} />
          <ellipse cx="23" cy="22" rx="6" ry="5" fill="#DDD6FE" opacity="0.42" />
          <ellipse cx="40" cy="36" rx="7.5" ry="6" fill="#DDD6FE" opacity="0.36" />
          <circle cx="25" cy="43" r="3.5" fill="#DDD6FE" opacity="0.4" />
          <circle cx="41" cy="20" r="3" fill="#DDD6FE" opacity="0.3" />
        </svg>
      </div>

      {/* Periodic diagonal shooting stars */}
      {!reducedMotion && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { left: "38%", top: "12%", dur: 1.35, delay: 1.1, repeatDelay: 6.2 },
            { left: "72%", top: "22%", dur: 1.6, delay: 3.4, repeatDelay: 7.4 },
            { left: "54%", top: "6%", dur: 1.8, delay: 5.6, repeatDelay: 8.3 },
          ].map((s, i) => (
            <motion.div
              key={i}
              data-testid="fm-shooting-star"
              className="absolute h-[2px] w-24 rounded-full"
              style={{
                left: s.left,
                top: s.top,
                background:
                  "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(216,180,254,0.65) 55%, #FFFFFF 100%)",
                boxShadow: "0 0 10px rgba(233,213,255,0.7)",
              }}
              initial={{ x: 0, y: 0, opacity: 0 }}
              animate={{
                x: [-10, -150],
                y: [10, 120],
                opacity: [0, 0.8, 0],
              }}
              transition={{
                duration: s.dur,
                delay: s.delay,
                repeat: Infinity,
                repeatDelay: s.repeatDelay,
                times: [0, 0.22, 1],
                ease: "easeOut",
              }}
            />
          ))}
        </div>
      )}

      {/* Soft drifting purple petals on curved paths */}
      {!reducedMotion && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {DRIFT_PETALS.map((p) => (
            <motion.div
              key={p.id}
              data-testid="fm-petal"
              className="absolute"
              style={{ left: `${p.left}%`, top: `${p.top}%` }}
              animate={{
                x: [0, p.curveA, p.curveB, p.curveA * 0.7],
                y: [0, 135, 275, 470],
                rotate: [0, 95, 210, 340],
                opacity: [0, 0.72, 0.62, 0],
              }}
              transition={{
                duration: p.dur,
                delay: p.delay,
                repeat: Infinity,
                ease: "easeInOut",
                times: [0, 0.3, 0.68, 1],
              }}
            >
              <svg
                width={p.size}
                height={p.size * 1.4}
                viewBox="-8 -20 16 22"
                aria-hidden="true"
              >
                <path
                  d="M0 0 C-7 -6, -6 -16, 0 -19 C6 -16, 7 -6, 0 0 Z"
                  fill={p.color}
                />
              </svg>
            </motion.div>
          ))}
        </div>
      )}

      {/* Bouquet artwork centered & bottom-anchored with consistent scale across viewports */}
      <svg
        viewBox="0 0 560 440"
        preserveAspectRatio="xMidYMax meet"
        className="pointer-events-none absolute bottom-0 left-1/2 h-full w-[141%] max-w-[470px] -translate-x-1/2 sm:w-full sm:max-w-[470px]"
        aria-hidden="true"
      >
        {/* Ground soft shadow */}
        <ellipse cx="280" cy="412" rx="128" ry="12" fill="#000000" opacity="0.55" />
        <ellipse cx="280" cy="410" rx="88" ry="7" fill="#4C1D95" opacity="0.22" />

        {/* Back foliage leaves growing from bow base */}
        {[
          { d: "M 262 360 C 196 330, 140 270, 118 204 C 172 218, 232 278, 274 350 Z", bx: 262, by: 360 },
          { d: "M 298 360 C 364 330, 420 270, 442 204 C 388 218, 328 278, 286 350 Z", bx: 298, by: 360 },
          { d: "M 270 360 C 236 312, 216 254, 218 198 C 258 236, 278 296, 280 356 Z", bx: 270, by: 360 },
          { d: "M 290 360 C 324 312, 344 254, 342 198 C 302 236, 282 296, 280 356 Z", bx: 290, by: 360 },
        ].map((leaf, i) => (
          <GrowGroup
            key={`foliage-${i}`}
            x={leaf.bx}
            y={leaf.by}
            delay={0.05 + i * 0.06}
            instant={instant}
            reducedMotion={reducedMotion}
            swayDuration={5.4 + i * 0.3}
            swayPhase={i * 0.8}
          >
            <path
              d={leaf.d}
              transform={`translate(${-leaf.bx}, ${-leaf.by})`}
              fill={`url(#${idPrefix}-leaf)`}
              opacity="0.88"
            />
          </GrowGroup>
        ))}

        {/* Curving green grass blades along lower sides */}
        <g data-testid="fm-grass">
          {GRASS_BLADES.map((g, i) => (
            <GrowGroup
              key={`grass-${i}`}
              x={g.x}
              y={372}
              delay={i * 0.06}
              instant={instant}
              reducedMotion={reducedMotion}
              swayDuration={4.5 + (i % 4) * 0.45}
              swayPhase={i * 0.4}
              attrName="data-grass-blade"
              attrIndex={i}
            >
              <path
                d={`M -4.5 0 C ${g.bend * 0.24 - 3} ${-g.h * 0.42}, ${g.bend * 0.82 - 2} ${-g.h * 0.78}, ${g.bend} ${-g.h} C ${g.bend * 0.85 + 4} ${-g.h * 0.72}, ${g.bend * 0.26 + 4} ${-g.h * 0.38}, 4.5 0 Z`}
                fill={`url(#${idPrefix}-grass)`}
              />
            </GrowGroup>
          ))}
        </g>

        {/* Slender stems + pointed daisy blooms */}
        {BLOOM_SPECS.map((b, i) => {
          const bx = bowX + (b.x - bowX) * 0.15;
          const by = bowY + ((i % 3) - 1) * 2.5;
          const tipX = b.x - bx;
          const tipY = b.y - by;
          const cx = tipX * 0.34;
          const cy = tipY * 0.58;
          const stemD = `M 0 0 Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`;

          const pointOnCurve = (t: number) => {
            const mt = 1 - t;
            return {
              x: 2 * mt * t * cx + t * t * tipX,
              y: 2 * mt * t * cy + t * t * tipY,
            };
          };
          const leafA = pointOnCurve(0.44);
          const leafB = pointOnCurve(0.64);
          const stemDelay = 0.08 + i * 0.06;
          const bloomDelay = 0.48 + i * 0.09;

          return (
            <GrowGroup
              key={`stem-${i}`}
              x={bx}
              y={by}
              delay={stemDelay}
              instant={instant}
              reducedMotion={reducedMotion}
              swayDuration={4.6 + (i % 4) * 0.42}
              swayPhase={i * 0.65}
              attrName="data-stem"
              attrIndex={i}
              headX={tipX}
              headY={tipY}
              head={
                <motion.g
                  data-testid="fm-bloom"
                  data-bloom-index={i}
                  initial={instant ? false : { scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={
                    instant
                      ? { duration: 0 }
                      : {
                          scale: {
                            type: "spring",
                            stiffness: 260,
                            damping: 20,
                            delay: bloomDelay,
                          },
                          opacity: {
                            duration: 0.26,
                            delay: bloomDelay,
                            ease: "easeOut",
                          },
                        }
                  }
                >
                  <DaisyBloom
                    idPrefix={idPrefix}
                    index={i}
                    scaleFactor={b.scale}
                  />
                </motion.g>
              }
            >
              <path
                d={stemD}
                fill="none"
                stroke="#15803D"
                strokeWidth="4.4"
                strokeLinecap="round"
              />
              <path
                d={stemD}
                fill="none"
                stroke={`url(#${idPrefix}-stem)`}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* Paired stem leaves */}
              <path
                d={`M ${leafA.x.toFixed(1)} ${leafA.y.toFixed(1)} C ${(leafA.x - 22).toFixed(1)} ${(leafA.y - 16).toFixed(1)}, ${(leafA.x - 34).toFixed(1)} ${(leafA.y - 6).toFixed(1)}, ${(leafA.x - 36).toFixed(1)} ${(leafA.y - 22).toFixed(1)} C ${(leafA.x - 20).toFixed(1)} ${(leafA.y - 28).toFixed(1)}, ${(leafA.x - 8).toFixed(1)} ${(leafA.y - 16).toFixed(1)}, ${leafA.x.toFixed(1)} ${leafA.y.toFixed(1)} Z`}
                fill={`url(#${idPrefix}-leaf)`}
              />
              <path
                d={`M ${leafB.x.toFixed(1)} ${leafB.y.toFixed(1)} C ${(leafB.x + 20).toFixed(1)} ${(leafB.y - 14).toFixed(1)}, ${(leafB.x + 32).toFixed(1)} ${(leafB.y - 4).toFixed(1)}, ${(leafB.x + 35).toFixed(1)} ${(leafB.y - 20).toFixed(1)} C ${(leafB.x + 19).toFixed(1)} ${(leafB.y - 26).toFixed(1)}, ${(leafB.x + 8).toFixed(1)} ${(leafB.y - 14).toFixed(1)}, ${leafB.x.toFixed(1)} ${leafB.y.toFixed(1)} Z`}
                fill={`url(#${idPrefix}-leaf)`}
              />
            </GrowGroup>
          );
        })}

        {/* Glossy lavender-violet satin ribbon bow grounding the bouquet */}
        <g transform={`translate(${bowX}, ${bowY})`}>
          <g ref={bowRef} data-testid="fm-bow" transform="scale(1)" opacity="1">
            <SatinBowArtwork idPrefix={idPrefix} palette="lavender" />
          </g>
        </g>
      </svg>

      {/* Glowing lavender serif greeting top-left */}
      <motion.div
        data-testid="fm-bouquet-heading"
        className="pointer-events-none absolute left-5 top-6 max-w-[68%] sm:left-8 sm:top-8"
        initial={instant ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: instant ? 0 : 0.75,
          delay: instant ? 0 : 0.45,
          ease: EASE_GROW,
        }}
        style={{ fontFamily: SERIF_FONT }}
      >
        <p
          data-testid="fm-heading-line-1"
          className="text-[20px] leading-tight sm:text-[28px]"
          style={{
            color: "#C084FC",
            textShadow:
              "0 0 18px rgba(192,132,252,0.58), 0 0 38px rgba(147,51,234,0.35)",
          }}
        >
          {headingLine1}
        </p>
        <p
          data-testid="fm-heading-line-2"
          className="mt-1 text-[24px] leading-tight font-semibold sm:text-[34px]"
          style={{
            color: "#C084FC",
            textShadow:
              "0 0 20px rgba(192,132,252,0.65), 0 0 44px rgba(147,51,234,0.42)",
          }}
        >
          {headingLine2}
        </p>
      </motion.div>
    </div>
  );
});

/* ------------------------- Letter floral & corner art ---------------------- */

const LetterFloralCluster = memo(function LetterFloralCluster({
  idPrefix,
}: {
  idPrefix: string;
}) {
  return (
    <svg
      viewBox="-18 -8 296 182"
      className="relative z-10 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${idPrefix}-fl-leaf`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#15803D" />
          <stop offset="55%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#86EFAC" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-fl-leaf2`} x1="1" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#16A34A" />
          <stop offset="60%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#BBF7D0" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-fl-p1`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#5B21B6" />
          <stop offset="52%" stopColor="#9333EA" />
          <stop offset="100%" stopColor="#E9D5FF" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-fl-p2`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#6D28D9" />
          <stop offset="55%" stopColor="#C084FC" />
          <stop offset="100%" stopColor="#F5D0FE" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-fl-p3`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="55%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#DDD6FE" />
        </linearGradient>
      </defs>

      {/* Bright green leaves fanning behind */}
      {[
        { d: "M 118 150 C 84 128, 44 96, 26 56 C 58 62, 98 96, 124 142 Z", v: `url(#${idPrefix}-fl-leaf)`, mid: "M 120 146 C 92 118, 62 88, 32 62" },
        { d: "M 142 150 C 176 128, 216 96, 234 56 C 202 62, 162 96, 136 142 Z", v: `url(#${idPrefix}-fl-leaf2)`, mid: "M 140 146 C 168 118, 198 88, 228 62" },
        { d: "M 112 140 C 82 110, 66 66, 68 24 C 96 44, 114 90, 120 136 Z", v: `url(#${idPrefix}-fl-leaf2)`, mid: "M 116 134 C 96 96, 82 60, 72 30" },
        { d: "M 148 140 C 178 110, 194 66, 192 24 C 164 44, 146 90, 140 136 Z", v: `url(#${idPrefix}-fl-leaf)`, mid: "M 144 134 C 164 96, 178 60, 188 30" },
        { d: "M 124 136 C 114 96, 116 52, 130 14 C 144 52, 146 96, 136 136 Z", v: `url(#${idPrefix}-fl-leaf)`, mid: "M 130 132 C 130 96, 130 56, 130 22" },
        { d: "M 104 152 C 72 146, 46 132, 32 112 C 62 110, 90 124, 110 146 Z", v: `url(#${idPrefix}-fl-leaf)`, mid: "M 102 148 C 78 134, 56 122, 38 114" },
        { d: "M 156 152 C 188 146, 214 132, 228 112 C 198 110, 170 124, 150 146 Z", v: `url(#${idPrefix}-fl-leaf2)`, mid: "M 158 148 C 182 134, 204 122, 222 114" },
      ].map((l, idx) => (
        <g key={`leaf-${idx}`}>
          <path d={l.d} fill={l.v} />
          <path
            d={l.mid}
            fill="none"
            stroke="#DCFCE7"
            strokeOpacity="0.55"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </g>
      ))}

      {/* Blossom cluster helper */}
      {[
        { cx: 96, cy: 58, r: 24, grad: `${idPrefix}-fl-p2`, petals: 10 },
        { cx: 164, cy: 54, r: 25, grad: `${idPrefix}-fl-p3`, petals: 10 },
        { cx: 82, cy: 106, r: 33, grad: `${idPrefix}-fl-p2`, petals: 12 },
        { cx: 178, cy: 104, r: 34, grad: `${idPrefix}-fl-p3`, petals: 12 },
        { cx: 130, cy: 86, r: 42, grad: `${idPrefix}-fl-p1`, petals: 14 },
      ].map((f, fi) => (
        <g key={`fl-${fi}`} transform={`translate(${f.cx}, ${f.cy})`}>
          {Array.from({ length: f.petals }, (_, k) => (
            <g key={`a-${k}`} transform={`rotate(${(k * 360) / f.petals})`}>
              <path
                d={`M 0 ${(-f.r * 0.12).toFixed(1)} C ${(-f.r * 0.22).toFixed(1)} ${(-f.r * 0.38).toFixed(1)}, ${(-f.r * 0.23).toFixed(1)} ${(-f.r * 0.72).toFixed(1)}, 0 ${(-f.r).toFixed(1)} C ${(f.r * 0.23).toFixed(1)} ${(-f.r * 0.72).toFixed(1)}, ${(f.r * 0.22).toFixed(1)} ${(-f.r * 0.38).toFixed(1)}, 0 ${(-f.r * 0.12).toFixed(1)} Z`}
                fill={`url(#${f.grad})`}
                stroke="#F5D0FE"
                strokeOpacity="0.22"
                strokeWidth="0.6"
              />
            </g>
          ))}
          {Array.from({ length: f.petals }, (_, k) => (
            <g
              key={`b-${k}`}
              transform={`rotate(${((k + 0.5) * 360) / f.petals})`}
            >
              <path
                d={`M 0 ${(-f.r * 0.1).toFixed(1)} C ${(-f.r * 0.16).toFixed(1)} ${(-f.r * 0.3).toFixed(1)}, ${(-f.r * 0.16).toFixed(1)} ${(-f.r * 0.52).toFixed(1)}, 0 ${(-f.r * 0.72).toFixed(1)} C ${(f.r * 0.16).toFixed(1)} ${(-f.r * 0.52).toFixed(1)}, ${(f.r * 0.16).toFixed(1)} ${(-f.r * 0.3).toFixed(1)}, 0 ${(-f.r * 0.1).toFixed(1)} Z`}
                fill={`url(#${f.grad})`}
                opacity="0.92"
              />
            </g>
          ))}
          <circle cx="0" cy="0" r={f.r * 0.23} fill="#3B0764" />
          <circle cx="0" cy="0" r={f.r * 0.17} fill="#581C87" />
          {Array.from({ length: 8 }, (_, k) => {
            const a = (k * 45 * Math.PI) / 180;
            return (
              <circle
                key={`s-${k}`}
                cx={Math.cos(a) * f.r * 0.14}
                cy={Math.sin(a) * f.r * 0.14}
                r={f.r * 0.03}
                fill="#E9D5FF"
              />
            );
          })}
        </g>
      ))}

      {/* Small lilac 5-petal florets tucked in */}
      {[
        { cx: 50, cy: 80, s: 0.16 },
        { cx: 210, cy: 78, s: 0.16 },
        { cx: 128, cy: 36, s: 0.14 },
        { cx: 62, cy: 132, s: 0.14 },
        { cx: 198, cy: 132, s: 0.14 },
        { cx: 114, cy: 132, s: 0.12 },
        { cx: 150, cy: 132, s: 0.12 },
      ].map((f, idx) => (
        <g key={`floret-${idx}`} transform={`translate(${f.cx}, ${f.cy}) scale(${f.s})`}>
          {[0, 1, 2, 3, 4].map((k) => (
            <path
              key={k}
              transform={`rotate(${k * 72})`}
              d="M0 -6 C-12 -16, -10 -34, 0 -38 C10 -34, 12 -16, 0 -6 Z"
              fill={idx % 2 === 0 ? "#F3E8FF" : "#DDD6FE"}
            />
          ))}
          <circle r="7" fill="#A855F7" />
          <circle r="3.5" fill="#F5D0FE" />
        </g>
      ))}
    </svg>
  );
});

const BUTTERFLY_WING_D =
  "M -1.6 -1 C -8 -19, -27 -21, -26 -7 C -25 2, -14 4, -11 4 C -21 9, -16 19, -6 14 C -3 11, -1.6 4, -1.6 -1 Z";

function CornerButterfly({
  x,
  y,
  rotate,
  scale,
  duration,
  reducedMotion,
}: {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  duration: number;
  reducedMotion: boolean;
}) {
  const leftWingRef = useRef<SVGGElement>(null);
  const rightWingRef = useRef<SVGGElement>(null);

  useIsomorphicLayoutEffect(() => {
    const wl = leftWingRef.current;
    const wr = rightWingRef.current;
    if (!wl || !wr) return;
    if (reducedMotion) {
      wl.setAttribute("transform", "scale(1, 1)");
      wr.setAttribute("transform", "scale(1, 1)");
      return;
    }
    const controls = animate(0, Math.PI * 2, {
      duration,
      repeat: Infinity,
      ease: "linear",
      onUpdate: (p) => {
        // Smooth cosine flutter between 1 and 0.62 about local x = 0 (body axis)
        const sx = 0.81 + 0.19 * Math.cos(p);
        wl.setAttribute("transform", `scale(${sx.toFixed(4)}, 1)`);
        wr.setAttribute("transform", `scale(${sx.toFixed(4)}, 1)`);
      },
    });
    return () => controls.stop();
  }, [duration, reducedMotion]);

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      <g ref={leftWingRef} transform="scale(1, 1)">
        <path
          d={BUTTERFLY_WING_D}
          fill="#F5F3FF"
          fillOpacity="0.62"
          stroke="#FFFFFF"
          strokeOpacity="0.5"
          strokeWidth="0.7"
        />
      </g>
      <g ref={rightWingRef} transform="scale(1, 1)">
        <g transform="scale(-1, 1)">
          <path
            d={BUTTERFLY_WING_D}
            fill="#F5F3FF"
            fillOpacity="0.62"
            stroke="#FFFFFF"
            strokeOpacity="0.5"
            strokeWidth="0.7"
          />
        </g>
      </g>
      <path
        d="M 0 -9 L 0 12"
        stroke="#FFFFFF"
        strokeOpacity="0.75"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M 0 -9 C -3 -14, -6 -15, -8 -16 M 0 -9 C 3 -14, 6 -15, 8 -16"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </g>
  );
}

const CornerFloralAccent = memo(function CornerFloralAccent({
  idPrefix,
  reducedMotion,
  side,
}: {
  idPrefix: string;
  reducedMotion: boolean;
  side: "tl" | "tr";
}) {
  return (
    <div
      data-testid={side === "tl" ? "fm-corner-tl" : "fm-corner-tr"}
      className={`pointer-events-none absolute top-1 h-24 w-24 sm:top-1.5 sm:h-28 sm:w-28 ${
        side === "tl" ? "left-1 sm:left-1.5" : "right-1 sm:right-1.5"
      }`}
    >
      <svg viewBox="0 0 170 170" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={`${idPrefix}-corner-leaf`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5F3FF" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#C4B5FD" stopOpacity="0.36" />
          </linearGradient>
        </defs>
        {/* Botanical sprig mirrored into each corner's spandrel */}
        <g transform={side === "tr" ? "translate(170, 0) scale(-1, 1)" : undefined}>
          {/* Delicate stems hugging the corner spandrel */}
          <path
            d="M 6 6 C 18 20, 26 44, 52 64"
            fill="none"
            stroke="#EDE9FE"
            strokeOpacity="0.55"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M 20 30 C 14 44, 14 62, 24 78"
            fill="none"
            stroke="#EDE9FE"
            strokeOpacity="0.4"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Translucent pale leaves */}
          {[
            { d: "M 16 22 C 26 16, 36 18, 40 26 C 30 30, 22 28, 16 22 Z" },
            { d: "M 26 42 C 16 40, 8 44, 5 52 C 15 55, 23 51, 26 42 Z" },
            { d: "M 34 52 C 44 44, 54 45, 58 52 C 50 58, 41 58, 34 52 Z" },
            { d: "M 20 58 C 28 62, 32 70, 28 78 C 20 74, 17 66, 20 58 Z" },
            { d: "M 14 40 C 22 38, 28 42, 30 48 C 22 50, 16 47, 14 40 Z" },
          ].map((l, i) => (
            <path
              key={i}
              d={l.d}
              fill={`url(#${idPrefix}-corner-leaf)`}
              fillOpacity="0.85"
            />
          ))}
          {/* Small pale blossoms */}
          {[
            { cx: 25, cy: 25, s: 0.4 },
            { cx: 45, cy: 59, s: 0.32 },
          ].map((b, i) => (
            <g key={`cb-${i}`} transform={`translate(${b.cx}, ${b.cy}) scale(${b.s})`}>
              {[0, 1, 2, 3, 4].map((k) => (
                <path
                  key={k}
                  transform={`rotate(${k * 72})`}
                  d="M0 -5 C-11 -14, -9 -30, 0 -34 C9 -30, 11 -14, 0 -5 Z"
                  fill="#F5F3FF"
                  fillOpacity="0.64"
                />
              ))}
              <circle r="6" fill="#C4B5FD" fillOpacity="0.85" />
            </g>
          ))}
          {/* Decorative tiny sparkles */}
          <circle cx="61" cy="43" r="1.5" fill="#FFFFFF" fillOpacity="0.65" />
          <circle cx="9" cy="70" r="1.3" fill="#FFFFFF" fillOpacity="0.5" />
        </g>
        {/* Single butterfly perched upright (never mirrored, so left/right wings stay screen-ordered) */}
        <CornerButterfly
          x={side === "tl" ? 49 : 121}
          y={22}
          rotate={0}
          scale={0.62}
          duration={3.4}
          reducedMotion={reducedMotion}
        />
      </svg>
    </div>
  );
});

/* ------------------------------ Main component ----------------------------- */

export default function FloresMoradasDemo({
  onStatusChange,
  compact = false,
  autoPlay: autoPlayProp = false,
}: FloresMoradasDemoProps) {
  const rawId = useId();
  const idPrefix = `fm-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;

  const [stage, setStage] = useState<Stage>("loading");
  const [autoPlay, setAutoPlay] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hasBloomed, setHasBloomed] = useState(false);
  const [bouquetInstant, setBouquetInstant] = useState(false);
  const [growthKey, setGrowthKey] = useState(0);
  const [loaderCycle, setLoaderCycle] = useState(0);
  const [inboxCycle, setInboxCycle] = useState(0);
  const [progress, setProgress] = useState(0);
  const [inboxRipple, setInboxRipple] = useState(false);

  const fillProgress = useMotionValue(0);
  const fillWidth = useTransform(fillProgress, (v) => `${v}%`);

  const stageRef = useRef<Stage>("loading");
  const autoPlayRef = useRef(true);
  const reducedMotionRef = useRef(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const runIdRef = useRef(0);

  const statusCallbackRef = useRef(onStatusChange);
  statusCallbackRef.current = onStatusChange;
  const compactRef = useRef(compact);
  compactRef.current = compact;
  const autoPlayPropRef = useRef(autoPlayProp);
  autoPlayPropRef.current = autoPlayProp;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
    runIdRef.current += 1;
  }, []);

  const schedule = useCallback((fn: () => void, delayMs: number) => {
    const runId = runIdRef.current;
    const id = setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      if (runIdRef.current !== runId) return;
      fn();
    }, delayMs);
    timersRef.current.push(id);
  }, []);

  const enterStage = useCallback((next: Stage) => {
    stageRef.current = next;
    setStage(next);
    if (next !== "inbox" && next !== "loading") {
      setHasBloomed(true);
    }
  }, []);

  const pauseAutoPlay = useCallback(() => {
    autoPlayRef.current = false;
    setAutoPlay(false);
  }, []);

  /* Forward declaration via ref for mutual recursion between phase steps */
  const scheduleFromStageRef = useRef<(s: Stage) => void>(() => {});

  const startLoaderPhase = useCallback(() => {
    clearTimers();
    setInboxRipple(false);
    setProgress(0);
    fillProgress.set(0);
    setLoaderCycle((c) => c + 1);
    enterStage("loading");
  }, [clearTimers, enterStage, fillProgress]);

  const scheduleFromStage = useCallback(
    (s: Stage) => {
      if (!autoPlayRef.current || reducedMotionRef.current) return;

      if (s === "inbox") {
        schedule(() => setInboxRipple(true), INBOX_CLICK_MS);
        schedule(() => {
          setInboxRipple(false);
          startLoaderPhase();
        }, INBOX_LAUNCH_MS);
        return;
      }

      if (s === "bouquet") {
        schedule(() => {
          enterStage("blossom");
          scheduleFromStageRef.current("blossom");
        }, BOUQUET_HOLD_MS);
        return;
      }

      if (s === "blossom") {
        schedule(() => {
          enterStage("letter");
          scheduleFromStageRef.current("letter");
        }, BLOSSOM_HOLD_MS);
        return;
      }

      if (s === "letter") {
        schedule(() => {
          // Close letter back to the already-settled moonlit bouquet (no regrowth)
          enterStage("bouquet");
          if (
            (compactRef.current || autoPlayPropRef.current) &&
            autoPlayRef.current
          ) {
            schedule(() => {
              if (autoPlayRef.current) startLoaderPhase();
            }, LOOP_SETTLED_MS);
          } else {
            autoPlayRef.current = false;
            setAutoPlay(false);
          }
        }, LETTER_HOLD_MS);
      }
    },
    [enterStage, schedule, startLoaderPhase],
  );

  useEffect(() => {
    scheduleFromStageRef.current = scheduleFromStage;
  }, [scheduleFromStage]);

  /* Mount sync: reduced motion -> settled moonlit bouquet immediately */
  useIsomorphicLayoutEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const applyReduced = (matches: boolean) => {
      reducedMotionRef.current = matches;
      setReducedMotion(matches);
      if (matches) {
        clearTimers();
        autoPlayRef.current = false;
        setAutoPlay(false);
        setBouquetInstant(true);
        setHasBloomed(true);
        enterStage("bouquet");
      }
    };

    applyReduced(mq.matches);

    const onChange = (e: MediaQueryListEvent) => applyReduced(e.matches);
    mq.addEventListener("change", onChange);

    return () => {
      mq.removeEventListener("change", onChange);
      clearTimers();
    };
  }, [clearTimers, enterStage]);

  /* Loader fill progress + auto-advance to bouquet on completion */
  useIsomorphicLayoutEffect(() => {
    if (stage !== "loading") return;

    if (reducedMotionRef.current) {
      setBouquetInstant(true);
      setHasBloomed(true);
      enterStage("bouquet");
      return;
    }

    fillProgress.set(0);
    setProgress(0);
    const unsubscribe = fillProgress.on("change", (v) => {
      setProgress(Math.round(v));
    });
    const controls = animate(fillProgress, 100, {
      duration: BAR_DURATION_S,
      delay: BAR_DELAY_S,
      ease: EASE_BAR,
    });

    const timer = setTimeout(() => {
      if (reducedMotionRef.current) return;
      setBouquetInstant(false);
      setGrowthKey((k) => k + 1);
      enterStage("bouquet");
      if (autoPlayRef.current) {
        scheduleFromStageRef.current("bouquet");
      }
    }, LOADER_TO_BOUQUET_MS);

    return () => {
      clearTimeout(timer);
      unsubscribe();
      controls.stop();
    };
  }, [stage, loaderCycle, enterStage, fillProgress]);

  /* Status pill reporting for gallery card */
  useEffect(() => {
    statusCallbackRef.current?.(STATUS_BY_STAGE[stage]);
  }, [stage]);

  /* ------------------------------ User actions ------------------------------ */

  const handleReplay = useCallback(() => {
    if (reducedMotionRef.current) {
      clearTimers();
      pauseAutoPlay();
      setBouquetInstant(true);
      setHasBloomed(true);
      enterStage("bouquet");
      return;
    }
    autoPlayRef.current = true;
    setAutoPlay(true);
    startLoaderPhase();
  }, [clearTimers, enterStage, pauseAutoPlay, startLoaderPhase]);

  const handleAutoPlayToggle = useCallback(() => {
    if (autoPlayRef.current) {
      clearTimers();
      pauseAutoPlay();
      return;
    }
    autoPlayRef.current = true;
    setAutoPlay(true);
    const current = stageRef.current;
    if (!reducedMotionRef.current) {
      scheduleFromStage(current);
    }
  }, [clearTimers, pauseAutoPlay, scheduleFromStage]);

  const handleOpenLetterDirect = useCallback(() => {
    clearTimers();
    pauseAutoPlay();
    const fromNotGrown =
      stageRef.current === "loading" || stageRef.current === "inbox";
    if (fromNotGrown) {
      setBouquetInstant(true);
      setGrowthKey((k) => k + 1);
    }
    setHasBloomed(true);
    enterStage("letter");
  }, [clearTimers, enterStage, pauseAutoPlay]);

  const handleShowBouquet = useCallback(() => {
    clearTimers();
    pauseAutoPlay();
    enterStage("bouquet");
  }, [clearTimers, enterStage, pauseAutoPlay]);

  const handleLetterControlToggle = useCallback(() => {
    if (stageRef.current === "letter") {
      handleShowBouquet();
    } else {
      handleOpenLetterDirect();
    }
  }, [handleOpenLetterDirect, handleShowBouquet]);

  const handleMiniFlowerClick = useCallback(() => {
    clearTimers();
    pauseAutoPlay();
    const current = stageRef.current;
    if (current === "letter") {
      enterStage("bouquet");
      return;
    }
    if (current === "blossom") {
      enterStage("letter");
      return;
    }
    if (reducedMotionRef.current) {
      setHasBloomed(true);
      enterStage("letter");
      return;
    }
    if (current === "bouquet") {
      enterStage("blossom");
      return;
    }
    // Fallback from inbox/loading via badge (not rendered there)
    handleOpenLetterDirect();
  }, [
    clearTimers,
    enterStage,
    handleOpenLetterDirect,
    pauseAutoPlay,
  ]);

  const handleCloseLetter = useCallback(() => {
    clearTimers();
    pauseAutoPlay();
    enterStage("bouquet");
  }, [clearTimers, enterStage, pauseAutoPlay]);

  const handleCardClick = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      e.stopPropagation();
      handleCloseLetter();
    },
    [handleCloseLetter],
  );

  const handleCardKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleCloseLetter();
      }
    },
    [handleCloseLetter],
  );

  const handleChatIntro = useCallback(() => {
    clearTimers();
    setInboxRipple(false);
    setInboxCycle((c) => c + 1);
    enterStage("inbox");
    if (autoPlayRef.current && !reducedMotionRef.current) {
      scheduleFromStage("inbox");
    }
  }, [clearTimers, enterStage, scheduleFromStage]);

  const handleAttachmentClick = useCallback(() => {
    setInboxRipple(true);
    autoPlayRef.current = true;
    setAutoPlay(true);
    startLoaderPhase();
  }, [startLoaderPhase]);

  /* ------------------------------ Render parts ------------------------------ */

  const showBouquetLayer =
    stage === "bouquet" || stage === "blossom" || stage === "letter";
  const showMiniFlower = showBouquetLayer;

  const stageCard = (
    <div
      data-testid="fm-stage"
      data-stage={stage}
      data-reduced-motion={reducedMotion ? "true" : "false"}
      className="relative h-[490px] min-h-[460px] w-full overflow-hidden rounded-3xl border border-white/15 sm:h-[500px]"
      style={{
        background: "linear-gradient(180deg, #000000 0%, #0C0518 100%)",
        boxShadow:
          "0 0 0 1px rgba(192,132,252,0.14), 0 24px 60px -18px rgba(124,58,237,0.34), 0 10px 28px -12px rgba(76,29,149,0.28)",
      }}
    >
      {/* Reduced-motion pre-hydration guard: never flash loader/chat intro before layout effect settles bouquet */}
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          [data-testid="fm-loader"],
          [data-testid="fm-inbox"] {
            visibility: hidden !important;
            opacity: 0 !important;
            transition: none !important;
            animation: none !important;
          }
        }
      `}</style>
      <AnimatePresence>
        {/* Persistent moonlit bouquet base — mounted once per growth run, stays settled beneath overlays */}
        {hasBloomed && (
          <motion.div
            key="bouquet-base"
            data-testid="fm-bouquet-layer"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{
              opacity: showBouquetLayer ? 1 : 0,
              filter:
                stage === "blossom"
                  ? "brightness(0.7) blur(2px) saturate(0.85)"
                  : stage === "letter"
                    ? "brightness(0.6) blur(3px) saturate(0.6)"
                    : "brightness(1) blur(0px) saturate(1)",
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.45,
              ease: "easeOut",
            }}
            className="absolute inset-0 z-0"
            style={{ pointerEvents: stage === "bouquet" ? "auto" : "none" }}
          >
            <BouquetScene
              key={growthKey}
              idPrefix={`${idPrefix}-bq`}
              instant={bouquetInstant || reducedMotion}
              reducedMotion={reducedMotion}
              headingLine1={COPY.headingLine1}
              headingLine2={COPY.headingLine2}
            />
          </motion.div>
        )}

        {/* Stage 0: Inbox chat attachment opener */}
        {stage === "inbox" && (
          <motion.div
            key="inbox"
            data-testid="fm-inbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.28 }}
            className="absolute inset-0 z-20 flex flex-col bg-[#0B141A]"
          >
            {/* Slim chat header */}
            <div className="flex h-14 shrink-0 items-center gap-3 border-b border-white/5 bg-[#1F2C34] px-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2B1A42]">
                <FivePetalFlower
                  idPrefix={`${idPrefix}-avatar`}
                  className="h-6 w-6"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-[#E9EDEF]">
                  {COPY.chatName}
                </p>
                <p className="text-[11px] text-[#8696A0]">{COPY.chatStatus}</p>
              </div>
              <Heart
                size={16}
                className="text-[#8696A0]"
                aria-hidden="true"
              />
            </div>

            {/* Thread body */}
            <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-6">
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.35]"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(134,150,160,0.12) 1px, transparent 1px)",
                  backgroundSize: "22px 22px",
                }}
              />

              <div
                data-testid="fm-inbox-date"
                className="relative mb-5 rounded-lg bg-[#182229] px-3 py-1 text-[11px] font-medium text-[#E9EDEF] shadow-sm"
              >
                {COPY.chatDate}
              </div>

              <div className="relative flex w-full max-w-[330px] justify-end">
                <motion.div
                  data-testid="fm-inbox-bubble"
                  initial={reducedMotion ? false : { scale: 0.94, opacity: 0, y: 8 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  transition={{ duration: 0.32, ease: EASE_GROW }}
                  className="relative w-full max-w-[292px] rounded-2xl rounded-tr-md bg-[#005C4B] p-2.5 shadow-[0_6px_20px_rgba(0,0,0,0.38)]"
                >
                  <button
                    type="button"
                    data-testid="fm-inbox-card"
                    onClick={handleAttachmentClick}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-xl bg-[#1F2E35]/95 p-3 text-left transition-colors hover:bg-[#283942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C084FC]/60"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#C084FC]/15 text-[#D8B4FE]">
                      <FileCode2 size={22} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        data-testid="fm-attachment-name"
                        className="block truncate text-[13.5px] font-semibold text-[#E9EDEF]"
                      >
                        {COPY.attachmentName}
                      </span>
                      <span
                        data-testid="fm-attachment-meta"
                        className="mt-0.5 block text-[11.5px] text-[#A7B4BC]"
                      >
                        {COPY.attachmentMeta}
                      </span>
                    </span>
                    <span
                      data-testid="fm-attachment-download"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#8696A0]/45 text-[#D1D7DB]"
                    >
                      <Download size={15} aria-hidden="true" />
                    </span>
                  </button>

                  <div className="mt-1.5 flex items-center justify-end gap-1 px-1">
                    <span
                      data-testid="fm-inbox-time"
                      className="text-[10.5px] text-[#C4CED4]"
                    >
                      {COPY.inboxTime}
                    </span>
                    <CheckCheck
                      size={14}
                      className="text-[#53BDEB]"
                      aria-label="Read"
                    />
                  </div>

                  {/* Simulated cursor click ripple */}
                  <AnimatePresence>
                    {inboxRipple && (
                      <motion.span
                        key={inboxCycle}
                        data-testid="fm-inbox-ripple"
                        className="pointer-events-none absolute left-1/2 top-1/2 h-14 w-14 -ml-7 -mt-7 rounded-full border-2 border-[#C084FC] bg-[#C084FC]/20"
                        initial={{ scale: 0.2, opacity: 0.95 }}
                        animate={{ scale: 1.9, opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: reducedMotion ? 0 : 0.55, ease: "easeOut" }}
                      />
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>

              {/* Simulated pointer cursor drifting onto attachment */}
              {autoPlay && !reducedMotion && (
                <motion.div
                  key={`cursor-${inboxCycle}`}
                  className="pointer-events-none absolute z-10"
                  initial={{ left: "88%", top: "82%", opacity: 0 }}
                  animate={{
                    left: ["88%", "64%"],
                    top: ["82%", "50%"],
                    opacity: [0, 1, 1],
                  }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                >
                  <svg width="22" height="28" viewBox="0 0 22 28" aria-hidden="true">
                    <path
                      d="M2 2 L2 22 L8 17 L12 25 L16 23 L12 15 L20 15 Z"
                      fill="#FFFFFF"
                      stroke="#0B141A"
                      strokeWidth="1.6"
                    />
                  </svg>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}

        {/* Stage 1: Flower progress loader */}
        {stage === "loading" && (
          <motion.div
            key="loading"
            data-testid="fm-loader"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.3, ease: "easeInOut" }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#000000] px-6"
          >
            <motion.div
              data-testid="fm-loader-heading"
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.4, ease: "easeOut" }}
              className="text-center"
              style={{ fontFamily: SERIF_FONT }}
            >
              <p
                data-testid="fm-loader-line-1"
                className="text-[22px] leading-snug sm:text-[28px]"
                style={{
                  color: "#C084FC",
                  textShadow:
                    "0 0 18px rgba(192,132,252,0.65), 0 0 40px rgba(168,85,247,0.35)",
                }}
              >
                {COPY.loadingLine1}
              </p>
              <p
                data-testid="fm-loader-line-2"
                className="mt-1.5 text-[26px] leading-snug font-semibold sm:text-[32px]"
                style={{
                  color: "#C084FC",
                  textShadow:
                    "0 0 20px rgba(192,132,252,0.75), 0 0 44px rgba(168,85,247,0.42)",
                }}
              >
                {COPY.loadingLine2}
              </p>
            </motion.div>

            <div
              data-testid="fm-loader-track"
              className="relative mt-10 h-2 w-[236px] rounded-full bg-[#1D1030] shadow-[inset_0_0_0_1px_rgba(192,132,252,0.2)] sm:w-[284px]"
            >
              <motion.div
                data-testid="fm-loader-fill"
                className="absolute top-0 bottom-0 left-0 rounded-full"
                style={{
                  width: fillWidth,
                  backgroundImage:
                    "linear-gradient(90deg, #9333EA 0%, #C084FC 100%)",
                  boxShadow: "0 0 16px rgba(192,132,252,0.55)",
                }}
              >
                <div className="pointer-events-none absolute top-1/2 left-full -mt-[15px] -ml-[15px]">
                  <motion.div
                    data-testid="fm-loader-flower"
                    animate={{ rotate: reducedMotion ? 0 : [0, 360] }}
                    transition={{
                      duration: 2.4,
                      repeat: reducedMotion ? 0 : Infinity,
                      ease: "linear",
                    }}
                  >
                    <FivePetalFlower
                      idPrefix={`${idPrefix}-loader`}
                      className="h-[30px] w-[30px]"
                      glow
                    />
                  </motion.div>
                </div>
              </motion.div>
            </div>

            <div
              data-testid="fm-loader-pct"
              className="mt-5 font-mono text-xl font-semibold tabular-nums sm:text-2xl"
              style={{
                color: "#E9D5FF",
                textShadow:
                  "0 0 16px rgba(192,132,252,0.7), 0 0 32px rgba(168,85,247,0.4)",
              }}
            >
              {progress}%
            </div>
          </motion.div>
        )}

        {/* Stage 3: Blossom focal wipe */}
        {stage === "blossom" && (
          <motion.div
            key="blossom"
            data-testid="fm-blossom-layer"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 1 }}
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
          >
            <motion.div
              data-testid="fm-blossom-wash"
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(248,246,255,0.68) 0%, rgba(226,222,238,0.52) 34%, rgba(160,150,185,0.32) 66%, rgba(18,10,34,0.36) 100%)",
                backdropFilter: "blur(3px)",
                WebkitBackdropFilter: "blur(3px)",
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.32, ease: "easeOut" }}
            />
            <motion.div
              data-testid="fm-blossom-flower"
              className="relative"
              initial={{ scale: 0.25, rotate: -18, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{
                scale: 0.5,
                opacity: 0,
                transition: { duration: 0.26, ease: [0.4, 0, 1, 1] },
              }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 240, damping: 20 }
              }
            >
              <FivePetalFlower
                idPrefix={`${idPrefix}-blossom`}
                className="h-[168px] w-[168px] sm:h-[198px] sm:w-[198px]"
                glow
              />
            </motion.div>
          </motion.div>
        )}

        {/* Stage 4: Keepsake For You letter card */}
        {stage === "letter" && (
          <motion.div
            key="letter"
            data-testid="fm-letter-layer"
            className="absolute inset-0 z-30 flex items-center justify-center pb-[44px] sm:pb-0"
          >
            <motion.div
              data-testid="fm-letter-backdrop"
              onClick={handleCloseLetter}
              className="absolute inset-0 cursor-pointer"
              style={{
                background:
                  "radial-gradient(circle at 50% 48%, rgba(246,241,255,0.78) 0%, rgba(220,210,244,0.58) 30%, rgba(96,80,138,0.42) 62%, rgba(10,4,24,0.58) 100%)",
                backdropFilter: "blur(5px)",
                WebkitBackdropFilter: "blur(5px)",
              }}
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={
                reducedMotion
                  ? { opacity: 1, transition: { duration: 0 } }
                  : { opacity: 0 }
              }
              transition={{ duration: reducedMotion ? 0 : 0.35, ease: "easeOut" }}
            >
              <div className="absolute left-1/2 top-1/2 h-[380px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/25 blur-2xl" />
            </motion.div>

            <motion.div
              data-testid="fm-letter-card"
              role="button"
              tabIndex={0}
              aria-label="Close For You card"
              title="For You"
              onClick={handleCardClick}
              onKeyDown={handleCardKeyDown}
              initial={
                reducedMotion ? false : { scale: 0.7, opacity: 0, y: 18 }
              }
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={
                reducedMotion
                  ? { opacity: 1, transition: { duration: 0 } }
                  : {
                      scale: 0.35,
                      opacity: 0,
                      transition: { duration: 0.4, ease: EASE_CARD_EXIT },
                    }
              }
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.42, ease: EASE_CARD }
              }
              className="relative z-10 flex h-[404px] w-[264px] cursor-pointer flex-col items-center overflow-hidden rounded-2xl border-[8px] border-white select-none sm:h-[418px] sm:w-[282px]"
              style={{
                background:
                  "linear-gradient(180deg, #1B053B 0%, #31106B 48%, #4C1D95 100%)",
                boxShadow:
                  "0 24px 60px -12px rgba(27,5,59,0.65), 0 0 50px rgba(168,85,247,0.35)",
              }}
            >
              {/* Twinkling starry bokeh inside royal-violet interior */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {CARD_BOKEH.map((b) => (
                  <motion.span
                    key={b.id}
                    className="absolute rounded-full bg-[#F3E8FF]"
                    style={{
                      left: `${b.left}%`,
                      top: `${b.top}%`,
                      width: b.size,
                      height: b.size,
                      filter: b.size > 6 ? "blur(1.5px)" : undefined,
                      boxShadow: "0 0 8px rgba(233,213,255,0.65)",
                    }}
                    animate={{
                      opacity: reducedMotion ? b.base : [0.15, 0.9, 0.15],
                    }}
                    transition={{
                      duration: reducedMotion ? 0 : b.dur,
                      repeat: reducedMotion ? 0 : Infinity,
                      delay: reducedMotion ? 0 : b.delay,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </div>

              {/* Floral + butterfly corner ornaments framing the card corners */}
              <div className="pointer-events-none absolute inset-0 z-10">
                <CornerFloralAccent
                  idPrefix={`${idPrefix}-ctl`}
                  reducedMotion={reducedMotion}
                  side="tl"
                />
                <CornerFloralAccent
                  idPrefix={`${idPrefix}-ctr`}
                  reducedMotion={reducedMotion}
                  side="tr"
                />
              </div>

              {/* Upper half: soft white arched glow + purple/lilac blossom cluster */}
              <div className="relative h-[162px] w-full shrink-0">
                <div
                  className="pointer-events-none absolute left-1/2 top-1.5 h-[172px] w-[214px] -translate-x-1/2 rounded-t-full"
                  style={{
                    background:
                      "radial-gradient(ellipse at 50% 72%, rgba(255,255,255,0.62) 0%, rgba(233,213,255,0.34) 44%, rgba(255,255,255,0) 72%)",
                  }}
                />
                <div className="pointer-events-none absolute left-1/2 top-2.5 h-[162px] w-[196px] -translate-x-1/2 rounded-t-full border border-white/20" />
                <LetterFloralCluster idPrefix={`${idPrefix}-cluster`} />
              </div>

              {/* Center band: edge-to-edge glossy magenta-purple satin ribbon + tied bow */}
              <div
                data-testid="fm-letter-ribbon"
                className="relative z-20 -mt-3 h-[60px] w-full shrink-0 border-y border-[#F5D0FE]/25"
                style={{
                  background:
                    "linear-gradient(180deg, #F0ABFC 0%, #D946EF 10%, #B517A8 28%, #86198F 58%, #701A75 86%, #A21CAF 100%)",
                }}
              >
                <div className="pointer-events-none absolute inset-x-0 top-[20%] h-[18%] bg-white/25 blur-[1.5px]" />
                <div className="pointer-events-none absolute inset-x-0 bottom-[16%] h-[12%] bg-[#4A044E]/25" />
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[56%]">
                  <svg
                    data-testid="fm-letter-bow"
                    viewBox="-76 -38 152 92"
                    className="h-[78px] w-[124px] overflow-visible"
                    style={{
                      filter: "drop-shadow(0 6px 12px rgba(74,4,78,0.45))",
                    }}
                    aria-hidden="true"
                  >
                    <SatinBowArtwork
                      idPrefix={`${idPrefix}-lbox`}
                      palette="magenta"
                    />
                  </svg>
                </div>
              </div>

              {/* Copy stack */}
              <div className="relative z-10 flex w-full flex-1 flex-col items-center px-2.5 pt-3.5 pb-4 text-center">
                <p
                  data-testid="fm-letter-greeting"
                  className="text-[27px] leading-none font-bold italic sm:text-[30px]"
                  style={{
                    fontFamily: SERIF_FONT,
                    color: "#F5D0FE",
                    textShadow: "0 2px 14px rgba(232,121,249,0.4)",
                  }}
                >
                  {COPY.letterTo}
                </p>

                <div className="mt-[18px] flex flex-col items-center">
                  <p
                    data-testid="fm-letter-body"
                    className="text-[12.5px] leading-[1.5] font-medium text-white sm:text-[13.5px]"
                    style={{
                      textShadow: "0 1px 8px rgba(27,5,59,0.5)",
                    }}
                  >
                    <span
                      data-testid="fm-letter-line-1"
                      className="block whitespace-nowrap"
                    >
                      {COPY.letterLine1}
                    </span>
                    <span
                      data-testid="fm-letter-line-2"
                      className="mt-1 block whitespace-nowrap"
                    >
                      {COPY.letterLine2}
                    </span>
                  </p>
                </div>

                <div className="mt-auto flex flex-col items-center gap-2.5">
                  <div className="flex items-center justify-center gap-2 text-[#F0ABFC]/70">
                    <span className="h-px w-6 bg-gradient-to-r from-transparent to-[#F0ABFC]/60" />
                    <Heart size={9} fill="currentColor" aria-hidden="true" />
                    <span className="h-px w-6 bg-gradient-to-l from-transparent to-[#F0ABFC]/60" />
                  </div>
                  <p
                    data-testid="fm-letter-signoff"
                    className="text-[23px] leading-none font-bold italic sm:text-[26px]"
                    style={{
                      fontFamily: SERIF_FONT,
                      color: "#F5D0FE",
                      textShadow: "0 2px 14px rgba(232,121,249,0.4)",
                    }}
                  >
                    {COPY.letterSignoff}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Mini purple flower toggle badge (bouquet / blossom / letter) */}
        {showMiniFlower && (
          <motion.button
            key="mini-flower"
            type="button"
            data-testid="fm-mini-flower"
            aria-label={stage === "letter" ? "Show bouquet" : "Open letter"}
            onClick={handleMiniFlowerClick}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            whileTap={reducedMotion ? undefined : { scale: 0.9 }}
            transition={{ duration: reducedMotion ? 0 : 0.25 }}
            className="absolute right-3.5 bottom-3.5 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#C084FC]/45 bg-[#1B0B2E]/80 shadow-[0_0_26px_rgba(192,132,252,0.42)] backdrop-blur-md transition-colors hover:bg-[#2A1347]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C084FC] sm:right-4 sm:bottom-4"
          >
            <motion.div
              key={`badge-${stage}`}
              initial={reducedMotion ? false : { scale: 0.72, rotate: -28 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 260, damping: 18 }
              }
            >
              <FivePetalFlower
                idPrefix={`${idPrefix}-badge-${stage}`}
                className="h-8 w-8"
              />
            </motion.div>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );

  /* Detached frosted control pill dock */
  const controlBtnSize = compact
    ? "gap-1.5 px-2.5 py-1.5 text-[11px]"
    : "gap-1 px-[5px] py-2 text-[10.5px] leading-none sm:gap-1.5 sm:px-2.5 sm:text-xs";

  const controlDock = (
    <div
      data-testid="fm-control-dock"
      className="mt-4 flex flex-wrap items-center justify-center gap-1 rounded-full border border-violet-200/85 bg-white/85 p-1.5 shadow-[0_12px_32px_rgba(124,58,237,0.13)] backdrop-blur-md sm:gap-1.5 sm:p-2"
      style={{ colorScheme: "light" }}
    >
      <button
        type="button"
        data-control="replay"
        onClick={handleReplay}
        className={`inline-flex shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full font-semibold text-slate-700 transition-colors hover:bg-violet-50 hover:text-[#6D28D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9333EA]/40 ${controlBtnSize}`}
      >
        <RotateCcw size={compact ? 13 : 11} aria-hidden="true" />
        Replay
      </button>

      <button
        type="button"
        data-control="autoplay"
        aria-pressed={autoPlay}
        onClick={handleAutoPlayToggle}
        className={`inline-flex shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9333EA]/40 ${controlBtnSize} ${
          autoPlay
            ? "bg-[#F3E8FF] text-[#6D28D9] shadow-[inset_0_0_0_1px_rgba(168,85,247,0.28)]"
            : "text-slate-700 hover:bg-violet-50 hover:text-[#6D28D9]"
        }`}
      >
        <Sparkles size={compact ? 13 : 11} aria-hidden="true" />
        Auto-play
      </button>

      <button
        type="button"
        data-control="letter-toggle"
        aria-pressed={stage === "letter"}
        onClick={handleLetterControlToggle}
        className={`inline-flex shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9333EA]/40 ${controlBtnSize} ${
          stage === "letter"
            ? "bg-[#F3E8FF] text-[#6D28D9] shadow-[inset_0_0_0_1px_rgba(168,85,247,0.28)]"
            : "text-slate-700 hover:bg-violet-50 hover:text-[#6D28D9]"
        }`}
      >
        <Mail size={compact ? 13 : 11} aria-hidden="true" />
        {stage === "letter" ? "Show bouquet" : "Open letter"}
      </button>

      <button
        type="button"
        data-control="chat-intro"
        aria-pressed={stage === "inbox"}
        onClick={handleChatIntro}
        className={`inline-flex shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9333EA]/40 ${controlBtnSize} ${
          stage === "inbox"
            ? "bg-[#F3E8FF] text-[#6D28D9] shadow-[inset_0_0_0_1px_rgba(168,85,247,0.28)]"
            : "text-slate-700 hover:bg-violet-50 hover:text-[#6D28D9]"
        }`}
      >
        <MessageCircle size={compact ? 13 : 11} aria-hidden="true" />
        Chat intro
      </button>
    </div>
  );

  /* ------------------------ Compact (gallery card frame) -------------------- */

  const compactOuterRef = useRef<HTMLDivElement>(null);
  const compactInnerRef = useRef<HTMLDivElement>(null);
  const [compactMetrics, setCompactMetrics] = useState({
    cw: 480,
    ch: 360,
    natH: 580,
  });

  useIsomorphicLayoutEffect(() => {
    if (!compact) return;
    const outer = compactOuterRef.current;
    const inner = compactInnerRef.current;
    if (!outer || !inner) return;
    const read = () => {
      const rect = outer.getBoundingClientRect();
      setCompactMetrics({
        cw: rect.width || 480,
        ch: rect.height || 360,
        natH: inner.offsetHeight || 580,
      });
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(outer);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [compact]);

  if (compact) {
    const baseWidth = 600;
    const naturalHeight = compactMetrics.natH || 580;
    const scale = Math.max(
      0.2,
      Math.min(
        1,
        (compactMetrics.cw - 12) / baseWidth,
        (compactMetrics.ch - 12) / naturalHeight,
      ),
    );
    return (
      <div
        ref={compactOuterRef}
        data-testid="fm-compact-root"
        data-stage={stage}
        data-reduced-motion={reducedMotion ? "true" : "false"}
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
      >
        <div
          className="relative flex-shrink-0"
          style={{ width: baseWidth * scale, height: naturalHeight * scale }}
        >
          <div
            ref={compactInnerRef}
            data-testid="fm-compact-inner"
            className="absolute top-0 left-0"
            style={{
              width: baseWidth,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          >
            {stageCard}
            {controlDock}
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------ Standalone -------------------------------- */

  return (
    <div
      data-testid="fm-demo-root"
      data-stage={stage}
      data-auto-play={autoPlay ? "true" : "false"}
      data-reduced-motion={reducedMotion ? "true" : "false"}
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-3 py-14 sm:px-6 sm:py-12"
      style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
    >
      <div className="relative z-10 mb-6 w-full text-center sm:mb-7">
        <p
          data-testid="fm-eyebrow"
          className="text-[10px] font-bold tracking-[0.3em] text-[#7C3AED] uppercase sm:text-[11px]"
        >
          SEASONAL · GREETING
        </p>
        <h1
          data-testid="fm-title"
          className="mt-2 bg-clip-text text-[34px] leading-tight font-extrabold tracking-tight text-transparent sm:text-5xl"
          style={{
            backgroundImage:
              "linear-gradient(90deg, #6D28D9 0%, #9333EA 38%, #A855F7 70%, #C084FC 100%)",
            WebkitBackgroundClip: "text",
          }}
        >
          Flores Moradas
        </h1>
        <p
          data-testid="fm-subtitle"
          className="mt-2.5 whitespace-nowrap text-slate-600"
          style={{ fontSize: "clamp(9.5px, 2.72vw, 15px)" }}
        >
          From a flower-tracked loader to a blooming bouquet and keepsake card.
        </p>
      </div>

      <div className="relative z-10 w-full max-w-[720px]">
        {stageCard}
        {controlDock}
      </div>
    </div>
  );
}
