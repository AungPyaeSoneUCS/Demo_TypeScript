"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  Bell,
  Check,
  Copy,
  Globe,
  Heart,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Star,
} from "lucide-react";

export type CssAnimationsDemoProps = {
  onStatusChange?: (status: string) => void;
  compact?: boolean;
  autoPlay?: boolean;
};

type PresetId = "pulse" | "bounce" | "shake" | "flip" | "spin" | "fade";

type StopToken = {
  selector: string;
  prop: string;
  value: string;
};

type PresetSpec = {
  id: PresetId;
  subtitle: string;
  property: "transform" | "opacity";
  ruleText: string;
  duration: string;
  timing: string;
  animation: string; // real CSS animation shorthand applied to the stage tile
  badgeAnimation: string; // mirrored animation on the selector mini icon badge
  animationValue: string; // exact value text shown inside .icon { animation: ... }
  stops: StopToken[];
  codeText: string;
};

const buildCodeText = (id: PresetId, stops: StopToken[], animationValue: string) => {
  const lines = [
    `@keyframes ${id} {`,
    ...stops.map(
      (s) => `  ${s.selector} { ${s.prop}: ${s.value}; }`,
    ),
    `}`,
    `.icon { animation: ${animationValue}; }`,
  ];
  return lines.join("\n");
};

const RAW_PRESETS: Omit<
  PresetSpec,
  "codeText" | "animationValue" | "animation"
>[] = [
  {
    id: "pulse",
    subtitle: "pulse = grow and shrink.",
    property: "transform",
    ruleText: "50% { transform: scale(1.2); }",
    duration: "1s",
    timing: "ease-in-out",
    badgeAnimation: "pulse 1s ease-in-out infinite",
    stops: [{ selector: "50%", prop: "transform", value: "scale(1.2)" }],
  },
  {
    id: "bounce",
    subtitle: "bounce = up and down.",
    property: "transform",
    ruleText: "50% { transform: translateY(-48px); }",
    duration: "1s",
    timing: "ease-in-out",
    badgeAnimation: "badge-bounce 1s ease-in-out infinite",
    stops: [{ selector: "50%", prop: "transform", value: "translateY(-48px)" }],
  },
  {
    id: "shake",
    subtitle: "shake = left and right.",
    property: "transform",
    ruleText:
      "25% { transform: translateX(-12px); } 75% { transform: translateX(12px); }",
    duration: "0.5s",
    timing: "ease-in-out",
    badgeAnimation: "badge-shake 0.5s ease-in-out infinite",
    stops: [
      { selector: "25%", prop: "transform", value: "translateX(-12px)" },
      { selector: "75%", prop: "transform", value: "translateX(12px)" },
    ],
  },
  {
    id: "flip",
    subtitle: "flip = turn around.",
    property: "transform",
    ruleText: "to { transform: rotateY(360deg); }",
    duration: "1s",
    timing: "ease-in-out",
    badgeAnimation: "flip 1s ease-in-out infinite",
    stops: [{ selector: "to", prop: "transform", value: "rotateY(360deg)" }],
  },
  {
    id: "spin",
    subtitle: "spin = rotate forever.",
    property: "transform",
    ruleText: "to { transform: rotate(360deg); }",
    duration: "1.5s",
    timing: "linear",
    badgeAnimation: "spin 1.5s linear infinite",
    stops: [{ selector: "to", prop: "transform", value: "rotate(360deg)" }],
  },
  {
    id: "fade",
    subtitle: "fade = opacity to 0 and back.",
    property: "opacity",
    ruleText: "50% { opacity: 0; }",
    duration: "2s",
    timing: "ease-in-out",
    badgeAnimation: "fade 2s ease-in-out infinite",
    stops: [{ selector: "50%", prop: "opacity", value: "0" }],
  },
];

const PRESETS: PresetSpec[] = RAW_PRESETS.map((p) => {
  const animationValue = `${p.id} ${p.duration} ${p.timing} infinite`;
  return {
    ...p,
    animationValue,
    animation: animationValue,
    codeText: buildCodeText(p.id, p.stops, animationValue),
  };
});

