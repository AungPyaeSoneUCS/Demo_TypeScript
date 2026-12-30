"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Copy,
  Globe,
  Heart,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";

export type CssShadowsDemoProps = {
  onStatusChange?: (status: string) => void;
  compact?: boolean;
  autoPlay?: boolean;
};

type PresetId =
  | "box vs drop"
  | "offset"
  | "blur"
  | "spread"
  | "inset"
  | "text-shadow"
  | "layers"
  | "glow";

type TokenTone = "selector" | "prop" | "value" | "punct" | "plain";

type CodeToken = {
  text: string;
  tone: TokenTone;
};

type CodeLine = {
  tokens: CodeToken[];
  highlight: boolean;
};

type PresetSpec = {
  id: PresetId;
  subtitle: string;
  selector: string;
  prop: string;
  target: string;
  htmlTag: "img" | "div";
  boxShadow: string;
  textShadow: string;
  counterText: string;
  codeLines: CodeLine[];
  codeText: string;
};

/* Auto-tour: 8 presets x 2.375s = exact 19.0s loop */
const STEP_MS = 2375;

const SHADOW_TRANSITION =
  "box-shadow 0.45s cubic-bezier(0.22, 1, 0.36, 1), text-shadow 0.45s cubic-bezier(0.22, 1, 0.36, 1), filter 0.45s cubic-bezier(0.22, 1, 0.36, 1)";

function makeDeclLine(
  prop: string,
  value: string,
  selector?: string,
): CodeLine {
  if (selector) {
    return {
      highlight: true,
      tokens: [
        { text: selector, tone: "selector" },
        { text: " { ", tone: "punct" },
        { text: prop, tone: "prop" },
        { text: ": ", tone: "punct" },
        { text: value, tone: "value" },
        { text: "; }", tone: "punct" },
      ],
    };
  }
  return {
    highlight: true,
    tokens: [
      { text: prop, tone: "prop" },
      { text: ": ", tone: "punct" },
      { text: value, tone: "value" },
      { text: ";", tone: "punct" },
    ],
  };
}

const codeTextOf = (lines: CodeLine[]) =>
  lines.map((line) => line.tokens.map((t) => t.text).join("")).join("\n");

type RawPreset = Omit<PresetSpec, "codeText">;

