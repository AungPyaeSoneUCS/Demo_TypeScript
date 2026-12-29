"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Info,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";

export type JsDateDemoProps = {
  onStatusChange?: (status: string) => void;
  compact?: boolean;
  autoPlay?: boolean;
};

/* -------------------------------------------------------------------------- */
/* Live Myanmar Time clock (Asia/Yangon = MMT = UTC+06:30, no DST)              */
/* -------------------------------------------------------------------------- */

const TIME_ZONE = "Asia/Yangon";
const ROW_COUNT = 9;

/* Deterministic seed used for SSR & first client render only (no hydration mismatch),
   replaced immediately on mount by the live current time in Myanmar. */
const SSR_SEED_DATE = new Date("2026-01-01T00:00:00+06:30");

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

type MmtSnapshot = {
  yearStr: string;
  monthStr: string;
  dayStr: string;
  hourStr: string;
  minuteStr: string;
  secondStr: string;
  year: number;
  monthIndex: number; // 0-based JS month
  day: number;
  weekdayIndex: number; // 0 = Sunday ... 6 = Saturday
  hours: number;
  minutes: number;
  monthName: string;
  weekdayName: string;
  localIsoWithOffset: string; // e.g. "2026-12-29T15:04:09+06:30"
  utcBehindLabel: string; // e.g. "6.5 hours"
  date: Date; // new Date(localIsoWithOffset) — exact real instant in MMT
};

function getMmtSnapshot(instant: Date): MmtSnapshot {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant);

  const lookup: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== "literal") lookup[part.type] = part.value;
  }

  const weekdayShort = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    weekday: "short",
  }).format(instant);

  const monthName = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    month: "long",
  }).format(instant);

  const weekdayName = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    weekday: "long",
  }).format(instant);

  // Extract real GMT offset (e.g. "+06:30") for Asia/Yangon
  const offsetParts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    timeZoneName: "longOffset",
  }).formatToParts(instant);
  const rawOffset =
    offsetParts.find((p) => p.type === "timeZoneName")?.value ?? "GMT+06:30";
  const offsetLabel = rawOffset.replace(/^GMT/, "") || "+06:30";

  const yearStr = lookup.year;
  const monthStr = lookup.month;
  const dayStr = lookup.day;
  const hourStr = String(Number(lookup.hour) % 24).padStart(2, "0");
  const minuteStr = lookup.minute;
  const secondStr = lookup.second;

  const localIsoWithOffset = `${yearStr}-${monthStr}-${dayStr}T${hourStr}:${minuteStr}:${secondStr}${offsetLabel}`;
  const date = new Date(localIsoWithOffset);

  // Offset magnitude behind UTC in hours (MMT is UTC+6:30 -> "6.5 hours")
  const match = /([+-])(\d{2}):(\d{2})/.exec(offsetLabel);
  const sign = match?.[1] === "-" ? -1 : 1;
  const totalMinutes = match
    ? sign * (Number(match[2]) * 60 + Number(match[3]))
    : 390;
  const hoursBehind = Number(Math.abs(totalMinutes / 60).toFixed(2));

  return {
    yearStr,
    monthStr,
    dayStr,
    hourStr,
    minuteStr,
    secondStr,
    year: Number(yearStr),
    monthIndex: Number(monthStr) - 1,
    day: Number(dayStr),
    weekdayIndex: WEEKDAY_INDEX[weekdayShort] ?? 0,
    hours: Number(hourStr),
    minutes: Number(minuteStr),
    monthName,
    weekdayName,
    localIsoWithOffset,
    utcBehindLabel: `${hoursBehind} ${hoursBehind === 1 ? "hour" : "hours"}`,
    date,
  };
}

const quoted = (s: string) => `"${s}"`;

/* -------------------------------------------------------------------------- */
/* Method specifications                                                       */
/* -------------------------------------------------------------------------- */

type HeroPart = "year" | "month" | "day" | "hours" | "minutes";
type BandScope = "part" | "date" | "full";

