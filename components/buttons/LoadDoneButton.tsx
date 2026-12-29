"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type LoadState = "idle" | "loading" | "done";

type LoadDoneButtonProps = {
  onStatusChange?: (status: string) => void;
};

export default function LoadDoneButton({ onStatusChange }: LoadDoneButtonProps) {
  const [state, setState] = useState<LoadState>("idle");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => clearTimers, []);

  const handleClick = () => {
    if (state !== "idle") return;
    clearTimers();
    setState("loading");
    onStatusChange?.("LOADING");

    timers.current.push(
      setTimeout(() => {
        setState("done");
        onStatusChange?.("DONE");
      }, 1200),
    );

    timers.current.push(
      setTimeout(() => {
        setState("idle");
        onStatusChange?.("SUBMIT");
      }, 2700),
    );
  };

  const isCircle = state !== "idle";
  const bg = state === "done" ? "#22C55E" : "#2563EB";

  return (
    <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_top,_#f8fbff_0%,_#eef4ff_45%,_#e6edf8_100%)] p-6">
      <div className="flex flex-col items-center gap-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">
          Submit action
        </p>

        <motion.button
          type="button"
          aria-label={state === "idle" ? "Submit" : state === "loading" ? "Submitting" : "Done"}
          aria-busy={state === "loading"}
          onClick={handleClick}
          initial={false}
          animate={{
            width: isCircle ? 44 : 144,
            backgroundColor: bg,
            boxShadow:
              state === "done"
                ? "0 10px 24px rgba(34,197,94,0.35)"
                : "0 10px 24px rgba(37,99,235,0.35)",
          }}
          transition={{
            width: { type: "spring", stiffness: 420, damping: 28 },
            backgroundColor: { duration: 0.2, ease: "easeOut" },
            boxShadow: { duration: 0.2, ease: "easeOut" },
          }}
          className="relative inline-flex h-11 items-center justify-center overflow-hidden rounded-full text-white ring-1 ring-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#eef4ff] disabled:cursor-default"
          disabled={state !== "idle"}
          style={{ width: isCircle ? 44 : 144 }}
        >
          <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.22),rgba(255,255,255,0))]" />

          <AnimatePresence mode="wait" initial={false}>
            {state === "idle" && (
              <motion.span
                key="label"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="relative z-10 whitespace-nowrap px-5 text-sm font-semibold tracking-[-0.01em]"
              >
                Submit
              </motion.span>
            )}

            {state === "loading" && (
              <motion.span
                key="spinner"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="relative z-10 flex items-center justify-center"
              >
                <motion.svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.75, repeat: Infinity, ease: "linear" }}
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="8.5"
                    stroke="rgba(255,255,255,0.28)"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5"
                    stroke="white"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </motion.svg>
              </motion.span>
            )}

            {state === "done" && (
              <motion.span
                key="done"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: [0.8, 1.12, 1] }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="relative z-10 flex items-center justify-center"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <motion.path
                    d="M5 12.5l4.2 4.2L19 7.2"
                    stroke="white"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  />
                </svg>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        <p className="text-[11px] text-slate-500">
          {state === "idle" ? "Tap to submit" : state === "loading" ? "Sending..." : "Completed"}
        </p>
      </div>
    </div>
  );
}