const KEYFRAMES_CSS = `
@keyframes pulse {
  50% { transform: scale(1.2); }
}
@keyframes bounce {
  50% { transform: translateY(-48px); }
}
@keyframes shake {
  25% { transform: translateX(-12px); }
  75% { transform: translateX(12px); }
}
@keyframes flip {
  to { transform: rotateY(360deg); }
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
@keyframes fade {
  50% { opacity: 0; }
}
@keyframes badge-bounce {
  50% { transform: translateY(-7px); }
}
@keyframes badge-shake {
  25% { transform: translateX(-3px); }
  75% { transform: translateX(3px); }
}
`;

/* Auto-tour: steps 1-5 every 2.7s, fade at 13.5s -> 6/6 emerald hold 4.5s -> wrap at 18.0s */
const STEP_MS = 2700;
const LOOP_MS = 18000;

/* Seamless flat-top honeycomb pattern on exact hexagonal lattice (R = 16) */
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
    `<defs><clipPath id="hexclip"><rect width="${w}" height="${h}"/></clipPath></defs>` +
    `<g clip-path="url(#hexclip)" fill="none" stroke="#6D5EF3" stroke-opacity="0.075" stroke-width="1">` +
    polygons +
    `</g></svg>`;

  return {
    backgroundColor: "#F5F4FD",
    backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
  };
})();

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function PresetIcon({
  id,
  size,
  strokeWidth = 2.2,
}: {
  id: PresetId;
  size: number;
  strokeWidth?: number;
}) {
  switch (id) {
    case "pulse":
      return <Heart size={size} strokeWidth={strokeWidth} />;
    case "bounce":
      return <ArrowDown size={size} strokeWidth={strokeWidth} />;
    case "shake":
      return <Lock size={size} strokeWidth={strokeWidth} />;
    case "flip":
      return <Star size={size} strokeWidth={strokeWidth} />;
    case "spin":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth + 0.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          data-spinner-arc="true"
        >
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      );
    case "fade":
      return <Bell size={size} strokeWidth={strokeWidth} />;
  }
}