type MethodSpec = {
  call: string;
  value: string;
  accent: string;
  pillBg: string;
  heroBg: string;
  note: string | null;
  segment?: HeroPart; // persistent hero segment colored once running/revealed
  band: BandScope; // active highlight wash scope
};

function buildMethods(snap: MmtSnapshot): MethodSpec[] {
  return [
    {
      call: "date.getFullYear()",
      value: String(snap.year),
      accent: "#DB2777",
      pillBg: "#FDF2F8",
      heroBg: "#FCE7F3",
      note: null,
      segment: "year",
      band: "part",
    },
    {
      call: "date.getMonth()",
      value: String(snap.monthIndex),
      accent: "#EA580C",
      pillBg: "#FFF7ED",
      heroBg: "#FFEDD5",
      note: `months start at 0 · ${snap.monthName} is ${snap.monthIndex}`,
      segment: "month",
      band: "part",
    },
    {
      call: "date.getDate()",
      value: String(snap.day),
      accent: "#2563EB",
      pillBg: "#EFF6FF",
      heroBg: "#DBEAFE",
      note: null,
      segment: "day",
      band: "part",
    },
    {
      call: "date.getDay()",
      value: String(snap.weekdayIndex),
      accent: "#0D9488",
      pillBg: "#F0FDFA",
      heroBg: "#CCFBF1",
      note: `day of the week · 0 is Sunday, ${snap.weekdayIndex} is ${snap.weekdayName}`,
      band: "date",
    },
    {
      call: "date.getHours()",
      value: String(snap.hours),
      accent: "#16A34A",
      pillBg: "#F0FDF4",
      heroBg: "#DCFCE7",
      note: null,
      segment: "hours",
      band: "part",
    },
    {
      call: "date.getMinutes()",
      value: String(snap.minutes),
      accent: "#7C3AED",
      pillBg: "#F5F3FF",
      heroBg: "#EDE9FE",
      note: null,
      segment: "minutes",
      band: "part",
    },
    {
      call: "date.toISOString()",
      value: quoted(snap.date.toISOString()),
      accent: "#B45309",
      pillBg: "#FFFBEB",
      heroBg: "#FEF3C7",
      note: `UTC · ${snap.utcBehindLabel} behind MMT`,
      band: "full",
    },
    {
      call: 'date.toLocaleDateString("en-GB")',
      value: quoted(
        snap.date.toLocaleDateString("en-GB", { timeZone: TIME_ZONE }),
      ),
      accent: "#0E7490",
      pillBg: "#F0F9FF",
      heroBg: "#E0F2FE",
      note: null,
      band: "date",
    },
    {
      call: 'date.toLocaleDateString("en-US")',
      value: quoted(
        snap.date.toLocaleDateString("en-US", { timeZone: TIME_ZONE }),
      ),
      accent: "#4F46E5",
      pillBg: "#EEF2FF",
      heroBg: "#E0E7FF",
      note: null,
      band: "date",
    },
  ];
}

/* Persistent segment text colors (rose-pink, orange, blue, green, purple) */
const PART_COLORS: Record<HeroPart, string> = {
  year: "#DB2777",
  month: "#EA580C",
  day: "#2563EB",
  hours: "#16A34A",
  minutes: "#7C3AED",
};

/* Owning method index for each persistent hero segment */
const PART_OWNER_INDEX: Record<HeroPart, number> = {
  year: 0,
  month: 1,
  day: 2,
  hours: 4,
  minutes: 5,
};

type HeroTokenLayout = {
  kind: "part" | "sep" | "t" | "sec";
  part?: HeroPart;
  fixedText?: string;
  fieldKey?: keyof Pick<
    MmtSnapshot,
    "yearStr" | "monthStr" | "dayStr" | "hourStr" | "minuteStr" | "secondStr"
  >;
};

const HERO_TOKEN_LAYOUT: HeroTokenLayout[] = [
  { kind: "part", part: "year", fieldKey: "yearStr" },
  { kind: "sep", fixedText: "-" },
  { kind: "part", part: "month", fieldKey: "monthStr" },
  { kind: "sep", fixedText: "-" },
  { kind: "part", part: "day", fieldKey: "dayStr" },
  { kind: "t", fixedText: "T" },
  { kind: "part", part: "hours", fieldKey: "hourStr" },
  { kind: "sep", fixedText: ":" },
  { kind: "part", part: "minutes", fieldKey: "minuteStr" },
  { kind: "sep", fixedText: ":" },
  { kind: "sec", fieldKey: "secondStr" },
];