const RAW_PRESETS: RawPreset[] = [
  {
    id: "box vs drop",
    subtitle: "drop-shadow follows the real shape.",
    selector: "img.drop",
    prop: "filter",
    target: "img.drop filter",
    htmlTag: "img",
    boxShadow: "none",
    textShadow: "none",
    counterText: "2 / 8 shadows",
    codeLines: [
      makeDeclLine("box-shadow", "6px 6px 0 #605dff", ".box"),
      makeDeclLine("filter", "drop-shadow(6px 6px 0 #605dff)", ".drop"),
    ],
  },
  {
    id: "offset",
    subtitle: "Two numbers move it right and down.",
    selector: "div.card",
    prop: "box-shadow",
    target: "div.card box-shadow",
    htmlTag: "div",
    boxShadow: "6px 6px 0 #605dff",
    textShadow: "none",
    counterText: "2 / 8 shadows",
    codeLines: [makeDeclLine("box-shadow", "6px 6px 0 #605dff")],
  },
  {
    id: "blur",
    subtitle: "A third number blurs the edge.",
    selector: "div.card",
    prop: "box-shadow",
    target: "div.card box-shadow",
    htmlTag: "div",
    boxShadow: "0 10px 30px rgba(0,0,0,.3)",
    textShadow: "none",
    counterText: "3 / 8 shadows",
    codeLines: [makeDeclLine("box-shadow", "0 10px 30px rgba(0,0,0,.3)")],
  },
  {
    id: "spread",
    subtitle: "A fourth grows it into a ring.",
    selector: "div.card",
    prop: "box-shadow",
    target: "div.card box-shadow",
    htmlTag: "div",
    boxShadow: "0 0 0 6px rgba(96,93,255,.4)",
    textShadow: "none",
    counterText: "4 / 8 shadows",
    codeLines: [makeDeclLine("box-shadow", "0 0 0 6px rgba(96,93,255,.4)")],
  },
  {
    id: "inset",
    subtitle: "inset puts it inside the box.",
    selector: "div.card",
    prop: "box-shadow",
    target: "div.card box-shadow",
    htmlTag: "div",
    boxShadow: "inset 0 4px 12px rgba(0,0,0,.3)",
    textShadow: "none",
    counterText: "5 / 8 shadows",
    codeLines: [makeDeclLine("box-shadow", "inset 0 4px 12px rgba(0,0,0,.3)")],
  },
  {
    id: "text-shadow",
    subtitle: "text-shadow does it for text.",
    selector: "span.price",
    prop: "text-shadow",
    target: "span.price text-shadow",
    htmlTag: "div",
    boxShadow: "none",
    textShadow: "3px 3px 0 #ec4899",
    counterText: "6 / 8 shadows",
    codeLines: [makeDeclLine("text-shadow", "3px 3px 0 #ec4899", ".price")],
  },
  {
    id: "layers",
    subtitle: "Stack a few for a real lift.",
    selector: "div.card",
    prop: "box-shadow",
    target: "div.card box-shadow",
    htmlTag: "div",
    boxShadow:
      "0 1px 2px rgba(0,0,0,.15), 0 4px 8px rgba(0,0,0,.15), 0 16px 32px rgba(0,0,0,.22)",
    textShadow: "none",
    counterText: "7 / 8 shadows",
    codeLines: [
      {
        highlight: true,
        tokens: [
          { text: "box-shadow", tone: "prop" },
          { text: ":", tone: "punct" },
        ],
      },
      {
        highlight: true,
        tokens: [
          { text: "  0 1px 2px rgba(0,0,0,.15)", tone: "value" },
          { text: ",", tone: "punct" },
        ],
      },
      {
        highlight: true,
        tokens: [
          { text: "  0 4px 8px rgba(0,0,0,.15)", tone: "value" },
          { text: ",", tone: "punct" },
        ],
      },
      {
        highlight: true,
        tokens: [
          { text: "  0 16px 32px rgba(0,0,0,.22)", tone: "value" },
          { text: ";", tone: "punct" },
        ],
      },
    ],
  },
  {
    id: "glow",
    subtitle: "A bright colour makes it glow.",
    selector: "div.card",
    prop: "box-shadow",
    target: "div.card box-shadow",
    htmlTag: "div",
    boxShadow: "0 0 24px 4px #ad63f6",
    textShadow: "none",
    counterText: "8 / 8 shadows",
    codeLines: [makeDeclLine("box-shadow", "0 0 24px 4px #ad63f6")],
  },
];

const PRESETS: PresetSpec[] = RAW_PRESETS.map((p) => ({
  ...p,
  codeText: codeTextOf(p.codeLines),
}));

const LOOP_MS = PRESETS.length * STEP_MS;

const TONE_CLASSES: Record<TokenTone, string> = {
  selector: "text-[#6366F1] font-semibold",
  prop: "text-[#DB2777] font-semibold",
  value: "text-[#0D9488]",
  punct: "text-slate-500",
  plain: "text-slate-700",
};

/* Seamless flat-top hexagonal lattice on #F5F4FD */
const HEX_PATTERN_BG = (() => {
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
    `<defs><clipPath id="hexclip-shadows"><rect width="${w}" height="${h}"/></clipPath></defs>` +
    `<g clip-path="url(#hexclip-shadows)" fill="none" stroke="#6D5EF3" stroke-opacity="0.075" stroke-width="1">` +
    polygons +
    `</g></svg>`;

  return {
    backgroundColor: "#F5F4FD",
    backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
  };
})();

