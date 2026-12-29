"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Stage = "idle" | "scanning" | "verified";

type PasskeyLoginProps = {
  onStatusChange?: (status: string) => void;
};

const DEMO_NAME = "AungPyaeSoneUCS";
const DEMO_EMAIL = "aungpyaesone@ucsy.edu.mm";

const POP = { type: "spring", stiffness: 450, damping: 22 } as const;

function FaceIdIcon({ verified, popped }: { verified: boolean; popped: boolean }) {
  return (
    <motion.svg
      width="76"
      height="76"
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      initial={false}
      animate={{
        color: verified ? "#22C55E" : "#FFFFFF",
        scale: verified && popped ? 1.1 : 1,
      }}
      transition={{ scale: POP, color: { duration: 0.35 } }}
      style={{
        filter: verified ? "drop-shadow(0 0 16px rgba(34,197,94,0.45))" : "none",
      }}
    >
      <g stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
        {/* Outer Face ID corners */}
        <path d="M14 34V24a10 10 0 0 1 10-10h10" />
        <path d="M62 14h10a10 10 0 0 1 10 10v10" />
        <path d="M82 62v10a10 10 0 0 1-10 10H62" />
        <path d="M34 82H24a10 10 0 0 1-10-10V62" />
        {/* Eyes */}
        <path d="M36 40v-3" />
        <path d="M60 40v-3" />
        {/* Nose */}
        <path d="M48 41v10l-4 3" />
        {/* Smile */}
        <path d="M37 60c3 4 7 6 11 6s8-2 11-6" />
      </g>
    </motion.svg>
  );
}

export default function PasskeyLogin({ onStatusChange }: PasskeyLoginProps) {
  const [stage, setStage] = useState<Stage>("idle");
  const [popped, setPopped] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const schedule = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => clearTimers, []);

  const startScan = () => {
    if (stage !== "idle") return;
    setStage("scanning");
    onStatusChange?.("SCANNING...");
    schedule(() => {
      setStage("verified");
      setPopped(true);
      onStatusChange?.("SIGNED IN");
      schedule(() => setPopped(false), 180);
    }, 900);
  };

  const reset = () => {
    clearTimers();
    setStage("idle");
    setPopped(false);
    onStatusChange?.("USE PASSKEY");
  };

  const verified = stage === "verified";

  return (
    <div className="flex h-full w-full items-center justify-center bg-[#0B0D14] p-4 text-white">
      <div className="flex w-full max-w-[290px] flex-col items-center text-center">
        <div className="flex min-h-[28px] w-full items-center justify-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.h2
              key={verified ? "welcome" : "glance"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="text-[20px] font-semibold leading-tight tracking-[-0.02em] text-white"
            >
              {verified ? `Welcome back, ${DEMO_NAME}` : "Sign in with a glance"}
            </motion.h2>
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={verified ? "confirmed" : "hint"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-2 max-w-[250px] text-[11px] leading-relaxed text-slate-400"
          >
            {verified
              ? `Passkey confirmed for ${DEMO_EMAIL}.`
              : "Passkeys use Face ID instead of a password."}
          </motion.p>
        </AnimatePresence>

        <motion.div
          className="my-5 flex h-24 w-24 items-center justify-center rounded-[24px] bg-white/[0.03] ring-1 ring-white/[0.06]"
          animate={stage === "scanning" ? { scale: [1, 1.06, 1] } : { scale: 1 }}
          transition={
            stage === "scanning"
              ? { duration: 0.85, ease: "easeInOut" }
              : { duration: 0.2 }
          }
        >
          <FaceIdIcon verified={verified} popped={popped} />
        </motion.div>

        <motion.button
          type="button"
          onClick={startScan}
          disabled={stage !== "idle"}
          whileTap={stage === "idle" ? { scale: 0.96 } : undefined}
          initial={false}
          animate={{
            backgroundColor: verified ? "#22C55E" : "#FFFFFF",
            color: verified ? "#FFFFFF" : "#0B0D14",
          }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex h-11 w-full items-center justify-center rounded-full px-6 text-sm font-semibold tracking-[-0.01em] shadow-[0_10px_28px_rgba(0,0,0,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D14] disabled:cursor-default"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={stage === "scanning" ? "scanning" : verified ? "signed" : "use"}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="whitespace-nowrap"
            >
              {stage === "scanning"
                ? "Scanning..."
                : verified
                  ? "✓ Signed in"
                  : "Use passkey"}
            </motion.span>
          </AnimatePresence>
        </motion.button>

        <button
          type="button"
          onClick={reset}
          className="mt-3 text-[11px] font-medium text-slate-500 transition-colors hover:text-slate-300 focus-visible:outline-none focus-visible:underline"
        >
          Other options
        </button>
      </div>
    </div>
  );
}
