"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { FormEvent, ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2, RotateCcw, Sparkles } from "lucide-react";
import NeumorphicOtpInputs from "./NeumorphicOtpInputs";
import type { OtpStatus } from "./NeumorphicOtpInputs";
import Padlock3D from "./Padlock3D";

export type { OtpStatus } from "./NeumorphicOtpInputs";

const RAISED_SHADOW =
  "10px 10px 24px rgba(163, 177, 198, 0.55), -10px -10px 24px rgba(255, 255, 255, 0.9)";
const PRESSED_SHADOW =
  "inset 3px 3px 8px rgba(163, 177, 198, 0.45), inset -3px -3px 8px rgba(255, 255, 255, 0.9)";
const PILL_SHADOW =
  "4px 4px 10px rgba(163, 177, 198, 0.42), -4px -4px 10px rgba(255, 255, 255, 0.92)";

const LENGTH = 6;
const EXPIRY_SECONDS = 10 * 60;
const INITIAL_DIGITS = Array<string>(LENGTH).fill("");

/* Segment 10 demo choreography: digits 1–6 at ~0.5s cadence, verify at ~00:07.0 */
const INITIAL_DEMO_LEAD_IN_MS = 4000;
const REPLAY_DEMO_LEAD_IN_MS = 1200;
const DEMO_TYPE_INTERVAL_MS = 500;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function formatClock(totalSeconds: number) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/* -------------------------------------------------------------------------- */
/*  Centered soft-UI viewport canvas (full-screen route + scaled preview mode)  */
/* -------------------------------------------------------------------------- */

export type NeumorphicOtpCanvasProps = {
  children: ReactNode;
  compact?: boolean;
  fullScreen?: boolean;
};