export default function CssAnimationsDemo({
  onStatusChange,
  compact = false,
  autoPlay = true,
}: CssAnimationsDemoProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [tourState, setTourState] = useState<"auto" | "paused" | "manual">(
    autoPlay ? "auto" : "paused",
  );
  const [cycleId, setCycleId] = useState(0);
  const [copied, setCopied] = useState(false);

  const statusCallbackRef = useRef(onStatusChange);
  statusCallbackRef.current = onStatusChange;
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tileRef = useRef<HTMLDivElement | null>(null);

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

    // Wrap cleanly back to pulse (1 / 6 violet) on an exact 18s period
    timers.push(setTimeout(() => setCycleId((c) => c + 1), LOOP_MS));

    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [tourState, cycleId]);

  /* Restart keyframe timeline from 0% whenever a tour run restarts (Replay / loop wrap) */
  useEffect(() => {
    if (tourState !== "auto") return;
    const el = tileRef.current;
    if (!el) return;
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = PRESETS[activeIndex].animation;
    // Intentionally keyed only to cycleId so each 18s cycle and manual Replay restarts cleanly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cycleId]);

  const handlePresetClick = (index: number) => {
    setTourState("manual");
    setActiveIndex(index);
    // Synchronously restart the CSS animation on the persistent stage tile so
    // re-selecting the current preset also replays cleanly from 0%.
    const el = tileRef.current;
    if (el) {
      el.style.animation = "none";
      void el.offsetWidth;
      el.style.animation = PRESETS[index].animation;
    }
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
  const isSixth = activeIndex === PRESETS.length - 1; // 6 / 6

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
        // Clipboard may be unavailable in restricted contexts — non-fatal.
        return;
      }
    }
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 1600);
  };

  /* --------------------------- Shared motion tokens ------------------------- */

  const fadeYTransition = { duration: 0.18, ease: "easeOut" as const };

  /* ------------------------------ Stage tile -------------------------------- */

  const stageTile = (
    <div
      data-testid="css-stage"
      data-perspective={preset.id === "flip" ? "600px" : undefined}
      className={`relative flex items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-[#F8F9FD] ${
        compact ? "h-[196px]" : "h-[205px] sm:h-[230px]"
      }`}
      style={{ perspective: "600px" }}
    >
      {/* Soft ambient dot grid inside the neutral canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(rgba(109, 94, 243, 0.10) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />
      <div
        ref={tileRef}
        data-testid="css-stage-tile"
        data-preset={preset.id}
        className="icon relative flex h-[84px] w-[84px] items-center justify-center rounded-[24px] bg-gradient-to-br from-[#6366F1] to-[#4F46E5] text-white sm:h-[88px] sm:w-[88px]"
        style={{
          animation: preset.animation,
          boxShadow:
            "0 20px 36px -14px rgba(79, 70, 229, 0.45), 0 8px 16px -8px rgba(79, 70, 229, 0.28)",
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={preset.id}
            data-stage-icon={preset.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
            transition={fadeYTransition}
            className="flex items-center justify-center text-white"
          >
            <PresetIcon id={preset.id} size={40} strokeWidth={2.2} />
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );

  /* ---------------------------- Selector button ----------------------------- */

  const renderPresetButton = (p: PresetSpec) => {
    const logicalIndex = PRESETS.findIndex((item) => item.id === p.id);
    const isActive = logicalIndex === activeIndex;

    return (
      <button
        key={p.id}
        type="button"
        data-preset={p.id}
        data-preset-index={logicalIndex}
        aria-pressed={isActive}
        onClick={() => handlePresetClick(logicalIndex)}
        className={`flex w-full cursor-pointer items-center rounded-xl border font-mono text-left transition-all duration-200 select-none sm:rounded-2xl ${
          compact
            ? "gap-2.5 px-3 py-2.5"
            : "gap-2 px-2.5 py-2 sm:gap-2.5 sm:px-3.5 sm:py-2.5"
        } ${
          isActive
            ? "border-[#6D5EF3] bg-[#6D5EF3] font-bold text-white shadow-[0_10px_22px_-8px_rgba(109,94,243,0.5)]"
            : "border-slate-200 bg-white font-medium text-slate-700 hover:border-[#6D5EF3]/45 hover:bg-[#FBFAFF]"
        }`}
      >
        <span
          data-mini-badge={p.id}
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:h-8 sm:w-8 ${
            isActive
              ? "bg-white text-[#6D5EF3] shadow-sm"
              : "bg-[#F1EEFE] text-[#6D5EF3]"
          }`}
          style={isActive ? { animation: p.badgeAnimation } : undefined}
        >
          <PresetIcon id={p.id} size={15} strokeWidth={2.3} />
        </span>
        <span
          className={`truncate font-mono tracking-tight ${
            compact
              ? "text-[12px]"
              : "text-[10.5px] sm:text-[13px]"
          } ${
            isActive ? "font-bold text-white" : "font-semibold text-slate-700"
          }`}
        >
          {p.id}
        </span>
        <span
          className={`ml-auto hidden font-mono text-[10px] ${
            compact ? "" : "min-[420px]:inline sm:hidden lg:inline"
          } ${
            isActive ? "text-white/75" : "text-slate-400"
          }`}
        >
          {p.duration}
        </span>
      </button>
    );
  };

  /* ------------------------- Browser window card ---------------------------- */

  const browserCard = (
    <div
      data-testid="css-browser-card"
      className="w-full rounded-3xl border border-purple-100/80 bg-white text-slate-900"
      style={{
        boxShadow:
          "0 24px 64px -20px rgba(109, 94, 243, 0.22), 0 8px 24px -12px rgba(109, 94, 243, 0.12), 0 1px 2px rgba(109, 94, 243, 0.05)",
        colorScheme: "light",
      }}
    >
      {/* Top chrome bar */}
      <div className="relative flex items-center border-b border-slate-100 px-4 py-3 sm:px-5 sm:py-3.5">
        <div className="flex items-center gap-1.5" data-testid="css-traffic-lights">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        </div>
        <div
          data-testid="css-url-pill"
          className="mx-auto flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1 font-mono text-[11px] font-medium text-slate-500 sm:px-5 sm:text-xs"
        >
          <Globe size={12} strokeWidth={2} className="text-slate-400" />
          <span>yoursite.com</span>
        </div>
        <div className="hidden w-12 sm:block" aria-hidden="true" />
      </div>

      {/* Live animation stage */}
      <div className={compact ? "p-4 pb-3" : "p-3.5 pb-3 sm:p-5 sm:pb-3.5"}>
        {stageTile}
      </div>

      {/* Property label & counter row (immediately below stage) */}
      <div
        className={`flex items-center justify-between gap-2 ${
          compact ? "px-4 pb-3.5" : "px-3.5 pb-3.5 sm:px-5 sm:pb-4"
        }`}
      >
        <div
          data-testid="css-prop-label"
          className={`flex items-center rounded-lg border border-purple-100 bg-[#F4F2FE] font-mono ${
            compact
              ? "px-2.5 py-1 text-xs"
              : "px-2 py-1 text-[11px] sm:px-2.5 sm:text-xs"
          }`}
        >
          <span className="font-semibold text-[#4F46E5]">div.icon</span>
          {" "}
          <span className="inline-flex">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={preset.property}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                transition={fadeYTransition}
                className="font-semibold text-[#0D9488]"
              >
                {preset.property}
              </motion.span>
            </AnimatePresence>
          </span>
        </div>

        <motion.div
          data-testid="css-counter"
          initial={false}
          animate={{
            backgroundColor: isSixth ? "#16A34A" : "#6D5EF3",
            boxShadow: isSixth
              ? "0 4px 12px rgba(22, 163, 74, 0.28)"
              : "0 4px 12px rgba(109, 94, 243, 0.28)",
          }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className={`min-w-[76px] rounded-full px-3 py-1 text-center font-mono text-xs font-bold text-white ${
            compact ? "" : "sm:min-w-[82px] sm:py-1.5"
          }`}
        >
          <motion.span
            key={activeIndex + 1}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="inline-block"
          >
            {activeIndex + 1}
          </motion.span>
          {" / 6"}
        </motion.div>
      </div>

      {/* 2x3 selector grid: left column pulse/bounce/shake, right column flip/spin/fade */}
      <div
        className={`border-t border-slate-100 ${
          compact ? "px-4 pt-3.5 pb-4" : "px-3.5 pt-3.5 pb-4 sm:px-5 sm:pb-5"
        }`}
      >
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          <div className="flex flex-col gap-2 sm:gap-2.5">
            {PRESETS.slice(0, 3).map(renderPresetButton)}
          </div>
          <div className="flex flex-col gap-2 sm:gap-2.5">
            {PRESETS.slice(3, 6).map(renderPresetButton)}
          </div>
        </div>
      </div>
    </div>
  );

  /* ------------------- Detached @keyframes code card ------------------ */

  const codeTokensForLine = (lineIdx: number) => {
    if (lineIdx === 0) {
      return [
        { text: "@keyframes", cls: "text-[#E11D48] font-semibold" },
        { text: " ", cls: "" },
        { text: preset.id, cls: "text-[#7C3AED] font-semibold" },
        { text: " {", cls: "text-slate-500" },
      ];
    }
    if (lineIdx === 1 + preset.stops.length) {
      return [{ text: "}", cls: "text-slate-500" }];
    }
    if (lineIdx === 2 + preset.stops.length) {
      return [
        { text: ".icon", cls: "text-[#7C3AED] font-semibold" },
        { text: " { ", cls: "text-slate-500" },
        { text: "animation", cls: "text-[#2563EB]" },
        { text: ": ", cls: "text-slate-500" },
        { text: preset.animationValue, cls: "text-[#0D9488]" },
        { text: "; }", cls: "text-slate-500" },
      ];
    }
    const stop = preset.stops[lineIdx - 1];
    return [
      { text: "  ", cls: "" },
      { text: stop.selector, cls: "text-[#EA580C] font-semibold" },
      { text: " { ", cls: "text-slate-500" },
      { text: stop.prop, cls: "text-[#2563EB]" },
      { text: ": ", cls: "text-slate-500" },
      { text: stop.value, cls: "text-[#0D9488]" },
      { text: "; }", cls: "text-slate-500" },
    ];
  };

  const lineCount = preset.stops.length + 3;

  const codeCard = (
    <div
      data-testid="css-code-card"
      className={`w-full overflow-hidden rounded-2xl border border-purple-100/90 bg-white text-slate-900 ${
        compact ? "mt-3.5" : "mt-4"
      }`}
      style={{
        boxShadow:
          "0 14px 34px -16px rgba(109, 94, 243, 0.2), 0 2px 6px rgba(109, 94, 243, 0.05)",
        colorScheme: "light",
      }}
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2 sm:px-4 sm:py-2.5">
        <span className="font-mono text-[10px] font-medium text-slate-400 sm:text-[11px]">
          styles.css
        </span>
        {compact ? (
          <span className="font-mono text-[10px] text-slate-400">
            @keyframes {preset.id}
          </span>
        ) : (
          <button
            type="button"
            onClick={handleCopyCss}
            aria-label="Copy CSS keyframes"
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
        data-testid="css-code-panel"
        className={compact ? "px-4 py-3" : "px-3 py-3 sm:px-4 sm:py-3.5"}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.pre
            key={preset.id}
            data-code-preset={preset.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
            transition={fadeYTransition}
            className={`m-0 font-mono leading-[1.65] whitespace-pre ${
              compact
                ? "text-[11.5px]"
                : "text-[9.5px] tracking-[-0.01em] sm:text-[13px] sm:tracking-normal"
            }`}
          >
            {Array.from({ length: lineCount }, (_, idx) => (
              <span key={idx}>
                {codeTokensForLine(idx).map((tok, tIdx) => (
                  <span key={tIdx} className={tok.cls}>
                    {tok.text}
                  </span>
                ))}
                {idx < lineCount - 1 ? "\n" : null}
              </span>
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

  /* ------------------------- Standalone header + stage ---------------------- */

  const compactStageRef = useRef<HTMLDivElement>(null);
  const [compactSize, setCompactSize] = useState({ cw: 440, ch: 360 });

  useIsomorphicLayoutEffect(() => {
    if (!compact) return;
    const el = compactStageRef.current;
    if (!el) return;
    const read = () => {
      const rect = el.getBoundingClientRect();
      setCompactSize({ cw: rect.width || 440, ch: rect.height || 360 });
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, [compact]);

  if (compact) {
    const baseWidth = 640;
    const naturalHeight = 775; // fixed reserved height keeps scale steady on code crossfades
    const scale = Math.max(
      0.2,
      Math.min(
        1,
        (compactSize.cw - 14) / baseWidth,
        (compactSize.ch - 14) / naturalHeight,
      ),
    );
    return (
      <div
        ref={compactStageRef}
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
      >
        <style>{KEYFRAMES_CSS}</style>
        <div
          className="relative flex-shrink-0"
          style={{ width: baseWidth * scale, height: naturalHeight * scale }}
        >
          <div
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

  return (
    <div
      data-testid="css-demo-root"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-3 py-14 sm:px-6 sm:py-10"
      style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
    >
      <style>{KEYFRAMES_CSS}</style>

      {/* Centered header */}
      <div className="relative z-10 mb-5 text-center sm:mb-6">
        <p className="text-[10px] font-bold tracking-[0.28em] text-slate-500 sm:text-[11px]">
          CSS · ANIMATIONS
        </p>
        <h1 className="mt-1.5 text-[30px] font-extrabold tracking-tight text-[#6D5EF3] sm:text-4xl">
          CSS Animations
        </h1>

        <div
          data-testid="css-subtitle"
          className="mt-2 flex h-6 items-center justify-center"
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
            data-testid="css-html-pill"
            className="inline-flex items-center rounded-full border border-purple-200/80 bg-[#ECE9FE] px-3.5 py-1 font-mono text-[11px] font-semibold sm:text-xs"
          >
            <span className="text-slate-400">&lt;</span>
            <span className="text-[#4F46E5]">div</span>
            <span> </span>
            <span className="text-[#0284C7]">class</span>
            <span className="text-slate-400">=</span>
            <span className="text-slate-500">&quot;</span>
            <span className="text-[#0D9488]">icon</span>
            <span className="text-slate-500">&quot;</span>
            <span className="text-slate-400">&gt;</span>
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
            aria-label="Replay CSS animations tour"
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
