"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Info, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";

export type StringMethodsDemoProps = {
  onStatusChange?: (status: string) => void;
  compact?: boolean;
  autoPlay?: boolean;
};

const S = "  Hello, World!  "; // 17 characters: indices 0..16

const dots = (str: string) => str.replace(/ /g, "·");
const quote = (str: string) => `"${str}"`;

type MethodSpec = {
  call: string;
  value: string;
  rawValue: string;
  accent: string;
  pillBg: string;
  heroBg: string;
  indices: number[];
  note: string | null;
};

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, k) => from + k);

const METHODS: MethodSpec[] = [
  {
    call: "s.trim()",
    value: quote(S.trim()),
    rawValue: JSON.stringify(S.trim()),
    accent: "#BE123C",
    pillBg: "#FDF2F4",
    heroBg: "#F9D3DE",
    indices: [0, 1, 15, 16],
    note: null,
  },
  {
    call: "s.toUpperCase()",
    value: quote(dots(S.toUpperCase())),
    rawValue: JSON.stringify(S.toUpperCase()),
    accent: "#EA580C",
    pillBg: "#FFF3ED",
    heroBg: "#FFDECC",
    indices: range(0, 16),
    note: null,
  },
  {
    call: "s.slice(2, 7)",
    value: quote(S.slice(2, 7)),
    rawValue: JSON.stringify(S.slice(2, 7)),
    accent: "#2563EB",
    pillBg: "#EFF6FF",
    heroBg: "#D5E5FF",
    indices: range(2, 6),
    note: "index 7 is not included",
  },
  {
    call: "s.at(-3)",
    value: quote(S.at(-3) ?? ""),
    rawValue: JSON.stringify(S.at(-3)),
    accent: "#0D9488",
    pillBg: "#ECFDF5",
    heroBg: "#C6F2EA",
    indices: [S.length - 3],
    note: "negative counts back from the end",
  },
  {
    call: 's.indexOf("W")',
    value: String(S.indexOf("W")),
    rawValue: JSON.stringify(S.indexOf("W")),
    accent: "#7C3AED",
    pillBg: "#F5F3FF",
    heroBg: "#E5DEFF",
    indices: [S.indexOf("W")],
    note: "counts from 0 · the spaces count too",
  },
  {
    call: 's.includes("World")',
    value: String(S.includes("World")),
    rawValue: JSON.stringify(S.includes("World")),
    accent: "#0284C7",
    pillBg: "#F0F9FF",
    heroBg: "#D1ECFD",
    indices: range(S.indexOf("World"), S.indexOf("World") + "World".length - 1),
    note: null,
  },
  {
    call: 's.replaceAll("l", "L")',
    value: quote(dots(S.replaceAll("l", "L"))),
    rawValue: JSON.stringify(S.replaceAll("l", "L")),
    accent: "#DB2777",
    pillBg: "#FDF2F8",
    heroBg: "#FCD0E7",
    indices: [4, 5, 12],
    note: null,
  },
  {
    call: 's.split(", ")',
    value: `[${S.split(", ")
      .map((part) => quote(dots(part)))
      .join(", ")}]`,
    rawValue: JSON.stringify(S.split(", ")),
    accent: "#4F46E5",
    pillBg: "#EEF2FF",
    heroBg: "#DCE2FF",
    indices: [S.indexOf(", "), S.indexOf(", ") + 1],
    note: null,
  },
];

/* ~18s total loop: 1.9s per row, 2.5s emerald 8/8 hold (13.8s -> 16.3s), clean reset until 18.0s */
const STEP_MS = 1900;
const ARRIVE_MS = 500; // 0.45s connector pulse + 0.05s arrival settle
const RESET_AT_MS = 16300; // 13.8s last reveal + 2.5s emerald hold
const LOOP_MS = 18000;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const HEX_PATTERN_BG = {
  backgroundColor: "#F5F4FD",
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='49' viewBox='0 0 28 49'%3E%3Cpath fill='%236D5EF3' fill-opacity='0.06' d='M13.99 9.25l13 7.5v15l-13 7.5L1 31.75v-15l12.99-7.5zM3 17.9v12.7l10.99 6.34 11-6.35V17.9l-11-6.34L3 17.9zM0 15l12.98-7.5V0h-2v6.35L0 12.69V15zm0 18.5L12.98 41v8h-2v-6.85L0 35.81v-2.31zM15 0v7.5L27.99 15H28v-2.31h-.01L17 6.35V0h-2zm0 49v-8l12.99-7.5H28v2.31h-.01L17 42.15V49h-2z'/%3E%3C/svg%3E\")",
};