export function NeumorphicOtpCanvas({
  children,
  compact = false,
  fullScreen = false,
}: NeumorphicOtpCanvasProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ cw: 780, ch: 600 });
  const [naturalHeight, setNaturalHeight] = useState(compact ? 355 : 420);
  const [desktop, setDesktop] = useState(true);

  useIsomorphicLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const read = () => {
      const rect = stage.getBoundingClientRect();
      const nextDesktop = window.innerWidth >= 768;
      setDesktop(nextDesktop);
      setSize({
        cw: rect.width || window.innerWidth,
        ch: fullScreen
          ? window.innerHeight
          : rect.height || window.innerHeight,
      });
      if (measureRef.current) {
        setNaturalHeight(measureRef.current.offsetHeight || 420);
      }
    };

    read();
    const observer = new ResizeObserver(read);
    observer.observe(stage);
    if (measureRef.current) observer.observe(measureRef.current);
    window.addEventListener("resize", read);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", read);
    };
  }, [fullScreen]);

  const stackedMobile = fullScreen && !desktop;
  const baseWidth = stackedMobile
    ? Math.max(280, Math.min(440, size.cw - 32))
    : compact
      ? 600
      : 780;

  const scale = stackedMobile
    ? 1
    : fullScreen
      ? Math.max(
          0.5,
          Math.min(
            1,
            (size.cw - 56) / baseWidth,
            (size.ch - 80) / Math.max(1, naturalHeight),
          ),
        )
      : Math.min(
          1,
          (size.cw - 28) / baseWidth,
          (size.ch - 24) / Math.max(1, naturalHeight),
        );

  return (
    <div
      ref={stageRef}
      className={`relative z-10 flex w-full items-center justify-center bg-[#EEF2F7] ${
        fullScreen
          ? "min-h-dvh overflow-x-hidden px-4 py-12 sm:px-8"
          : "h-full overflow-hidden"
      }`}
      style={{ colorScheme: "light" }}
    >
      {/* Soft studio lighting on the cool off-white canvas */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 18% 12%, rgba(255,255,255,0.85), transparent 65%), radial-gradient(ellipse 65% 60% at 88% 90%, rgba(163,177,198,0.18), transparent 65%)",
        }}
      />

      <div
        className={`relative z-10 flex-shrink-0 ${fullScreen ? "my-auto" : ""}`}
        style={{
          width: baseWidth * scale,
          height: naturalHeight * scale,
        }}
      >
        <div
          ref={measureRef}
          className="absolute left-0 top-0"
          style={{
            width: baseWidth,
            transform: scale < 0.999 ? `scale(${scale})` : undefined,
            transformOrigin: "top left",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                    Split 2-column card & OTP state machine                   */
/* -------------------------------------------------------------------------- */

export type NeumorphicOtpCardProps = {
  onStatusChange?: (status: string) => void;
  compact?: boolean;
  autoDemo?: boolean;
};

export default function NeumorphicOtpCard({
  onStatusChange,
  compact = false,
  autoDemo = false,
}: NeumorphicOtpCardProps) {
  const [status, setStatus] = useState<OtpStatus>("idle");
  const [digits, setDigits] = useState<string[]>(INITIAL_DIGITS);
  const [secondsLeft, setSecondsLeft] = useState(EXPIRY_SECONDS);
  const [focusSignal, setFocusSignal] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [pressed, setPressed] = useState(false);

  const timers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const demoTimers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const demoRunning = useRef(false);

  const clearTimers = useCallback(() => {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current.clear();
  }, []);

  const clearDemoTimers = useCallback(() => {
    demoTimers.current.forEach((t) => clearTimeout(t));
    demoTimers.current.clear();
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
    return t;
  }, []);

  const scheduleDemo = useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      demoTimers.current.delete(t);
      fn();
    }, ms);
    demoTimers.current.add(t);
    return t;
  }, []);

  useEffect(
    () => () => {
      clearTimers();
      clearDemoTimers();
    },
    [clearTimers, clearDemoTimers],
  );

  const stopAutoDemo = useCallback(() => {
    demoRunning.current = false;
    clearDemoTimers();
  }, [clearDemoTimers]);

  const runAutoDemo = useCallback(
    (leadInMs: number) => {
      clearDemoTimers();
      clearTimers();
      demoRunning.current = true;
      setDigits(INITIAL_DIGITS);
      setStatus("idle");
      setNotice(null);
      setPressed(false);
      setSecondsLeft(EXPIRY_SECONDS);

      // Focus the first box slightly ahead of digit 1 so its cursor blinks first
      scheduleDemo(() => {
        setFocusSignal((n) => n + 1);
      }, Math.max(0, leadInMs - 350));

      for (let i = 0; i < LENGTH; i++) {
        scheduleDemo(() => {
          setDigits((prev) => {
            const next = [...prev];
            next[i] = String(i + 1);
            return next;
          });
          setFocusSignal((n) => n + 1);
        }, leadInMs + i * DEMO_TYPE_INTERVAL_MS);
      }

      scheduleDemo(() => {
        demoRunning.current = false;
        setStatus("verified");
      }, leadInMs + LENGTH * DEMO_TYPE_INTERVAL_MS);
    },
    [clearDemoTimers, clearTimers, scheduleDemo],
  );

  // Segment 10 auto-demo playback: cancelled as soon as the viewer interacts.
  useEffect(() => {
    if (!autoDemo) return;
    runAutoDemo(INITIAL_DEMO_LEAD_IN_MS);

    const onPointerDown = () => {
      if (demoRunning.current) stopAutoDemo();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (demoRunning.current) stopAutoDemo();
    };

    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown, true);
      stopAutoDemo();
    };
  }, [autoDemo, runAutoDemo, stopAutoDemo]);

  const complete = digits.every(Boolean);
  const busy = status === "verifying";

  // Report state machine transitions up to the showcase status pill.
  useEffect(() => {
    if (status === "verified") onStatusChange?.("VERIFIED");
    else if (status === "verifying") onStatusChange?.("VERIFYING...");
    else if (status === "error") onStatusChange?.("INCOMPLETE CODE");
    else if (complete) onStatusChange?.("READY TO VERIFY");
    else onStatusChange?.("ENTER CODE");
  }, [status, complete, onStatusChange]);

  // 10:00 expiry countdown.
  useEffect(() => {
    if (status === "verified" || secondsLeft <= 0) return;
    const t = setTimeout(
      () => setSecondsLeft((s) => Math.max(0, s - 1)),
      1000,
    );
    return () => clearTimeout(t);
  }, [secondsLeft, status]);

  const handleDigitsChange = useCallback(
    (next: string[]) => {
      stopAutoDemo();
      setDigits(next);
      if (status === "error") setStatus("idle");
      if (notice) setNotice(null);
    },
    [status, notice, stopAutoDemo],
  );

  const resetAll = useCallback(() => {
    stopAutoDemo();
    clearTimers();
    setDigits(INITIAL_DIGITS);
    setStatus("idle");
    setSecondsLeft(EXPIRY_SECONDS);
    setNotice(null);
    setPressed(false);
    setFocusSignal((n) => n + 1);
  }, [clearTimers, stopAutoDemo]);

  const handleReplay = useCallback(() => {
    resetAll();
    if (autoDemo) {
      runAutoDemo(REPLAY_DEMO_LEAD_IN_MS);
    }
  }, [autoDemo, resetAll, runAutoDemo]);

  const handleVerify = useCallback(() => {
    if (status === "verifying") return;
    if (status === "verified") {
      handleReplay();
      return;
    }
    if (!digits.every(Boolean)) {
      stopAutoDemo();
      clearTimers();
      setNotice(null);
      setStatus("error");
      setFocusSignal((n) => n + 1);
      schedule(() => {
        setStatus((current) => (current === "error" ? "idle" : current));
      }, 1700);
      return;
    }

    stopAutoDemo();
    clearTimers();
    setNotice(null);
    setPressed(false);
    setStatus("verified");
  }, [
    status,
    digits,
    clearTimers,
    schedule,
    handleReplay,
    stopAutoDemo,
  ]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleVerify();
  };

  const handleResend = () => {
    if (busy) return;
    resetAll();
    setNotice("New verification code sent");
    schedule(() => setNotice(null), 2400);
  };

  const handleAutoFill = () => {
    if (busy || status === "verified") return;
    stopAutoDemo();
    clearTimers();
    setStatus("idle");
    setNotice(null);
    setDigits(INITIAL_DIGITS);
    for (let i = 0; i < LENGTH; i++) {
      schedule(() => {
        setDigits((prev) => {
          const next = [...prev];
          next[i] = String(i + 1);
          return next;
        });
      }, 60 + i * 75);
    }
  };

  const pressedVisual = pressed || busy;

  const statusContent = (() => {
    if (status === "verified") {
      return (
        <motion.span
          key="verified"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          aria-label="✓ Access verified successfully"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600"
        >
          <Check size={13} strokeWidth={3} aria-hidden className="shrink-0" />
          <span>Access verified successfully</span>
        </motion.span>
      );
    }
    if (status === "verifying") {
      return (
        <motion.span
          key="verifying"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="text-xs font-medium text-blue-600"
        >
          Checking secure code...
        </motion.span>
      );
    }
    if (status === "error") {
      return (
        <motion.span
          key="error"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="text-xs font-medium text-rose-500"
        >
          Please enter all 6 digits to unlock
        </motion.span>
      );
    }
    if (notice) {
      return (
        <motion.span
          key={`notice-${notice}`}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="text-xs font-medium text-blue-600"
        >
          {notice}
        </motion.span>
      );
    }
    return (
      <motion.span
        key="protected"
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="text-xs text-slate-400"
      >
        Protected by secure verification
      </motion.span>
    );
  })();

  return (
    <div className="w-full max-w-[780px]">
      <div
        className={`w-full max-w-[780px] rounded-[32px] bg-[#EEF2F7] ${
          compact ? "p-6" : "p-6 sm:p-8"
        }`}
        style={{ boxShadow: RAISED_SHADOW, colorScheme: "light" }}
      >
        <div
          className={`grid items-center ${
            compact
              ? "grid-cols-2 gap-6"
              : "grid-cols-1 gap-8 md:grid-cols-2"
          }`}
        >
          {/* Left: 3D padlock stage → emerald checkmark medallion */}
          <Padlock3D
            status={status}
            filledCount={digits.filter(Boolean).length}
            compact={compact}
          />

          {/* Right: authentication form */}
          <form onSubmit={handleSubmit} noValidate className="flex flex-col">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              AUTHENTICATION
            </p>
            <h2
              className={`mt-1.5 font-bold leading-tight text-slate-800 ${
                compact ? "text-2xl" : "text-2xl sm:text-3xl"
              }`}
            >
              Verify Your Identity
            </h2>
            <p
              className={`mt-2 leading-relaxed text-slate-500 ${
                compact ? "text-[11px]" : "text-xs sm:text-[13px]"
              }`}
            >
              Enter the six-digit verification code to unlock protected access
              to your account.
            </p>

            <div className={compact ? "mt-5" : "mt-6"}>
              <NeumorphicOtpInputs
                digits={digits}
                onChange={handleDigitsChange}
                status={status}
                compact={compact}
                focusSignal={focusSignal}
                onSubmit={handleVerify}
              />
            </div>

            {/* Extruded CTA with tactile inset pressed state */}
            <motion.button
              type="submit"
              disabled={busy}
              whileTap={{ scale: 0.98 }}
              onPointerDown={() => setPressed(true)}
              onPointerUp={() => setPressed(false)}
              onPointerCancel={() => setPressed(false)}
              onPointerLeave={() => setPressed(false)}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") setPressed(true);
              }}
              onKeyUp={() => setPressed(false)}
              onBlur={() => setPressed(false)}
              className={`group relative flex w-full items-center justify-center rounded-xl text-xs font-bold uppercase tracking-widest outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 ${
                compact ? "mt-4 h-10" : "mt-5 h-11"
              } ${status === "verified" ? "text-emerald-600" : "text-blue-600"} ${
                busy ? "cursor-wait" : "cursor-pointer"
              }`}
              aria-label={
                status === "verified" ? "Verified — click to replay" : undefined
              }
            >
              {/* Outer elevation layer (fades out while depressed) */}
              <span
                aria-hidden
                className={`pointer-events-none absolute inset-0 rounded-xl bg-[#EEF2F7] transition-opacity duration-200 ${
                  pressedVisual ? "opacity-0" : "opacity-100"
                }`}
                style={{ boxShadow: RAISED_SHADOW }}
              />
              {/* Surface + inset press shadow */}
              <span
                aria-hidden
                className={`pointer-events-none absolute inset-0 rounded-xl transition-shadow duration-150 ${
                  pressedVisual ? "bg-[#E9EEF5]" : ""
                }`}
                style={{
                  boxShadow: pressedVisual ? PRESSED_SHADOW : undefined,
                }}
              />

              <span className="relative z-10 flex h-full w-full items-center justify-center gap-2">
                <AnimatePresence mode="wait" initial={false}>
                  {busy ? (
                    <motion.span
                      key="busy"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex items-center gap-2"
                    >
                      <Loader2 size={14} className="animate-spin" />
                      VERIFYING...
                    </motion.span>
                  ) : status === "verified" ? (
                    <motion.span
                      key="done"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="inline-flex items-center gap-1.5"
                    >
                      <Check size={15} strokeWidth={3} />
                      VERIFIED
                    </motion.span>
                  ) : (
                    <motion.span
                      key="verify"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                    >
                      VERIFY ACCESS
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </motion.button>

            {/* Live status line */}
            <div
              aria-live="polite"
              className={`flex min-h-[20px] items-center ${
                compact ? "mt-2.5" : "mt-3.5"
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {statusContent}
              </AnimatePresence>
            </div>

            {/* Expiry + resend footer */}
            <div
              className={`flex items-center justify-between border-t border-white/70 ${
                compact ? "mt-3 pt-3" : "mt-4 pt-4"
              }`}
            >
              <span className="text-[11px] tabular-nums text-slate-400">
                {secondsLeft > 0 ? "Code expires in " : "Code expired · "}
                <span className="font-semibold text-slate-500">
                  {formatClock(secondsLeft)}
                </span>
              </span>
              <button
                type="button"
                onClick={handleResend}
                disabled={busy}
                className="text-[10px] font-bold uppercase tracking-wider text-blue-600 transition-all hover:text-blue-700 focus-visible:outline-none focus-visible:underline active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                RESEND CODE
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Subtle replay / demo helper strip on the canvas */}
      <div
        className={`flex items-center justify-between px-1 ${
          compact ? "mt-3" : "mt-5"
        }`}
      >
        <motion.button
          type="button"
          onClick={handleAutoFill}
          disabled={busy || status === "verified"}
          whileTap={{ scale: 0.95 }}
          style={{ boxShadow: PILL_SHADOW }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#EEF2F7] px-2.5 py-1.5 text-[10px] font-semibold tracking-wide text-slate-500 transition-colors hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/30 disabled:cursor-default disabled:opacity-45"
        >
          <Sparkles size={11} className="text-blue-600/80" />
          Try 1 2 3 4 5 6
        </motion.button>

        <motion.button
          type="button"
          onClick={handleReplay}
          aria-label="Reset verification"
          whileTap={{ scale: 0.95 }}
          style={{ boxShadow: PILL_SHADOW }}
          className="group inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#EEF2F7] px-2.5 py-1.5 text-[10px] font-semibold tracking-wide text-slate-400 transition-colors hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/30"
        >
          <RotateCcw
            size={11}
            className="transition-transform duration-300 group-hover:-rotate-45"
          />
          Replay
        </motion.button>
      </div>
    </div>
  );
}
