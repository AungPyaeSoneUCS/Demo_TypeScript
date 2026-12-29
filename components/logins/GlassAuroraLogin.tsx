"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Stage = "idle" | "loading" | "success";

type GlassAuroraLoginProps = {
  onStatusChange?: (status: string) => void;
};

const DEMO_EMAIL = "aungpyaesone@ucsy.edu.mm";
const LAYOUT_SPRING = { type: "spring", stiffness: 400, damping: 30 } as const;

export default function GlassAuroraLogin({ onStatusChange }: GlassAuroraLoginProps) {
  const [stage, setStage] = useState<Stage>("idle");
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState("aungpyaesone");
  const [focused, setFocused] = useState<"email" | "password" | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const schedule = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => clearTimers, []);

  useEffect(() => {
    if (stage === "loading") onStatusChange?.("SIGNING IN...");
    else if (stage === "success") onStatusChange?.("SIGNED IN");
    else onStatusChange?.("SIGN IN");
  }, [stage, onStatusChange]);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (stage !== "idle") return;
    setStage("loading");
    schedule(() => {
      setStage("success");
      schedule(() => setStage("idle"), 1500);
    }, 1300);
  };

  const collapsed = stage !== "idle";

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0B0D14] p-5 text-white">
      {/* Slowly drifting aurora blobs */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-[#10B981]/40 blur-3xl"
        animate={{ x: [0, 34, -12, 0], y: [0, 26, 48, 0], scale: [1, 1.14, 0.94, 1] }}
        transition={{ duration: 10, ease: "easeInOut", repeat: Infinity }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -right-14 top-10 h-56 w-56 rounded-full bg-[#6366F1]/45 blur-3xl"
        animate={{ x: [0, -28, 18, 0], y: [0, 38, -14, 0], scale: [1, 0.92, 1.16, 1] }}
        transition={{ duration: 12, ease: "easeInOut", repeat: Infinity }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 left-1/4 h-52 w-64 rounded-full bg-[#2563EB]/40 blur-3xl"
        animate={{ x: [0, 26, -30, 0], y: [0, -24, 14, 0], scale: [1, 1.1, 0.95, 1] }}
        transition={{ duration: 8, ease: "easeInOut", repeat: Infinity }}
      />

      <form
        onSubmit={submit}
        className="relative z-10 flex w-full max-w-[270px] flex-col"
      >
        <h2 className="text-[22px] font-bold tracking-[-0.03em] text-white">Sign in</h2>
        <p className="mt-1 text-[11px] text-white/55">Good to see you again.</p>

        <div className="mt-5 flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="aurora-email" className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">
              Email
            </label>
            <input
              id="aurora-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              onFocus={() => setFocused("email")}
              onBlur={() => setFocused(null)}
              autoComplete="email"
              className={`h-11 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 text-[12px] text-white placeholder-white/35 backdrop-blur-md outline-none transition-all ${
                focused === "email"
                  ? "ring-2 ring-indigo-400/50 border-indigo-400/60"
                  : "focus:ring-2 focus:ring-indigo-400/50"
              }`}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="aurora-password" className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">
              Password
            </label>
            <input
              id="aurora-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              onFocus={() => setFocused("password")}
              onBlur={() => setFocused(null)}
              autoComplete="current-password"
              className={`h-11 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 text-[12px] text-white placeholder-white/35 backdrop-blur-md outline-none transition-all ${
                focused === "password"
                  ? "ring-2 ring-indigo-400/50 border-indigo-400/60"
                  : "focus:ring-2 focus:ring-indigo-400/50"
              }`}
            />
          </div>
        </div>

        <div className="mt-5 flex w-full justify-center">
          <motion.button
            layout
            type="submit"
            disabled={stage !== "idle"}
            whileTap={stage === "idle" ? { scale: 0.97 } : undefined}
            transition={LAYOUT_SPRING}
            animate={{
              backgroundColor:
                stage === "success"
                  ? "#22C55E"
                  : collapsed
                    ? "#4F46E5"
                    : "rgba(99,102,241,0.001)",
              boxShadow: collapsed
                ? "0 0 28px rgba(99,102,241,0.65)"
                : "0 10px 26px rgba(79,70,229,0.35)",
            }}
            className={`relative inline-flex h-11 items-center justify-center overflow-hidden text-[13px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D14] disabled:cursor-default ${
              collapsed ? "w-12 rounded-full bg-[#4F46E5]" : "w-full rounded-xl bg-gradient-to-r from-indigo-400 to-blue-500"
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {stage === "idle" ? (
                <motion.span
                  key="label"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="whitespace-nowrap"
                >
                  Sign In
                </motion.span>
              ) : stage === "loading" ? (
                <motion.svg
                  key="spinner"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, rotate: 360 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    opacity: { duration: 0.15 },
                    rotate: { duration: 0.75, ease: "linear", repeat: Infinity },
                  }}
                  aria-label="Signing in"
                >
                  <circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,0.3)" strokeWidth="2.5" />
                  <path d="M21 12a9 9 0 0 0-9-9" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
                </motion.svg>
              ) : (
                <motion.svg
                  key="check"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: "spring", stiffness: 450, damping: 22 }}
                  aria-label="Signed in"
                >
                  <motion.path
                    d="m5 12.5 4.5 4.5L19 7.5"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                </motion.svg>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </form>
    </div>
  );
}
