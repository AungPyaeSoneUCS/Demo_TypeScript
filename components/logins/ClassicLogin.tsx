"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Stage = "idle" | "loading" | "success";

type ClassicLoginProps = {
  onStatusChange?: (status: string) => void;
};

const DEMO_EMAIL = "aungpyaesone@ucsy.edu.mm";

function FloatingField({
  id,
  label,
  type,
  value,
  onChange,
  focused,
  setFocused,
}: {
  id: string;
  label: string;
  type: string;
  value: string;
  onChange: (value: string) => void;
  focused: boolean;
  setFocused: (focused: boolean) => void;
}) {
  const active = focused || Boolean(value);

  return (
    <div className="relative">
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoComplete={type === "email" ? "email" : "current-password"}
        className={`h-14 w-full rounded-xl border bg-white px-3.5 pb-1.5 pt-5 text-[13px] font-medium text-[#0F1115] outline-none transition-colors ${
          focused
            ? "border-[#2563EB] ring-2 ring-[#2563EB]/15"
            : "border-slate-200 focus:border-[#2563EB]"
        }`}
      />
      <motion.label
        htmlFor={id}
        initial={false}
        animate={{
          y: active ? -10 : 0,
          scale: active ? 0.78 : 1,
          color: active ? "#2563EB" : "#94A3B8",
        }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        style={{ originX: 0, originY: 0 }}
        className="pointer-events-none absolute left-3.5 top-4 text-[13px] font-medium"
      >
        {label}
      </motion.label>
    </div>
  );
}

export default function ClassicLogin({ onStatusChange }: ClassicLoginProps) {
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState("aungpyaesone");
  const [focusedField, setFocusedField] = useState<"email" | "password" | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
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
    if (stage === "loading") onStatusChange?.("LOGGING IN...");
    else if (stage === "success") onStatusChange?.("LOGGED IN");
    else onStatusChange?.("LOG IN");
  }, [stage, onStatusChange]);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (stage !== "idle") return;
    setStage("loading");
    schedule(() => {
      setStage("success");
      schedule(() => setStage("idle"), 1500);
    }, 1200);
  };

  return (
    <div className="flex h-full w-full items-center justify-center bg-white p-5 text-[#0F1115]">
      <form onSubmit={submit} className="flex w-full max-w-[280px] flex-col">
        <div className="mb-5 flex items-center gap-2 self-start">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2563EB] text-[13px] font-bold text-white shadow-sm shadow-blue-600/25">
            A
          </span>
          <span className="text-[14px] font-bold tracking-[-0.03em] text-[#2563EB]">
            AungPyaeSoneUCS
          </span>
        </div>

        <h2 className="text-[22px] font-bold tracking-[-0.03em] text-[#0F1115]">
          Welcome back
        </h2>
        <p className="mt-1 text-[11px] text-slate-500">Log in to continue</p>

        <div className="mt-5 flex flex-col gap-3">
          <FloatingField
            id="classic-email"
            label="Email"
            type="email"
            value={email}
            onChange={setEmail}
            focused={focusedField === "email"}
            setFocused={(active) => setFocusedField(active ? "email" : null)}
          />
          <FloatingField
            id="classic-password"
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
            focused={focusedField === "password"}
            setFocused={(active) => setFocusedField(active ? "password" : null)}
          />
        </div>

        <motion.button
          type="submit"
          disabled={stage !== "idle"}
          whileTap={stage === "idle" ? { scale: 0.98 } : undefined}
          initial={false}
          animate={{ backgroundColor: stage === "success" ? "#16A34A" : "#2563EB" }}
          transition={{ duration: 0.25 }}
          className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl text-[13px] font-semibold text-white shadow-sm shadow-blue-600/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 focus-visible:ring-offset-2 disabled:cursor-default"
        >
          <AnimatePresence mode="wait" initial={false}>
            {stage === "idle" ? (
              <motion.span
                key="label"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
              >
                Log In
              </motion.span>
            ) : stage === "loading" ? (
              <motion.svg
                key="spinner"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-label="Logging in"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, rotate: 360 }}
                exit={{ opacity: 0 }}
                transition={{
                  opacity: { duration: 0.15 },
                  rotate: { duration: 0.7, ease: "linear", repeat: Infinity },
                }}
              >
                <circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,0.35)" strokeWidth="2.5" />
                <path d="M21 12a9 9 0 0 0-9-9" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
              </motion.svg>
            ) : (
              <motion.svg
                key="check"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-label="Logged in"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 450, damping: 22 }}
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
      </form>
    </div>
  );
}
