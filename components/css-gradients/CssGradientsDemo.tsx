"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Lock, Pause, Play, RotateCcw } from "lucide-react";

export type CssGradientsDemoProps = {
  onStatusChange?: (status: string) => void;
  compact?: boolean;
  autoPlay?: boolean;
};

type PresetId =
  | "linear"
  | "angle + stops"
  | "radial"
  | "conic"
  | "hard stops"
  | "stripes"
  | "checkerboard"
  | "gradient text";

type TokenTone = "selector" | "prop" | "value" | "hex" | "punct" | "plain";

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
  index: number;
  stageBackground: string;
  codeLines: CodeLine[];
  codeText: string;
  swatchStyle: CSSProperties;
};

/* Palette */
const BRAND = "#605dff";
const GREEN = "#16A34A";
const TEXT_GRADIENT = "linear-gradient(90deg, #605dff, #ec4899, #f59e0b)";

/* Auto-tour cadence: 1.0s initial + presets (1.9s x6, 2.0s x1) + 2.6s text hold + 0.8s reset = 17.8s exact */
const INITIAL_MS = 1000;
const TEXT_HOLD_MS = 2600;
const RESET_HOLD_MS = 800;
const PRESET_DURATIONS_MS = [1900, 1900, 1900, 1900, 1900, 1900, 2000, TEXT_HOLD_MS];

const PRESET_START_MS: number[] = (() => {
  const starts: number[] = [];
  let cursor = INITIAL_MS;
  for (let i = 0; i < PRESET_DURATIONS_MS.length; i++) {
    starts.push(cursor);
    cursor += PRESET_DURATIONS_MS[i];
  }
  return starts;
})();

const RESET_BEAT_MS = PRESET_START_MS[7] + TEXT_HOLD_MS; // 17000ms (17.0s)
const LOOP_MS = RESET_BEAT_MS + RESET_HOLD_MS; // 17800ms (17.8s exact)

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

const TONE_CLASSES: Record<TokenTone, string> = {
  selector: "text-[#4F46E5] font-semibold",
  prop: "text-[#DB2777] font-semibold",
  value: "text-[#0D9488]",
  hex: "text-[#0D9488]",
  punct: "text-slate-400",
  plain: "text-slate-700",
};