const HEART_PATH =
  "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function PresetIcon({ id, size = 14 }: { id: PresetId; size?: number }) {
  switch (id) {
    case "box vs drop":
      return <Heart size={size} strokeWidth={2.4} />;
    case "offset":
      return <ArrowUpRight size={size + 1} strokeWidth={2.5} />;
    case "blur":
      return (
        <svg
          width={size + 1}
          height={size + 1}
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="shrink-0"
        >
          <circle cx="12" cy="12" r="9.5" fill="currentColor" opacity="0.14" />
          <circle cx="12" cy="12" r="7" fill="currentColor" opacity="0.28" />
          <circle cx="12" cy="12" r="4.5" fill="currentColor" opacity="0.55" />
          <circle cx="12" cy="12" r="2.4" fill="currentColor" />
        </svg>
      );
    case "spread":
      return (
        <svg
          width={size + 1}
          height={size + 1}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="4.5"
            stroke="currentColor"
            strokeWidth="1.8"
            opacity="0.45"
          />
          <rect x="7.5" y="7.5" width="9" height="9" rx="2" fill="currentColor" />
        </svg>
      );
    case "inset":
      return (
        <svg
          width={size + 1}
          height={size + 1}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect
            x="3.5"
            y="3.5"
            width="17"
            height="17"
            rx="3.5"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M7.5 7.5h9"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.65"
          />
          <path
            d="M8.5 10.5h7"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.3"
          />
        </svg>
      );
    case "text-shadow":
      return (
        <span className="font-serif text-[15px] font-bold leading-none">
          T
        </span>
      );
    case "layers":
      return <Layers size={size} strokeWidth={2.3} />;
    case "glow":
      return <Sparkles size={size} strokeWidth={2.3} />;
  }
}

/* Line highlight flag drives the soft sky-blue band on active declaration lines */