type RowVisualState = "idle" | "running" | "done";

export default function StringMethodsDemo({
  onStatusChange,
  compact = false,
  autoPlay = true,
}: StringMethodsDemoProps) {
  const [rowStates, setRowStates] = useState<RowVisualState[]>(() =>
    METHODS.map((_, i) => (autoPlay && i === 0 ? "running" : "idle")),
  );
  const [heroIndex, setHeroIndex] = useState<number | null>(autoPlay ? 0 : null);
  const [tourState, setTourState] = useState<"auto" | "paused" | "manual">(
    autoPlay ? "auto" : "paused",
  );
  const [runId, setRunId] = useState(0);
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
      tourState === "auto" ? "AUTO TOUR" : tourState === "paused" ? "PAUSED" : "MANUAL",
    );
  }, [tourState]);

  const clearManualTimers = useCallback(() => {
    manualTimersRef.current.forEach((t) => clearTimeout(t));
    manualTimersRef.current = [];
  }, []);

  const scheduleManual = useCallback((fn: () => void, delayMs: number) => {
    const id = setTimeout(() => {
      manualTimersRef.current = manualTimersRef.current.filter((t) => t !== id);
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

  /* ------------------------- Web Audio (muted default) ----------------------- */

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
        // Audio feedback is optional — ignore if blocked by browser policy.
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

    // t = 0: row 1 running, counter 0 / 8
    commitStates(METHODS.map((_, i) => (i === 0 ? "running" : "idle")));
    setHeroIndex(0);

    const completeRow = (i: number) => {
      const next = rowStatesRef.current.map((s, idx) =>
        idx === i ? "done" : s,
      );
      commitStates(next);
      const revealed = next.filter((s) => s === "done").length;
      if (revealed === METHODS.length) {
        playChime();
      } else {
        playPop();
      }
    };

    for (let i = 0; i < METHODS.length; i++) {
      if (i > 0) {
        scheduleTour(() => {
          setRowStates((prev) => {
            const next = prev.map((s, idx) =>
              idx === i ? "running" : s === "running" ? "idle" : s,
            );
            rowStatesRef.current = next;
            return next;
          });
          setHeroIndex(i);
        }, i * STEP_MS);
      }
      scheduleTour(() => completeRow(i), i * STEP_MS + ARRIVE_MS);
    }

    // Reset wipe: all rows back to idle, counter back to violet 0 / 8, hero highlight cleared
    scheduleTour(() => {
      commitStates(METHODS.map(() => "idle"));
      setHeroIndex(null);
    }, RESET_AT_MS);

    // Loop wrap back to row 1 active
    scheduleTour(() => setRunId((r) => r + 1), LOOP_MS);

    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [tourState, runId, commitStates, playPop, playChime]);

  /* ------------------------------- Interactivity ----------------------------- */

  const handleRowActivate = (i: number) => {
    clearManualTimers();
    setTourState("manual");
    setHeroIndex(i);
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
      setTourState("paused");
    } else {
      startFreshTour();
    }
  };

  const toggleSound = () => {
    const next = !soundOnRef.current;
    soundOnRef.current = next;
    setSoundOn(next);
    if (next) playTone(660, 880, 0.08, 0.045);
  };

  /* --------------------------------- Derived --------------------------------- */

  const revealedCount = rowStates.filter((s) => s === "done").length;
  const isComplete = revealedCount === METHODS.length;
  const heroMethod = heroIndex !== null ? METHODS[heroIndex] : null;

  const heroChars = S.split("").map((ch, i) => {
    const isHi = heroMethod !== null && heroMethod.indices.includes(i);
    return (
      <motion.span
        key={i}
        data-char-index={i}
        data-highlighted={isHi ? "true" : "false"}
        animate={{
          backgroundColor: isHi && heroMethod ? heroMethod.heroBg : "rgba(255, 255, 255, 0)",
          color: isHi && heroMethod ? heroMethod.accent : ch === " " ? "#B5AEE0" : "#1E293B",
        }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className={`inline-flex h-[1.4em] w-[0.68em] items-center justify-center rounded-[6px] font-mono font-bold ${
          ch === " " && !isHi ? "opacity-90" : ""
        }`}
      >
        {ch === " " ? "·" : ch}
      </motion.span>
    );
  });

  /* ---------------------------------- Card ---------------------------------- */

  const cardBody = (
    <div
      data-testid="strings-card"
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
          compact
            ? "px-5 py-3"
            : "flex-wrap px-3 py-2.5 sm:px-5 sm:py-3.5"
        }`}
      >
        <div
          data-testid="strings-code-pill"
          className={`flex min-w-0 items-center rounded-xl border border-purple-100 bg-[#F3F1FE] font-mono ${
            compact
              ? "px-3.5 py-1.5 text-[13px]"
              : "px-2 py-1.5 text-[9.5px] tracking-[-0.02em] sm:px-3.5 sm:text-[13px] sm:tracking-normal"
          }`}
        >
          <span className="whitespace-nowrap">
            <span className="font-semibold text-[#7C3AED]">const</span>
            {" "}
            <span className="font-semibold text-[#4F46E5]">s</span>
            <span className="text-slate-400">{" = "}</span>
            <span className="text-slate-400">&quot;</span>
            {S.split("").map((ch, i) =>
              ch === " " ? (
                <span key={i} className="font-bold text-[#A855F7]">
                  ·
                </span>
              ) : (
                <span key={i} className="font-medium text-[#BE123C]">
                  {ch}
                </span>
              ),
            )}
            <span className="text-slate-400">&quot;</span>
          </span>
        </div>

        <motion.div
          data-testid="strings-counter"
          initial={false}
          animate={{ backgroundColor: isComplete ? "#16A34A" : "#6D5EF3" }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className={`shrink-0 rounded-full px-3 py-1.5 text-center font-mono text-xs font-bold text-white ${
            compact ? "min-w-[84px]" : "min-w-[76px] text-[11px] sm:min-w-[84px] sm:text-xs"
          }`}
          style={{
            backgroundColor: isComplete ? "#16A34A" : "#6D5EF3",
            boxShadow: isComplete
              ? "0 4px 12px rgba(22, 163, 74, 0.3)"
              : "0 4px 12px rgba(109, 94, 243, 0.3)",
          }}
        >
          <span className="inline-block">
            <motion.span
              key={revealedCount}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="inline-block"
            >
              {revealedCount}
            </motion.span>
          </span>
          {" / 8"}
        </motion.div>
      </div>

      {/* 2. Hero string banner */}
      <div className={compact ? "px-5 pt-3.5" : "px-3 pt-3 sm:px-5 sm:pt-4"}>
        <div
          data-testid="strings-hero-banner"
          className={`flex items-center rounded-2xl border border-purple-100/90 bg-[#FAF9FF] ${
            compact
              ? "gap-4 px-5 py-3.5"
              : "gap-2.5 px-2.5 py-3 sm:gap-4 sm:px-5 sm:py-5"
          }`}
        >
          <div
            aria-hidden="true"
            className={`flex shrink-0 items-center justify-center rounded-xl border border-purple-100 bg-[#F1EEFE] font-serif font-semibold text-[#A397E8] ${
              compact
                ? "h-11 w-11 text-2xl"
                : "h-8 w-8 text-xl sm:h-12 sm:w-12 sm:rounded-2xl sm:text-3xl"
            }`}
          >
            T
          </div>
          <div className="min-w-0 flex-1">
            <div
              data-testid="strings-hero-chars"
              className={`flex items-center leading-none ${
                compact ? "text-[30px]" : "text-[19px] sm:text-[32px]"
              }`}
              style={{ letterSpacing: 0 }}
            >
              {heroChars}
            </div>
            <p
              className={`font-medium text-slate-400 ${
                compact ? "mt-1.5 text-xs" : "mt-2 text-[10px] sm:mt-2.5 sm:text-xs"
              }`}
            >
              17 characters · the dots are spaces
            </p>
          </div>
        </div>
      </div>

      {/* 3. Eight method rows */}
      <div
        className={
          compact
            ? "space-y-1.5 px-4 py-3"
            : "space-y-1.5 px-2.5 py-3 sm:space-y-2 sm:px-5 sm:py-4"
        }
      >
        {METHODS.map((row, i) => {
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
                borderColor: isRunning ? "#6D5EF3" : isDone ? "#E6E1FF" : "#F1F5F9",
                backgroundColor: isRunning ? "#FCFBFF" : "#FFFFFF",
                boxShadow: isRunning
                  ? "0 0 0 4px rgba(109, 94, 243, 0.14)"
                  : "0 0 0 0px rgba(109, 94, 243, 0)",
              }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className={`cursor-pointer rounded-xl border select-none outline-none focus-visible:ring-2 focus-visible:ring-[#6D5EF3]/40 ${
                compact
                  ? "px-3 py-2"
                  : "px-2.5 py-2 sm:rounded-2xl sm:px-3.5 sm:py-2.5"
              }`}
            >
              <div
                className={`grid items-center ${
                  compact
                    ? "grid-cols-[190px_minmax(40px,1fr)_232px] gap-3"
                    : "grid-cols-[118px_minmax(14px,1fr)_126px] gap-1.5 sm:grid-cols-[200px_minmax(40px,1fr)_240px] sm:gap-3"
                }`}
              >
                {/* Method call */}
                <span
                  data-method-call={i}
                  className={`truncate font-mono font-semibold transition-colors duration-200 ${
                    compact
                      ? "text-[12.5px] tracking-[-0.01em]"
                      : "text-[9.5px] tracking-[-0.03em] sm:text-[12.5px] sm:tracking-[-0.01em]"
                  } ${
                    isRunning ? "" : isDone ? "text-slate-800" : "text-slate-400"
                  }`}
                  style={isRunning ? { color: row.accent } : undefined}
                >
                  {row.call}
                </span>

                {/* Dotted connector + traveling accent pulse */}
                <div className="relative flex h-5 items-center" data-connector={i}>
                  <div
                    className="w-full border-t-2 border-dotted"
                    style={{ borderTopColor: isDone ? `${row.accent}55` : "#CBD5E1" }}
                  />
                  {isRunning ? (
                    <>
                      <motion.div
                        key={`line-${runId}-${i}`}
                        data-pulse-line={i}
                        className="absolute left-0 top-1/2 h-[2.5px] -translate-y-1/2 rounded-full"
                        style={{ backgroundColor: row.accent }}
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{
                          duration: 0.45,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                      <motion.div
                        key={`dot-${runId}-${i}`}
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
                  className={`flex w-full items-center justify-center overflow-hidden rounded-full border font-mono font-semibold ${
                    compact
                      ? "h-[32px] px-3 text-[12px] tracking-[-0.01em]"
                      : "h-[30px] px-1.5 text-[9px] tracking-[-0.03em] sm:h-[34px] sm:px-3 sm:text-[12px] sm:tracking-[-0.01em]"
                  } ${isDone ? "border-solid" : "border-dashed"}`}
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

              {/* Helper note unfold (rows 3, 4, 5) */}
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
                            : "mt-1.5 text-[10px] sm:text-[11px]"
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

  /* ------------------------- Controls beneath the card ----------------------- */

  const controlsRow = (
    <div className={`${compact ? "mt-3" : "mt-5"} flex flex-wrap items-center justify-center gap-2`}>
      <button
        type="button"
        onClick={startFreshTour}
        aria-label="Replay string methods tour"
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-purple-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-[0_2px_8px_rgba(109,94,243,0.08)] transition-colors hover:border-[#6D5EF3] hover:text-[#6D5EF3] sm:px-4"
      >
        <RotateCcw size={13} />
        Replay
      </button>
      <button
        type="button"
        onClick={toggleAutoPlay}
        aria-label={tourState === "auto" ? "Pause auto-play" : "Start auto-play"}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors sm:px-4 ${
          tourState === "auto"
            ? "border-[#6D5EF3] bg-[#6D5EF3] text-white shadow-[0_4px_12px_rgba(109,94,243,0.28)]"
            : "border-purple-200 bg-white text-slate-700 shadow-[0_2px_8px_rgba(109,94,243,0.08)] hover:border-[#6D5EF3] hover:text-[#6D5EF3]"
        }`}
      >
        {tourState === "auto" ? <Pause size={12} /> : <Play size={12} className="fill-current" />}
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

  /* ---------------------- Compact gallery preview stage -------------------- */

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
    const baseWidth = 720;
    const naturalHeight = 710; // constant reserved height keeps scale steady while notes unfold/wipe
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

  /* ---------------------- Standalone Segment 17 route ---------------------- */

  return (
    <div
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-3 py-14 sm:px-6 sm:py-10"
      style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
    >
      <div className="relative z-10 mb-5 text-center sm:mb-6">
        <p className="text-[10px] font-bold tracking-[0.28em] text-slate-500 sm:text-[11px]">
          JAVASCRIPT · STRINGS
        </p>
        <h1 className="mt-1.5 text-[28px] font-extrabold tracking-tight text-[#6D5EF3] sm:text-4xl">
          String Methods
        </h1>
      </div>
      <div className="relative z-10 w-full max-w-[780px]">{stageContent}</div>
    </div>
  );
}