function valueTokens(text: string): CodeToken[] {
  const parts =
    text.match(/#[0-9a-fA-F]{3,8}|[(),/:;]+|\s+|[a-zA-Z0-9.%+-]+|./g) ?? [];
  return parts.map((part) => {
    if (part.startsWith("#")) return { text: part, tone: "hex" };
    if (/^[(),/:;\s]+$/.test(part)) return { text: part, tone: "punct" };
    return { text: part, tone: "value" };
  });
}

function tokenizeLine(fullLine: string, highlight: boolean): CodeLine {
  if (fullLine.trim() === ".hero {") {
    return {
      highlight,
      tokens: [
        { text: ".hero", tone: "selector" },
        { text: " {", tone: "punct" },
      ],
    };
  }
  const declMatch = fullLine.match(/^(\s+)([a-z-]+): (.*)$/);
  if (declMatch) {
    const [, indent, prop, value] = declMatch;
    return {
      highlight,
      tokens: [
        { text: indent, tone: "plain" },
        { text: prop, tone: "prop" },
        { text: ": ", tone: "punct" },
        ...valueTokens(value),
      ],
    };
  }
  return { highlight, tokens: valueTokens(fullLine) };
}

const buildCodeLines = (
  bodyLines: string[],
  highlightFlags: boolean[],
): CodeLine[] => [
  tokenizeLine(".hero {", false),
  ...bodyLines.map((line, idx) => tokenizeLine(line, highlightFlags[idx] ?? false)),
  tokenizeLine("}", false),
];

const codeTextOf = (lines: CodeLine[]) =>
  lines.map((line) => line.tokens.map((t) => t.text).join("")).join("\n");

type RawPreset = {
  id: PresetId;
  stageBackground: string;
  bodyLines: string[];
  highlightFlags: boolean[];
  swatchStyle: CSSProperties;
};

const RAW_PRESETS: RawPreset[] = [
  {
    id: "linear",
    stageBackground: "linear-gradient(90deg, #605dff, #ad63f6)",
    bodyLines: [
      "  background: linear-gradient(",
      "    90deg, #605dff, #ad63f6",
      "  );",
      "  color: white;",
    ],
    highlightFlags: [true, true, true, false],
    swatchStyle: {
      background: "linear-gradient(90deg, #605dff, #ad63f6)",
    },
  },
  {
    id: "angle + stops",
    stageBackground:
      "linear-gradient(135deg, #605dff, #ec4899, #f59e0b)",
    bodyLines: [
      "  background: linear-gradient(",
      "    135deg, #605dff, #ec4899, #f59e0b",
      "  );",
      "  color: white;",
    ],
    highlightFlags: [true, true, true, false],
    swatchStyle: {
      background: "linear-gradient(135deg, #605dff, #ec4899, #f59e0b)",
    },
  },
  {
    id: "radial",
    stageBackground: "radial-gradient(circle at top left, #ec4899, #605dff)",
    bodyLines: [
      "  background: radial-gradient(",
      "    circle at top left, #ec4899, #605dff",
      "  );",
      "  color: white;",
    ],
    highlightFlags: [true, true, true, false],
    swatchStyle: {
      background: "radial-gradient(circle at top left, #ec4899, #605dff)",
    },
  },
  {
    id: "conic",
    stageBackground: "conic-gradient(from 90deg, #605dff, #ec4899, #f59e0b)",
    bodyLines: [
      "  background: conic-gradient(",
      "    from 90deg, #605dff, #ec4899, #f59e0b",
      "  );",
      "  color: white;",
    ],
    highlightFlags: [true, true, true, false],
    swatchStyle: {
      background: "conic-gradient(from 90deg, #605dff, #ec4899, #f59e0b)",
    },
  },
  {
    id: "hard stops",
    stageBackground: "linear-gradient(90deg, #605dff 50%, #ec4899 50%)",
    bodyLines: [
      "  background: linear-gradient(",
      "    90deg, #605dff 50%, #ec4899 50%",
      "  );",
      "  color: white;",
    ],
    highlightFlags: [true, true, true, false],
    swatchStyle: {
      background: "linear-gradient(90deg, #605dff 50%, #ec4899 50%)",
    },
  },
  {
    id: "stripes",
    stageBackground:
      "repeating-linear-gradient(45deg, #605dff 0 20px, #4338ca 20px 40px)",
    bodyLines: [
      "  background: repeating-linear-gradient(",
      "    45deg, #605dff 0 20px, #4338ca 20px 40px",
      "  );",
      "  color: white;",
    ],
    highlightFlags: [true, true, true, false],
    swatchStyle: {
      background:
        "repeating-linear-gradient(45deg, #605dff 0 20px, #4338ca 20px 40px)",
      backgroundSize: "28px 28px",
    },
  },
  {
    id: "checkerboard",
    stageBackground:
      "repeating-conic-gradient(#605dff 0 25%, #4338ca 0 50%) 0 0 / 40px 40px",
    bodyLines: [
      "  background: repeating-conic-gradient(",
      "    #605dff 0 25%, #4338ca 0 50%",
      "  ) 0 0 / 40px 40px;",
      "  color: white;",
    ],
    highlightFlags: [true, true, true, false],
    swatchStyle: {
      background:
        "repeating-conic-gradient(#605dff 0 25%, #4338ca 0 50%) 0 0 / 40px 40px",
      backgroundSize: "20px 20px",
    },
  },
  {
    id: "gradient text",
    stageBackground: "#FFFFFF",
    bodyLines: [
      "  background: linear-gradient(",
      "    90deg, #605dff, #ec4899, #f59e0b",
      "  );",
      "  background-clip: text;",
      "  color: transparent;",
    ],
    highlightFlags: [true, true, true, true, true],
    swatchStyle: {
      background: "#FFFFFF",
    },
  },
];

const PRESETS: PresetSpec[] = RAW_PRESETS.map((raw, index) => {
  const codeLines = buildCodeLines(raw.bodyLines, raw.highlightFlags);
  return {
    id: raw.id,
    index,
    stageBackground: raw.stageBackground,
    codeLines,
    codeText: codeTextOf(codeLines),
    swatchStyle: raw.swatchStyle,
  };
});

const INITIAL_CODE_LINES = buildCodeLines(
  ["  background: #605dff;", "  color: white;"],
  [true, false],
);
const INITIAL_CODE_TEXT = codeTextOf(INITIAL_CODE_LINES);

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
    `<defs><clipPath id="hexclip-gradients"><rect width="${w}" height="${h}"/></clipPath></defs>` +
    `<g clip-path="url(#hexclip-gradients)" fill="none" stroke="#605dff" stroke-opacity="0.075" stroke-width="1">` +
    polygons +
    `</g></svg>`;

  return {
    backgroundColor: "#F5F4FD",
    backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
  };
})();

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function SwatchThumbnail({
  preset,
  compact,
}: {
  preset: PresetSpec;
  compact: boolean;
}) {
  const isText = preset.id === "gradient text";
  return (
    <span
      data-swatch={preset.id}
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-md ring-1 ring-black/10 ${
        compact ? "h-6 w-9" : "h-7 w-10 sm:h-[30px] sm:w-11"
      }`}
      style={preset.swatchStyle}
    >
      {isText && (
        <span
          data-swatch-text="Hello"
          className={`inline-block font-sans font-extrabold leading-none tracking-tight ${
            compact ? "text-[8px]" : "text-[8.5px] sm:text-[9.5px]"
          }`}
          style={{
            background: TEXT_GRADIENT,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            WebkitTextFillColor: "transparent",
          }}
        >
          Hello
        </span>
      )}
    </span>
  );
}

export default function CssGradientsDemo({
  onStatusChange,
  compact = false,
  autoPlay = true,
}: CssGradientsDemoProps) {
  /* activePreset: -1 = initial/reset solid #605dff (0 / 8), 0..7 = PRESETS index */
  const [activePreset, setActivePreset] = useState<number>(-1);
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

    setActivePreset(-1);
    const timers: ReturnType<typeof setTimeout>[] = [];

    PRESET_START_MS.forEach((startMs, index) => {
      timers.push(setTimeout(() => setActivePreset(index), startMs));
    });

    // ~0.8s reset back to solid #605dff (0 / 8 gradients) before wrapping
    timers.push(setTimeout(() => setActivePreset(-1), RESET_BEAT_MS));
    timers.push(setTimeout(() => setCycleId((c) => c + 1), LOOP_MS));

    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [tourState, cycleId]);

  const preset = activePreset >= 0 ? PRESETS[activePreset] : null;
  const count = activePreset >= 0 ? activePreset + 1 : 0;
  const isComplete = count === 8;
  const counterText = `${count} / 8 gradients`;

  const stageBackground = preset ? preset.stageBackground : BRAND;
  const isTextMode = preset?.id === "gradient text";

  const codeLines = preset ? preset.codeLines : INITIAL_CODE_LINES;
  const codeText = preset ? preset.codeText : INITIAL_CODE_TEXT;

  /* Track previous surface background for smooth 0.28s crossfade overlay */
  const [crossfade, setCrossfade] = useState({
    current: stageBackground,
    prev: null as string | null,
    seq: 0,
  });
  if (crossfade.current !== stageBackground) {
    setCrossfade({
      current: stageBackground,
      prev: crossfade.current,
      seq: crossfade.seq + 1,
    });
  }

  const handlePresetClick = (index: number) => {
    setTourState("manual");
    setActivePreset(index);
  };

  const startFreshTour = () => {
    setActivePreset(-1);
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

  const handleCopyCss = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
    } catch {
      try {
        const prevFocus = document.activeElement as HTMLElement | null;
        const textarea = document.createElement("textarea");
        textarea.value = codeText;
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

  /* ------------------------------ Live hero stage --------------------------- */

  const heroTextStyle: CSSProperties = isTextMode
    ? {
        background: TEXT_GRADIENT,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        WebkitTextFillColor: "transparent",
        display: "inline-block",
      }
    : {
        color: "#FFFFFF",
      };

  const stageBlock = (
    <div
      data-testid="css-gradients-stage"
      data-mode={isTextMode ? "gradient-text" : preset ? preset.id : "solid"}
      className={`relative flex w-full items-center justify-center overflow-hidden rounded-2xl ${
        compact
          ? "h-[156px]"
          : "h-[196px] sm:h-[216px]"
      }`}
      style={{
        background: stageBackground,
        boxShadow: isTextMode
          ? "inset 0 0 0 1px rgba(148, 163, 184, 0.25)"
          : "inset 0 0 0 1px rgba(255, 255, 255, 0.14)",
      }}
    >
      {crossfade.prev !== null && (
        <motion.div
          key={crossfade.seq}
          data-stage-crossfade={crossfade.seq}
          aria-hidden="true"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
          className="pointer-events-none absolute inset-0"
          style={{ background: crossfade.prev }}
        />
      )}

      <div className="relative z-10 flex h-full w-full items-center justify-center text-center">
        <div className="w-full text-center">
          <h1
            className="hero m-0 inline-block font-extrabold tracking-tight select-none text-[42px] sm:text-[52px]"
            data-testid="css-gradients-hero"
            style={heroTextStyle}
          >
            Hello
          </h1>
        </div>
      </div>
    </div>
  );

  /* ---------------------------- Selector buttons ---------------------------- */

  const buttonPad = compact
    ? "px-2.5 py-1.5"
    : "px-2.5 py-2 sm:px-3 sm:py-2";

  const renderPresetButton = (p: PresetSpec) => {
    const isActive = activePreset === p.index;
    const sweepDurationMs = PRESET_DURATIONS_MS[p.index];

    const contentRow = (white: boolean) => (
      <span className="flex w-full items-center gap-2 sm:gap-2.5">
        <SwatchThumbnail preset={p} compact={compact} />
        <span
          className={`whitespace-nowrap font-mono font-bold tracking-tight ${
            compact
              ? "text-[11.5px]"
              : "text-[11px] min-[400px]:text-[11.5px] sm:text-[12.5px]"
          } ${white ? "text-white" : "text-slate-800"}`}
        >
          {p.id}
        </span>
      </span>
    );

    return (
      <button
        key={p.id}
        type="button"
        data-preset={p.id}
        data-preset-index={p.index}
        aria-label={p.id}
        aria-pressed={isActive}
        onClick={() => handlePresetClick(p.index)}
        className={`relative w-full cursor-pointer overflow-hidden rounded-xl border text-left transition-all duration-200 select-none ${buttonPad} ${
          isActive
            ? "border-[#605dff] shadow-[0_0_0_3px_rgba(96,93,255,0.18),0_10px_24px_-10px_rgba(96,93,255,0.45)]"
            : "border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-[#605dff]/45 hover:bg-[#FBFAFF]"
        }`}
      >
        {/* Base layer: white fill with dark label and live swatch */}
        <span className="flex items-center">{contentRow(false)}</span>

        {/* Left-to-right #605dff scaleX progress fill synced to step duration */}
        {isActive &&
          (tourState === "auto" ? (
            <Fragment key={`auto-${activePreset}-${cycleId}`}>
              <motion.div
                data-fill-sweep={p.id}
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: sweepDurationMs / 1000, ease: "linear" }}
                className="pointer-events-none absolute inset-0 bg-[#605dff]"
                style={{ transformOrigin: "left" }}
              />
              <motion.div
                aria-hidden="true"
                initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
                animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                transition={{ duration: sweepDurationMs / 1000, ease: "linear" }}
                className={`pointer-events-none absolute inset-0 flex items-center bg-transparent ${buttonPad}`}
              >
                {contentRow(true)}
              </motion.div>
            </Fragment>
          ) : (
            <div
              key={`manual-${activePreset}`}
              data-fill-sweep={p.id}
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 flex items-center bg-[#605dff] ${buttonPad}`}
            >
              {contentRow(true)}
            </div>
          ))}
      </button>
    );
  };

  /* ------------------------- Browser window card ---------------------------- */

  const browserCard = (
    <div
      data-testid="css-gradients-browser-card"
      className="w-full rounded-3xl border border-purple-100/80 bg-white text-slate-900"
      style={{
        boxShadow:
          "0 24px 64px -20px rgba(96, 93, 255, 0.2), 0 8px 24px -12px rgba(96, 93, 255, 0.12), 0 1px 2px rgba(96, 93, 255, 0.05)",
        colorScheme: "light",
      }}
    >
      {/* Top chrome bar */}
      <div
        className={`relative flex items-center border-b border-slate-100 ${
          compact ? "px-4 py-2" : "px-4 py-3 sm:px-5 sm:py-3.5"
        }`}
      >
        <div
          className="flex items-center gap-1.5"
          data-testid="css-gradients-traffic-lights"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        </div>
        <div className="mx-auto flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1 font-mono text-[11px] font-medium text-slate-500 sm:px-5 sm:text-xs">
          <Lock size={11} strokeWidth={2.2} className="text-slate-400" />
          <span>yoursite.com</span>
        </div>
        <div className="hidden w-12 sm:block" aria-hidden="true" />
      </div>

      {/* Live hero stage */}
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
          data-testid="css-gradients-prop-label"
          className={`flex min-w-0 items-center overflow-hidden rounded-lg border border-indigo-100 bg-[#F3F2FE] font-mono whitespace-nowrap ${
            compact
              ? "px-2 py-0.5 text-[11px]"
              : "px-2 py-1 text-[10.5px] min-[400px]:text-[11.5px] sm:px-2.5 sm:text-xs"
          }`}
        >
          <span className="font-semibold text-[#4F46E5]">h1.hero</span>
          <span> </span>
          <span className="font-semibold text-[#DB2777]">background</span>
        </div>

        <motion.div
          data-testid="css-gradients-counter"
          data-count={count}
          animate={{ backgroundColor: isComplete ? GREEN : BRAND }}
          transition={{ duration: 0.25 }}
          initial={false}
          className={`shrink-0 rounded-full px-2.5 py-1 text-center font-mono font-bold whitespace-nowrap text-white shadow-[0_4px_12px_rgba(96,93,255,0.22)] ${
            compact ? "text-[11px]" : "text-[10.5px] sm:text-xs"
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={counterText}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
              transition={fadeYTransition}
              className="block"
            >
              {counterText}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      </div>

      {/* 2x4 preset grid: left linear / angle + stops / radial / conic, right hard stops / stripes / checkerboard / gradient text */}
      <div
        className={`border-t border-slate-100 ${
          compact ? "px-3 pt-2.5 pb-3" : "px-3.5 pt-3.5 pb-4 sm:px-5 sm:pb-5"
        }`}
      >
        <div
          data-testid="css-gradients-preset-grid"
          className={`grid grid-cols-2 ${compact ? "gap-2" : "gap-2.5 sm:gap-3"}`}
        >
          <div className={`flex flex-col ${compact ? "gap-1.5" : "gap-2 sm:gap-2.5"}`}>
            {PRESETS.slice(0, 4).map(renderPresetButton)}
          </div>
          <div className={`flex flex-col ${compact ? "gap-1.5" : "gap-2 sm:gap-2.5"}`}>
            {PRESETS.slice(4, 8).map(renderPresetButton)}
          </div>
        </div>
      </div>
    </div>
  );

  /* ---------------------- Detached live CSS code card ---------------------- */

  const codeCard = (
    <div
      data-testid="css-gradients-code-card"
      className={`w-full overflow-hidden rounded-2xl border border-purple-100/90 bg-white text-slate-900 ${
        compact ? "mt-3" : "mt-4"
      }`}
      style={{
        boxShadow:
          "0 14px 34px -16px rgba(96, 93, 255, 0.18), 0 2px 6px rgba(96, 93, 255, 0.05)",
        colorScheme: "light",
      }}
    >
      <div
        className={`flex items-center justify-between border-b border-slate-100 px-3.5 ${
          compact ? "py-1.5" : "py-2 sm:px-4"
        }`}
      >
        <span className="font-mono text-[10px] font-medium text-slate-400 sm:text-[11px]">
          gradients.css
        </span>
        {compact ? (
          <span className="font-mono text-[10px] text-slate-400">
            {preset ? preset.id : "solid"}
          </span>
        ) : (
          <button
            type="button"
            onClick={handleCopyCss}
            aria-label="Copy gradient CSS"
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
        data-testid="css-gradients-code-panel"
        className={`flex flex-col justify-center overflow-x-auto ${
          compact
            ? "h-[134px] px-3.5 py-1.5"
            : "h-[166px] px-3.5 py-2.5 min-[400px]:h-[176px] sm:h-[184px] sm:px-4"
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.pre
            key={preset ? preset.id : "initial-solid"}
            data-code-preset={preset ? preset.id : "solid"}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
            transition={fadeYTransition}
            className={`m-0 w-full font-mono leading-[1.5] whitespace-pre ${
              compact
                ? "text-[11px]"
                : "text-[10px] min-[400px]:text-[11px] sm:text-[12.5px]"
            }`}
          >
            {codeLines.map((line, idx) => (
              <Fragment key={idx}>
                {idx > 0 ? "\n" : null}
                <span
                  data-highlight-band={line.highlight ? idx : undefined}
                  className={`inline-block w-full rounded-md whitespace-pre px-2.5 ${
                    line.highlight ? "bg-[#E0E7FF]/85" : ""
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
    natH: 650,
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
        natH: inner.offsetHeight || 650,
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
    const naturalHeight = compactMetrics.natH || 650;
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
        data-testid="css-gradients-compact-root"
        data-active-preset={preset ? preset.id : "solid"}
        data-tour-state={tourState}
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
      data-testid="css-gradients-demo-root"
      data-active-preset={preset ? preset.id : "solid"}
      data-tour-state={tourState}
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-3 py-14 sm:px-6 sm:py-10"
      style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
    >
      {/* Centered header */}
      <div className="relative z-10 mb-4 text-center sm:mb-5">
        <p className="text-[10px] font-bold tracking-[0.28em] text-slate-500 sm:text-[11px]">
          CSS · BACKGROUNDS
        </p>
        <h1 className="mt-1.5 text-[30px] font-extrabold tracking-tight text-[#605dff] sm:text-4xl">
          CSS Gradients
        </h1>
      </div>

      {/* Left-aligned HTML pill above browser card + browser card + code card + controls */}
      <div className="relative z-10 w-full max-w-[580px]">
        <div className="mb-3 flex justify-start">
          <div
            data-testid="css-gradients-html-pill"
            className="inline-flex items-center rounded-full border border-purple-200/80 bg-white px-3.5 py-1 font-mono text-[11.5px] font-semibold shadow-[0_2px_8px_rgba(96,93,255,0.08)] sm:text-xs"
          >
            <span className="text-slate-400">&lt;</span>
            <span className="text-[#DB2777]">h1</span>
            <span> </span>
            <span className="text-[#4F46E5]">class</span>
            <span className="text-slate-400">=</span>
            <span className="text-[#0D9488]">&quot;hero&quot;</span>
            <span className="text-slate-400">&gt;</span>
          </div>
        </div>

        {stageContent}

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={startFreshTour}
            aria-label="Replay CSS gradients tour"
            data-testid="css-gradients-replay"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-purple-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-[0_2px_8px_rgba(96,93,255,0.08)] transition-colors hover:border-[#605dff] hover:text-[#605dff] sm:px-4"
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
            data-testid="css-gradients-autoplay"
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors sm:px-4 ${
              tourState === "auto"
                ? "border-[#605dff] bg-[#605dff] text-white shadow-[0_4px_12px_rgba(96,93,255,0.28)]"
                : "border-purple-200 bg-white text-slate-700 shadow-[0_2px_8px_rgba(96,93,255,0.08)] hover:border-[#605dff] hover:text-[#605dff]"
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