/* ~18.7s loop: 1.7s per row (rows reveal at +0.5s), last row done at 14.1s ->
   2.7s emerald 9/9 hold until 16.8s -> clean reset window until 18.7s wrap */
const STEP_MS = 1700;
const ARRIVE_MS = 500; // 0.45s connector pulse + 0.05s arrival settle
const RESET_AT_MS = 16800; // 14.1s + 2.7s emerald hold
const LOOP_MS = 18700;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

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

type RowVisualState = "idle" | "running" | "done";

export default function JsDateDemo({
  onStatusChange,
  compact = false,
  autoPlay = true,
}: JsDateDemoProps) {
  /* Live current time in Myanmar (whole-second precision, aligned to wall clock) */
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const d = new Date();
      d.setMilliseconds(0);
      setNow(d);
      timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 15);
    };
    tick();
    return () => clearTimeout(timer);
  }, []);

  const snapshot = useMemo(
    () => getMmtSnapshot(now ?? SSR_SEED_DATE),
    [now],
  );

  const methods = useMemo(() => buildMethods(snapshot), [snapshot]);

  const [rowStates, setRowStates] = useState<RowVisualState[]>(() =>
    Array.from({ length: ROW_COUNT }, (_, i) =>
      autoPlay && i === 0 ? "running" : "idle",
    ),
  );
  const [activeRowIndex, setActiveRowIndex] = useState<number | null>(
    autoPlay ? 0 : null,
  );
  const [tourState, setTourState] = useState<"auto" | "paused" | "manual">(
    autoPlay ? "auto" : "paused",
  );
  const [runId, setRunId] = useState(0);
  const [pulseKey, setPulseKey] = useState(0);
  const [soundOn, setSoundOn] = useState(false);

  const manualTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const rowStatesRef = useRef<RowVisualState[]>(rowStates);
  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;
  const audioCtxRef = useRef<AudioContext | null>(null);

  const statusCallbackRef = useRef(onStatusChange);
  statusCallbackRef.current = onStatusChange;

  useEffect(() => {
    statusCallbackRef.current?.(
      tourState === "auto"
        ? "AUTO TOUR"
        : tourState === "paused"
          ? "PAUSED"
          : "MANUAL",
    );
  }, [tourState]);

  const clearManualTimers = useCallback(() => {
    manualTimersRef.current.forEach((t) => clearTimeout(t));
    manualTimersRef.current = [];
  }, []);

  const scheduleManual = useCallback((fn: () => void, delayMs: number) => {
    const id = setTimeout(() => {
      manualTimersRef.current = manualTimersRef.current.filter(
        (timer) => timer !== id,
      );
      fn();
    }, delayMs);
    manualTimersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => () => clearManualTimers(), [clearManualTimers]);

  const commitStates = useCallback((next: RowVisualState[]) => {
    rowStatesRef.current = next;
    setRowStates(next);
  }, []);

  /* ------------------------- Web Audio (muted default) ---------------------- */

  const playTone = useCallback(
    (
      freqStart: number,
      freqEnd: number,
      durationSec: number,
      gainPeak: number,
      offsetSec = 0,
    ) => {
      if (!soundOnRef.current || typeof window === "undefined") return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") void ctx.resume();
        const now = ctx.currentTime + offsetSec;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freqStart, now);
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + durationSec);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + durationSec + 0.02);
      } catch {
        // Optional sound feedback — ignore if blocked by browser policy.
      }
    },
    [],
  );

  const playPop = useCallback(() => {
    playTone(540, 880, 0.075, 0.05);
  }, [playTone]);

  const playChime = useCallback(() => {
    playTone(659.25, 659.25, 0.2, 0.05, 0);
    playTone(880, 880, 0.26, 0.05, 0.09);
    playTone(1046.5, 1046.5, 0.32, 0.045, 0.18);
  }, [playTone]);

  /* ------------------------------ Auto-tour cycle --------------------------- */

  useEffect(() => {
    if (tourState !== "auto") return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    const scheduleTour = (fn: () => void, delayMs: number) => {
      const id = setTimeout(fn, delayMs);
      timers.push(id);
    };

    // t = 0: row 1 running, counter 0 / 9 violet
    commitStates(
      Array.from({ length: ROW_COUNT }, (_, i) =>
        i === 0 ? "running" : "idle",
      ),
    );
    setActiveRowIndex(0);

    const completeRow = (i: number) => {
      const next = rowStatesRef.current.map((s, idx) =>
        idx === i ? "done" : s,
      );
      commitStates(next);
      const revealed = next.filter((s) => s === "done").length;
      if (revealed === ROW_COUNT) playChime();
      else playPop();
    };

    for (let i = 0; i < ROW_COUNT; i++) {
      if (i > 0) {
        scheduleTour(() => {
          commitStates(
            rowStatesRef.current.map((s, idx) =>
              idx === i ? "running" : s === "running" ? "idle" : s,
            ),
          );
          setActiveRowIndex(i);
          setPulseKey((k) => k + 1);
        }, i * STEP_MS);
      }
      scheduleTour(() => completeRow(i), i * STEP_MS + ARRIVE_MS);
    }

    // Clean reset: all rows back to `..` idle, counter 0/9 violet, neutral timestamp
    scheduleTour(() => {
      commitStates(Array.from({ length: ROW_COUNT }, () => "idle"));
      setActiveRowIndex(null);
    }, RESET_AT_MS);

    // Wrap into next 18.7s loop
    scheduleTour(() => setRunId((r) => r + 1), LOOP_MS);

    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [tourState, runId, commitStates, playPop, playChime]);

  /* ------------------------------- Interactivity ---------------------------- */

  const handleRowActivate = (i: number) => {
    clearManualTimers();
    setTourState("manual");
    setActiveRowIndex(i);
    setPulseKey((k) => k + 1);
    commitStates(
      rowStatesRef.current.map((s, idx) =>
        idx === i ? "running" : s === "done" ? "done" : "idle",
      ),
    );
    scheduleManual(() => {
      const next = rowStatesRef.current.map((s, idx) =>
        idx === i ? "done" : s,
      );
      commitStates(next);
      if (next.every((s) => s === "done")) playChime();
      else playPop();
    }, ARRIVE_MS);
  };

  const startFreshTour = () => {
    clearManualTimers();
    setTourState("auto");
    setRunId((r) => r + 1);
  };

  const toggleAutoPlay = () => {
    if (tourState === "auto") {
      clearManualTimers();
      setTourState("paused");
    } else {
      startFreshTour();
    }
  };

  const toggleSound = () => {
    const next = !soundOnRef.current;
    soundOnRef.current = next;
    setSoundOn(next);
    if (next) {
      // Play confirmation tone even though soundOn state just flipped
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
          const ctx = audioCtxRef.current;
          if (ctx.state === "suspended") void ctx.resume();
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(660, now);
          osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(0.045, now + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.1);
        }
      } catch {
        // Ignore autoplay policy restrictions
      }
    }
  };

  /* --------------------------------- Derived -------------------------------- */

  const revealedCount = rowStates.filter((s) => s === "done").length;
  const isComplete = revealedCount === ROW_COUNT;
  const activeMethod = activeRowIndex !== null ? methods[activeRowIndex] : null;

  const isSegmentColorized = (part: HeroPart) => {
    const ownerState = rowStates[PART_OWNER_INDEX[part]];
    return ownerState === "running" || ownerState === "done";
  };

  const isTokenInActiveBand = (tokenIdx: number) => {
    if (!activeMethod) return false;
    if (activeMethod.band === "full") return true;
    if (activeMethod.band === "date") return tokenIdx >= 0 && tokenIdx <= 4;
    // band === "part"
    return (
      activeMethod.segment !== undefined &&
      HERO_TOKEN_LAYOUT[tokenIdx].part === activeMethod.segment
    );
  };

  const heroTokens = HERO_TOKEN_LAYOUT.map((tok, tokenIdx) => {
    const text =
      tok.fixedText ??
      (tok.fieldKey ? snapshot[tok.fieldKey] : "");
    const inBand = isTokenInActiveBand(tokenIdx);
    const bandBg =
      activeMethod && inBand ? activeMethod.heroBg : "rgba(255, 255, 255, 0)";

    let targetColor = "#1E293B";
    if (tok.kind === "part" && tok.part) {
      targetColor = isSegmentColorized(tok.part)
        ? PART_COLORS[tok.part]
        : "#1E293B";
    } else if (tok.kind === "t") {
      targetColor = "#94A3B8";
    } else if (tok.kind === "sep") {
      targetColor = "#94A3B8";
    }

    const isActivePart =
      tok.kind === "part" &&
      tok.part !== undefined &&
      activeMethod?.band === "part" &&
      activeMethod.segment === tok.part;

    const underlineOpacity =
      tok.kind === "part"
        ? isActivePart
          ? 1
          : inBand
            ? 0.55
            : tok.part && isSegmentColorized(tok.part)
              ? 0.4
              : 0
        : inBand
          ? 0.45
          : 0;

    const underlineColor =
      tok.kind === "part" && tok.part
        ? PART_COLORS[tok.part]
        : activeMethod
          ? activeMethod.accent
          : "#6D5EF3";

    const isHighlightedAttr =
      tok.kind === "part" && tok.part
        ? isSegmentColorized(tok.part)
        : inBand;

    return (
      <motion.span
        key={tokenIdx}
        data-hero-token={tokenIdx}
        data-part={tok.part ?? tok.kind}
        data-highlighted={isHighlightedAttr ? "true" : "false"}
        animate={{
          color: targetColor,
          backgroundColor: bandBg,
        }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className={`relative inline-flex items-center justify-center rounded-[6px] px-[0.04em] font-mono tabular-nums ${
          tok.kind === "t"
            ? "font-normal"
            : tok.kind === "sep"
              ? "font-medium"
              : "font-bold"
        }`}
      >
        {text}
        <motion.span
          aria-hidden="true"
          data-underline={tokenIdx}
          initial={false}
          animate={{ opacity: underlineOpacity }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="absolute right-[0.04em] bottom-[0.02em] left-[0.04em] h-[2px] rounded-full"
          style={{ backgroundColor: underlineColor }}
        />
      </motion.span>
    );
  });

  /* ---------------------------------- Card ---------------------------------- */

  const cardBody = (
    <div
      data-testid="js-date-card"
      className="relative w-full rounded-3xl border border-purple-100/80 bg-white text-slate-900"
      style={{
        boxShadow:
          "0 24px 64px -20px rgba(109, 94, 243, 0.22), 0 8px 24px -12px rgba(109, 94, 243, 0.12), 0 1px 2px rgba(109, 94, 243, 0.05)",
        colorScheme: "light",
      }}
    >
      {/* 1. Top status bar */}
      <div
        className={`flex items-center justify-between gap-2 border-b border-slate-100 ${
          compact ? "px-5 py-3" : "px-2.5 py-2.5 sm:px-5 sm:py-3.5"
        }`}
      >
        <div
          data-testid="js-date-code-pill"
          className={`min-w-0 overflow-hidden rounded-xl border border-purple-100 bg-[#F3F1FE] font-mono whitespace-nowrap ${
            compact
              ? "px-3.5 py-1.5 text-[12.5px]"
              : "px-1.5 py-1.5 text-[7.5px] tracking-[-0.03em] min-[400px]:px-2 min-[400px]:text-[9px] min-[520px]:px-2.5 min-[520px]:text-[11px] sm:px-3.5 sm:text-[12.5px] sm:tracking-[-0.01em]"
          }`}
        >
          <span className="font-semibold text-[#C026D3]">const</span>{" "}
          <span className="font-semibold text-slate-700">date</span>{" "}
          <span className="text-slate-400">=</span>{" "}
          <span className="font-semibold text-[#C026D3]">new</span>{" "}
          <span className="font-semibold text-[#4F46E5]">Date</span>
          <span className="text-slate-400">(</span>
          <span className="font-medium text-[#0D9488]">
            &quot;{snapshot.localIsoWithOffset}&quot;
          </span>
          <span className="text-slate-400">)</span>
        </div>

        <motion.div
          data-testid="js-date-counter"
          initial={false}
          animate={{
            backgroundColor: isComplete ? "#16A34A" : "#6D5EF3",
            boxShadow: isComplete
              ? "0 4px 12px rgba(22, 163, 74, 0.3)"
              : "0 4px 12px rgba(109, 94, 243, 0.3)",
          }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className={`shrink-0 rounded-full px-3 py-1.5 text-center font-mono text-xs font-bold text-white ${
            compact
              ? "min-w-[84px]"
              : "min-w-[66px] text-[11px] sm:min-w-[84px] sm:text-xs"
          }`}
        >
          <motion.span
            key={revealedCount}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="inline-block"
          >
            {revealedCount}
          </motion.span>
          {" / 9"}
        </motion.div>
      </div>

      {/* 2. Hero timestamp banner */}
      <div className={compact ? "px-5 pt-3.5" : "px-2.5 pt-3 sm:px-5 sm:pt-4"}>
        <div
          data-testid="js-date-hero-banner"
          className={`flex items-center rounded-2xl border border-purple-100/90 bg-[#FAF9FF] ${
            compact
              ? "gap-4 px-5 py-3.5"
              : "gap-2 px-2.5 py-3 sm:gap-4 sm:px-5 sm:py-5"
          }`}
        >
          <div
            aria-hidden="true"
            className={`flex shrink-0 items-center justify-center rounded-xl border border-purple-100 bg-[#F1EEFE] text-[#6D5EF3] ${
              compact
                ? "h-12 w-12 rounded-2xl"
                : "h-9 w-9 sm:h-12 sm:w-12 sm:rounded-2xl"
            }`}
          >
            <Calendar
              size={26}
              strokeWidth={2}
              className={compact ? "" : "h-5 w-5 sm:h-[26px] sm:w-[26px]"}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div
              data-testid="js-date-hero-timestamp"
              className={`flex items-center whitespace-nowrap leading-none ${
                compact
                  ? "text-[30px]"
                  : "text-[18px] min-[380px]:text-[20px] sm:text-[32px]"
              }`}
              style={{ letterSpacing: "-0.01em" }}
            >
              {heroTokens}
            </div>
            <p
              data-testid="js-date-hero-caption"
              className={`font-medium text-slate-400 ${
                compact
                  ? "mt-1.5 text-xs"
                  : "mt-2 text-[9.5px] sm:mt-2.5 sm:text-xs"
              }`}
            >
              local time · Myanmar (MMT · UTC+06:30)
            </p>
          </div>
        </div>
      </div>

      {/* 3. Nine method rows */}
      <div
        className={
          compact
            ? "space-y-1.5 px-4 py-3"
            : "space-y-1.5 px-2 py-3 sm:space-y-2 sm:px-5 sm:py-4"
        }
      >
        {methods.map((row, i) => {
          const state = rowStates[i];
          const isRunning = state === "running";
          const isDone = state === "done";

          return (
            <motion.div
              key={row.call}
              role="button"
              tabIndex={0}
              aria-label={`Run ${row.call}`}
              data-row-index={i}
              data-state={state}
              onClick={() => handleRowActivate(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleRowActivate(i);
                }
              }}
              animate={{
                borderColor: isRunning
                  ? "#6D5EF3"
                  : isDone
                    ? "#E6E1FF"
                    : "#F1F5F9",
                backgroundColor: isRunning ? "#FCFBFF" : "#FFFFFF",
                boxShadow: isRunning
                  ? "0 0 0 4px rgba(109, 94, 243, 0.14)"
                  : "0 0 0 0px rgba(109, 94, 243, 0)",
              }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className={`cursor-pointer rounded-xl border select-none outline-none focus-visible:ring-2 focus-visible:ring-[#6D5EF3]/40 ${
                compact
                  ? "px-3 py-2"
                  : "px-2 py-2 min-[400px]:px-2.5 sm:rounded-2xl sm:px-3.5 sm:py-2.5"
              }`}
            >
              <div
                className={`grid items-center ${
                  compact
                    ? "grid-cols-[252px_minmax(32px,1fr)_236px] gap-3"
                    : "grid-cols-[130px_minmax(8px,1fr)_110px] gap-1 min-[400px]:grid-cols-[158px_minmax(10px,1fr)_136px] min-[400px]:gap-1.5 min-[520px]:grid-cols-[206px_minmax(20px,1fr)_184px] min-[520px]:gap-2 sm:grid-cols-[236px_minmax(24px,1fr)_226px] sm:gap-2.5"
                }`}
              >
                {/* Method call */}
                <span
                  data-method-call={i}
                  className={`font-mono font-semibold whitespace-nowrap transition-colors duration-200 ${
                    compact
                      ? "text-[12.5px] tracking-[-0.01em]"
                      : "text-[7px] tracking-[-0.02em] min-[400px]:text-[8px] min-[520px]:text-[10.5px] sm:text-[12px] sm:tracking-[-0.02em]"
                  } ${
                    isRunning
                      ? ""
                      : isDone
                        ? "text-slate-800"
                        : "text-slate-400"
                  }`}
                  style={isRunning ? { color: row.accent } : undefined}
                >
                  {row.call}
                </span>

                {/* Dotted connector + traveling accent pulse */}
                <div
                  className="relative flex h-5 items-center"
                  data-connector={i}
                >
                  <div
                    className="w-full border-t-2 border-dotted"
                    style={{
                      borderTopColor: isDone
                        ? `${row.accent}55`
                        : "#CBD5E1",
                    }}
                  />
                  {isRunning ? (
                    <>
                      <motion.div
                        key={`line-${runId}-${pulseKey}-${i}`}
                        data-pulse-line={i}
                        className="absolute top-1/2 left-0 h-[2.5px] -translate-y-1/2 rounded-full"
                        style={{ backgroundColor: row.accent }}
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{
                          duration: 0.45,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                      <motion.div
                        key={`dot-${runId}-${pulseKey}-${i}`}
                        data-pulse-dot={i}
                        className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                        style={{
                          backgroundColor: row.accent,
                          boxShadow: `0 0 0 4px ${row.accent}26, 0 0 10px ${row.accent}99`,
                        }}
                        initial={{ left: "0%" }}
                        animate={{ left: "100%" }}
                        transition={{
                          duration: 0.45,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    </>
                  ) : null}
                </div>

                {/* Output pill */}
                <motion.div
                  data-output-pill={i}
                  animate={{
                    backgroundColor: isDone ? row.pillBg : "#FFFFFF",
                    borderColor: isDone
                      ? `${row.accent}45`
                      : isRunning
                        ? `${row.accent}70`
                        : "#CBD5E1",
                    boxShadow: isDone
                      ? `0 2px 10px -2px ${row.accent}22`
                      : "0 0 0 0px rgba(0,0,0,0)",
                  }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  style={{ borderStyle: isDone ? "solid" : "dashed" }}
                  className={`flex w-full items-center justify-center overflow-hidden rounded-full border font-mono whitespace-nowrap ${
                    compact
                      ? "h-[32px] px-3 text-[12px] tracking-[-0.01em]"
                      : "h-[28px] px-1 text-[7px] tracking-[-0.02em] min-[400px]:h-[30px] min-[400px]:px-1.5 min-[400px]:text-[8px] min-[520px]:px-2 min-[520px]:text-[10.5px] sm:h-[34px] sm:px-3 sm:text-[12px] sm:tracking-[-0.02em]"
                  } font-bold`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {isDone ? (
                      <motion.span
                        key={`value-${row.call}`}
                        data-value={row.value}
                        initial={{ opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: [0.92, 1.04, 1] }}
                        exit={{
                          opacity: 0,
                          scale: 0.96,
                          transition: { duration: 0.08 },
                        }}
                        transition={{ duration: 0.22, ease: "easeOut" }}
                        style={{ color: row.accent }}
                        className="whitespace-nowrap"
                      >
                        {row.value}
                      </motion.span>
                    ) : (
                      <motion.span
                        key="dots"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{
                          opacity: 0,
                          transition: { duration: 0.08 },
                        }}
                        transition={{ duration: 0.12 }}
                        className="leading-none font-bold text-slate-400"
                      >
                        ..
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>

              {/* Helper note unfold (getMonth, getDay, toISOString) */}
              {row.note ? (
                <AnimatePresence initial={false}>
                  {isDone ? (
                    <motion.div
                      key="note"
                      data-note={i}
                      initial={{ opacity: 0, height: 0, y: -4 }}
                      animate={{ opacity: 1, height: "auto", y: 0 }}
                      exit={{
                        opacity: 0,
                        height: 0,
                        y: -4,
                        transition: { duration: 0.2, ease: "easeOut" },
                      }}
                      transition={{ duration: 0.24, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <div
                        className={`flex items-center gap-1.5 font-medium leading-snug text-[#B45309] ${
                          compact
                            ? "mt-1 text-[11px]"
                            : "mt-1 text-[9.5px] sm:mt-1.5 sm:text-[11.5px]"
                        }`}
                      >
                        <Info
                          size={12}
                          strokeWidth={2.5}
                          className="shrink-0 text-[#F59E0B]"
                        />
                        <span>{row.note}</span>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              ) : null}
            </motion.div>
          );
        })}
      </div>
    </div>
  );

  /* ------------------------- Controls beneath the card ---------------------- */

  const controlsRow = (
    <div
      className={`${
        compact ? "mt-3" : "mt-5"
      } flex flex-wrap items-center justify-center gap-2`}
    >
      <button
        type="button"
        onClick={startFreshTour}
        aria-label="Replay JavaScript Date tour"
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
      <button
        type="button"
        onClick={toggleSound}
        aria-label={soundOn ? "Mute sound effects" : "Enable sound effects"}
        aria-pressed={soundOn}
        title={soundOn ? "Sound on" : "Sound off"}
        className={`inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full border transition-colors ${
          soundOn
            ? "border-[#6D5EF3]/40 bg-[#F1EEFE] text-[#6D5EF3]"
            : "border-purple-200 bg-white text-slate-400 hover:text-slate-600"
        }`}
      >
        {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
      </button>
    </div>
  );

  const stageContent = (
    <div className="w-full">
      {cardBody}
      {controlsRow}
    </div>
  );

  /* ---------------------- Compact gallery preview stage --------------------- */

  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ cw: 440, ch: 380 });

  useIsomorphicLayoutEffect(() => {
    if (!compact) return;
    const stage = stageRef.current;
    if (!stage) return;

    const read = () => {
      const rect = stage.getBoundingClientRect();
      setStageSize({
        cw: rect.width || 440,
        ch: rect.height || 380,
      });
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [compact]);

  if (compact) {
    const baseWidth = 860;
    const naturalHeight = 750; // reserved height holds steady even with all 3 notes unfolded
    const scale = Math.max(
      0.2,
      Math.min(
        1,
        (stageSize.cw - 14) / baseWidth,
        (stageSize.ch - 14) / naturalHeight,
      ),
    );
    return (
      <div
        ref={stageRef}
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
      >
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
            {cardBody}
          </div>
        </div>
      </div>
    );
  }

  /* ---------------------- Standalone Segment 19 route ----------------------- */

  return (
    <div
      data-testid="js-date-demo-root"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-2.5 py-14 sm:px-6 sm:py-10"
      style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
    >
      <div className="relative z-10 mb-5 text-center sm:mb-6">
        <p className="text-[10px] font-bold tracking-[0.28em] text-slate-500 sm:text-[11px]">
          JAVASCRIPT · DATES
        </p>
        <h1 className="mt-1.5 text-[28px] font-extrabold tracking-tight text-[#6D5EF3] sm:text-4xl">
          JavaScript Date
        </h1>
      </div>
      <div className="relative z-10 w-full max-w-[860px]">{stageContent}</div>
    </div>
  );
}