export default function CssShadowsDemo({
  onStatusChange,
  compact = false,
  autoPlay = true,
}: CssShadowsDemoProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [tourState, setTourState] = useState<"auto" | "paused" | "manual">(
    autoPlay ? "auto" : "paused",
  );
  const [cycleId, setCycleId] = useState(0);
  const [copied, setCopied] = useState(false);

  const statusCallbackRef = useRef(onStatusChange);
  statusCallbackRef.current = onStatusChange;
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    statusCallbackRef.current?.(
      tourState === "auto"
        ? "AUTO TOUR"
        : tourState === "paused"
          ? "PAUSED"
          : "MANUAL",
    );
  }, [tourState]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  /* ------------------------------ Auto-tour loop ---------------------------- */

  useEffect(() => {
    if (tourState !== "auto") return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    setActiveIndex(0);

    for (let i = 1; i < PRESETS.length; i++) {
      timers.push(setTimeout(() => setActiveIndex(i), i * STEP_MS));
    }

    // Wrap cleanly from glow back to box vs drop on an exact 19s loop
    timers.push(setTimeout(() => setCycleId((c) => c + 1), LOOP_MS));

    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [tourState, cycleId]);

  const handlePresetClick = (index: number) => {
    setTourState("manual");
    setActiveIndex(index);
  };

  const startFreshTour = () => {
    setActiveIndex(0);
    setTourState("auto");
    setCycleId((c) => c + 1);
  };

  const toggleAutoPlay = () => {
    if (tourState === "auto") {
      setTourState("paused");
    } else {
      startFreshTour();
    }
  };

  const preset = PRESETS[activeIndex];
  const isCompare = preset.id === "box vs drop";

  const handleCopyCss = async () => {
    const text = preset.codeText;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      try {
        const prevFocus = document.activeElement as HTMLElement | null;
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
        prevFocus?.focus?.();
        setCopied(true);
      } catch {
        return;
      }
    }
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 1600);
  };

  const fadeYTransition = { duration: 0.18, ease: "easeOut" as const };

  /* ------------------------------ Stage content ----------------------------- */

  const stageBlock = (
    <div
      data-testid="css-shadows-stage"
      data-preset={preset.id}
      className={`relative flex w-full items-center justify-center rounded-2xl bg-[#FCFBFF] ${
        compact ? "h-[150px]" : "h-[205px] sm:h-[228px]"
      }`}
    >
      {/* Faint radial dot texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(rgba(109, 94, 243, 0.08) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />
      <AnimatePresence mode="wait" initial={false}>
        {isCompare ? (
          <motion.div
            key="compare"
            data-stage-view="compare"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative z-10 flex items-center justify-center gap-7 sm:gap-12"
          >
            <div className="flex flex-col items-center gap-4 sm:gap-5">
              <div className="p-1.5">
                <svg
                  viewBox="0 0 24 24"
                  aria-label="Heart with box-shadow"
                  data-testid="css-shadows-heart-box"
                  className="box block h-[68px] w-[68px] rounded-none sm:h-[86px] sm:w-[86px]"
                  style={{
                    boxShadow: "6px 6px 0 #605dff",
                    transition: SHADOW_TRANSITION,
                  }}
                >
                  <path d={HEART_PATH} fill="#F43F5E" />
                </svg>
              </div>
              <span className="font-mono text-[11px] font-bold text-slate-800 sm:text-xs">
                box-shadow
              </span>
            </div>

            <div className="flex flex-col items-center gap-4 sm:gap-5">
              <div className="p-1.5">
                <svg
                  viewBox="0 0 24 24"
                  aria-label="Heart with drop-shadow filter"
                  data-testid="css-shadows-heart-drop"
                  className="drop block h-[68px] w-[68px] sm:h-[86px] sm:w-[86px]"
                  style={{
                    filter: "drop-shadow(6px 6px 0 #605dff)",
                    transition: SHADOW_TRANSITION,
                  }}
                >
                  <path d={HEART_PATH} fill="#F43F5E" />
                </svg>
              </div>
              <span className="font-mono text-[11px] font-bold text-slate-800 sm:text-xs">
                drop-shadow
              </span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="pricing"
            data-stage-view="pricing"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative z-10 flex items-center justify-center"
          >
            <div
              data-testid="css-shadows-pricing-card"
              className="card rounded-2xl border border-slate-100/90 bg-white px-7 py-5 text-center sm:px-9 sm:py-6"
              style={{
                boxShadow: preset.boxShadow,
                transition: SHADOW_TRANSITION,
              }}
            >
              <p className="text-[10px] font-semibold tracking-[0.2em] text-slate-400 uppercase sm:text-[11px]">
                PRO PLAN
              </p>
              <span
                data-testid="css-shadows-price"
                className="price mt-1.5 block text-3xl font-extrabold tracking-tight text-black sm:text-[34px]"
                style={{
                  textShadow: preset.textShadow,
                  transition: SHADOW_TRANSITION,
                }}
              >
                $9/mo
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  /* ---------------------------- Selector buttons ---------------------------- */

  const buttonPad = compact
    ? "px-2.5 py-1.5"
    : "px-2 py-2 sm:px-3 sm:py-2.5";

  const buttonInnerContent = (p: PresetSpec, white: boolean) => (
    <>
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md sm:h-7 sm:w-7 ${
          white
            ? "bg-white/20 text-white"
            : "bg-[#F1EEFE] text-[#6D5EF3]"
        }`}
      >
        <PresetIcon id={p.id} size={14} />
      </span>
      <span
        className={`whitespace-nowrap font-mono tracking-tight ${
          compact
            ? "text-[11.5px]"
            : "text-[10.5px] min-[400px]:text-[11.5px] sm:text-[12.5px]"
        } ${
          white ? "font-bold text-white" : "font-semibold text-slate-700"
        }`}
      >
        {p.id}
      </span>
    </>
  );

  const renderPresetButton = (p: PresetSpec) => {
    const logicalIndex = PRESETS.findIndex((item) => item.id === p.id);
    const isActive = logicalIndex === activeIndex;
    const sweepInner = (
      <div className="pointer-events-none flex h-full items-center gap-1.5 sm:gap-2">
        {buttonInnerContent(p, true)}
      </div>
    );

    return (
      <button
        key={p.id}
        type="button"
        data-preset={p.id}
        data-preset-index={logicalIndex}
        aria-pressed={isActive}
        onClick={() => handlePresetClick(logicalIndex)}
        className={`relative w-full cursor-pointer overflow-hidden rounded-xl border font-mono text-left transition-all duration-200 select-none ${buttonPad} ${
          isActive
            ? "border-[#6D5EF3] shadow-[0_0_0_3px_rgba(109,94,243,0.16),0_10px_24px_-10px_rgba(109,94,243,0.48)]"
            : "border-slate-200 bg-white font-medium shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-[#6D5EF3]/45 hover:bg-[#FBFAFF]"
        }`}
      >
        {/* Base layer */}
        <span className="flex items-center gap-1.5 sm:gap-2">
          {buttonInnerContent(p, false)}
        </span>

        {/* Active left-to-right #6D5EF3 sweep with crisp white text on filled region */}
        {isActive &&
          (tourState === "auto" ? (
            <motion.div
              key={`auto-${activeIndex}-${cycleId}`}
              data-fill-sweep={p.id}
              aria-hidden="true"
              initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
              animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
              transition={{ duration: STEP_MS / 1000, ease: "linear" }}
              className={`pointer-events-none absolute inset-0 bg-[#6D5EF3] ${buttonPad}`}
            >
              {sweepInner}
            </motion.div>
          ) : (
            <div
              key={`manual-${activeIndex}`}
              data-fill-sweep={p.id}
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 bg-[#6D5EF3] ${buttonPad}`}
            >
              {sweepInner}
            </div>
          ))}
      </button>
    );
  };

  /* ------------------------- Browser window card ---------------------------- */

  const browserCard = (
    <div
      data-testid="css-shadows-browser-card"
      className="w-full rounded-3xl border border-purple-100/80 bg-white text-slate-900"
      style={{
        boxShadow:
          "0 24px 64px -20px rgba(109, 94, 243, 0.22), 0 8px 24px -12px rgba(109, 94, 243, 0.12), 0 1px 2px rgba(109, 94, 243, 0.05)",
        colorScheme: "light",
      }}
    >
      {/* Top chrome bar */}
      <div
        className={`relative flex items-center border-b border-slate-100 ${
          compact ? "px-4 py-2" : "px-4 py-3 sm:px-5 sm:py-3.5"
        }`}
      >
        <div className="flex items-center gap-1.5" data-testid="css-shadows-traffic-lights">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        </div>
        <div className="mx-auto flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1 font-mono text-[11px] font-medium text-slate-500 sm:px-5 sm:text-xs">
          <Globe size={12} strokeWidth={2} className="text-slate-400" />
          <span>yoursite.com</span>
        </div>
        <div className="hidden w-12 sm:block" aria-hidden="true" />
      </div>

      {/* Live shadow stage */}
      <div className={compact ? "p-3 pb-2.5" : "p-3.5 pb-3 sm:p-5 sm:pb-3.5"}>
        {stageBlock}
      </div>

      {/* Property label & counter row */}
      <div
        className={`flex items-center justify-between gap-1.5 ${
          compact ? "px-3 pb-2.5" : "px-3.5 pb-3.5 sm:px-5 sm:pb-4"
        }`}
      >
        <div
          data-testid="css-shadows-prop-label"
          className={`flex min-w-0 items-center overflow-hidden rounded-lg border border-purple-100 bg-[#F4F2FE] font-mono whitespace-nowrap ${
            compact
              ? "px-2 py-0.5 text-[11px]"
              : "px-2 py-1 text-[10px] min-[400px]:text-[11px] sm:px-2.5 sm:text-xs"
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={preset.target}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
              transition={fadeYTransition}
              className="truncate"
            >
              <span className="font-semibold text-[#4F46E5]">
                {preset.selector}
              </span>{" "}
              <span className="font-semibold text-[#0D9488]">{preset.prop}</span>
            </motion.span>
          </AnimatePresence>
        </div>

        <div
          data-testid="css-shadows-counter"
          className={`shrink-0 rounded-full bg-[#6D5EF3] px-2.5 py-1 text-center font-mono font-bold whitespace-nowrap text-white shadow-[0_4px_12px_rgba(109,94,243,0.26)] ${
            compact ? "text-[11px]" : "text-[10px] sm:text-xs"
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={`${activeIndex}-${preset.counterText}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
              transition={fadeYTransition}
              className="block"
            >
              {preset.counterText}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      {/* 2x4 preset grid: left box vs drop / offset / blur / spread, right inset / text-shadow / layers / glow */}
      <div
        className={`border-t border-slate-100 ${
          compact ? "px-3 pt-2.5 pb-3" : "px-3.5 pt-3.5 pb-4 sm:px-5 sm:pb-5"
        }`}
      >
        <div className={compact ? "grid grid-cols-2 gap-2" : "grid grid-cols-2 gap-2.5 sm:gap-3"}>
          <div className={`flex flex-col ${compact ? "gap-1.5" : "gap-2.5"}`}>
            {PRESETS.slice(0, 4).map(renderPresetButton)}
          </div>
          <div className={`flex flex-col ${compact ? "gap-1.5" : "gap-2.5"}`}>
            {PRESETS.slice(4, 8).map(renderPresetButton)}
          </div>
        </div>
      </div>
    </div>
  );

  /* ---------------------- Detached live CSS code card ---------------------- */

  const codeCard = (
    <div
      data-testid="css-shadows-code-card"
      className={`w-full overflow-hidden rounded-2xl border border-purple-100/90 bg-white text-slate-900 ${
        compact ? "mt-3" : "mt-4"
      }`}
      style={{
        boxShadow:
          "0 14px 34px -16px rgba(109, 94, 243, 0.2), 0 2px 6px rgba(109, 94, 243, 0.05)",
        colorScheme: "light",
      }}
    >
      <div
        className={`flex items-center justify-between border-b border-slate-100 px-3.5 ${
          compact ? "py-1.5" : "py-2 sm:px-4"
        }`}
      >
        <span className="font-mono text-[10px] font-medium text-slate-400 sm:text-[11px]">
          shadows.css
        </span>
        {compact ? (
          <span className="font-mono text-[10px] text-slate-400">
            {preset.prop}
          </span>
        ) : (
          <button
            type="button"
            onClick={handleCopyCss}
            aria-label="Copy shadow CSS"
            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[11px] text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            {copied ? (
              <Check size={12} className="text-emerald-600" />
            ) : (
              <Copy size={12} />
            )}
            <span className="text-[10px]">{copied ? "Copied" : "Copy"}</span>
          </button>
        )}
      </div>

      <div
        data-testid="css-shadows-code-panel"
        className={`flex flex-col justify-center overflow-x-auto ${
          compact ? "h-[80px] px-3.5 py-1.5" : "h-[92px] px-3.5 py-2.5 sm:h-[112px] sm:px-4 sm:py-3"
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.pre
            key={preset.id}
            data-code-preset={preset.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
            transition={fadeYTransition}
            className={`m-0 w-full font-mono leading-[1.65] whitespace-pre ${
              compact
                ? "text-[11.5px]"
                : "text-[9.5px] tracking-[-0.01em] min-[400px]:text-[10.5px] sm:text-[13px] sm:tracking-normal"
            }`}
          >
            {preset.codeLines.map((line, idx) => (
              <Fragment key={idx}>
                {idx > 0 ? "\n" : null}
                <span
                  data-highlight-band={line.highlight ? idx : undefined}
                  className={`inline-block w-full whitespace-pre ${
                    line.highlight
                      ? "rounded-md bg-[#E0F2FE]/85 px-2.5"
                      : "px-2.5"
                  }`}
                >
                  {line.tokens.map((tok, tIdx) => (
                    <span key={tIdx} className={TONE_CLASSES[tok.tone]}>
                      {tok.text}
                    </span>
                  ))}
                </span>
              </Fragment>
            ))}
          </motion.pre>
        </AnimatePresence>
      </div>
    </div>
  );

  const stageContent = (
    <div className="w-full">
      {browserCard}
      {codeCard}
    </div>
  );

  /* ---------------- Compact scaled preview (gallery card frame) ------------- */

  const compactStageRef = useRef<HTMLDivElement>(null);
  const compactInnerRef = useRef<HTMLDivElement>(null);
  const [compactMetrics, setCompactMetrics] = useState({
    cw: 480,
    ch: 360,
    natH: 560,
  });

  useIsomorphicLayoutEffect(() => {
    if (!compact) return;
    const outer = compactStageRef.current;
    const inner = compactInnerRef.current;
    if (!outer || !inner) return;
    const read = () => {
      const rect = outer.getBoundingClientRect();
      setCompactMetrics({
        cw: rect.width || 480,
        ch: rect.height || 360,
        natH: inner.offsetHeight || 560,
      });
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(outer);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [compact]);

  if (compact) {
    const baseWidth = 640;
    const naturalHeight = compactMetrics.natH || 560;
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
        ref={compactStageRef}
        data-testid="css-shadows-compact-root"
        data-active-preset={preset.id}
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
      >
        <div
          className="relative flex-shrink-0"
          style={{ width: baseWidth * scale, height: naturalHeight * scale }}
        >
          <div
            ref={compactInnerRef}
            className="absolute top-0 left-0"
            style={{
              width: baseWidth,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          >
            {stageContent}
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------- Standalone full layout ------------------------- */

  return (
    <div
      data-testid="css-shadows-demo-root"
      data-active-preset={preset.id}
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-3 py-14 sm:px-6 sm:py-10"
      style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
    >
      {/* Centered header */}
      <div className="relative z-10 mb-5 text-center sm:mb-6">
        <p className="text-[10px] font-bold tracking-[0.28em] text-slate-500 sm:text-[11px]">
          CSS · EFFECTS
        </p>
        <h1 className="mt-1.5 text-[30px] font-extrabold tracking-tight text-[#6D5EF3] sm:text-4xl">
          CSS Shadows
        </h1>

        <div
          data-testid="css-shadows-subtitle"
          className="mt-2 flex min-h-6 items-center justify-center px-2"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={preset.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
              transition={fadeYTransition}
              className="text-[13px] font-medium text-slate-600 sm:text-[15px]"
            >
              {preset.subtitle}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="mt-2.5 flex justify-center">
          <div
            data-testid="css-shadows-html-pill"
            className="inline-flex items-center rounded-full border border-purple-200/80 bg-[#ECE9FE] px-3.5 py-1 font-mono text-[11px] font-semibold sm:text-xs"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={preset.htmlTag}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                transition={fadeYTransition}
                className="inline-flex items-center"
              >
                <span className="text-slate-400">&lt;</span>
                <span className="text-[#4F46E5]">{preset.htmlTag}</span>
                <span> </span>
                <span className="text-[#0284C7]">
                  {preset.htmlTag === "img" ? "src" : "class"}
                </span>
                <span className="text-slate-400">=</span>
                <span className="text-slate-500">&quot;</span>
                <span className="text-[#0D9488]">
                  {preset.htmlTag === "img" ? "heart.svg" : "card"}
                </span>
                <span className="text-slate-500">&quot;</span>
                <span className="text-slate-400">&gt;</span>
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Browser card + detached code card + controls */}
      <div className="relative z-10 w-full max-w-[580px]">
        {stageContent}

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={startFreshTour}
            aria-label="Replay CSS shadows tour"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-purple-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-[0_2px_8px_rgba(109,94,243,0.08)] transition-colors hover:border-[#6D5EF3] hover:text-[#6D5EF3] sm:px-4"
          >
            <RotateCcw size={13} />
            Replay
          </button>
          <button
            type="button"
            onClick={toggleAutoPlay}
            aria-label={
              tourState === "auto" ? "Pause auto-play" : "Start auto-play"
            }
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors sm:px-4 ${
              tourState === "auto"
                ? "border-[#6D5EF3] bg-[#6D5EF3] text-white shadow-[0_4px_12px_rgba(109,94,243,0.28)]"
                : "border-purple-200 bg-white text-slate-700 shadow-[0_2px_8px_rgba(109,94,243,0.08)] hover:border-[#6D5EF3] hover:text-[#6D5EF3]"
            }`}
          >
            {tourState === "auto" ? (
              <Pause size={12} />
            ) : (
              <Play size={12} className="fill-current" />
            )}
            Auto-play
          </button>
        </div>
      </div>
    </div>
  );
}
