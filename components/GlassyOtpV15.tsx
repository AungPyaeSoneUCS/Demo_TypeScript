"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

type Stage = "input" | "verifying" | "connected" | "merged" | "success" | "error";

const CORRECT = ["2", "4", "6", "8"] as const;
const INITIAL = ["", "", "", ""];
const BOX = 56;

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

const DEMO_NAME = "AungPyaeSoneUCS";
const DEMO_EMAIL = "aungpyaesone@ucsy.edu.mm";
const DEMO_PHONE = "09674000113";
const DEMO_REGION = "Myanmar Region";
const DEMO_EMAIL_MASK = "a***s@ucsy.edu.mm";

export default function GlassyOtpV15({
  onStatusChange,
}: {
  onStatusChange?: (status: string) => void;
}) {
  const [stage, setStage] = useState<Stage>("input");
  const [digits, setDigits] = useState<string[]>(INITIAL);
  const [focused, setFocused] = useState(0);
  const [countdown, setCountdown] = useState(25);
  const [runId, setRunId] = useState(0);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const busy = stage === "verifying" || stage === "connected" || stage === "merged";
  const verified = stage === "connected" || stage === "merged" || stage === "success";

  const schedule = (fn: () => void, ms: number) => {
    const t = setTimeout(fn, ms);
    timers.current.push(t);
    return t;
  };

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => {
    return clearTimers;
  }, []);

  useEffect(() => {
    if (stage === "success" || countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, stage]);

  const reset = (announce = true) => {
    clearTimers();
    setStage("input");
    setDigits(INITIAL);
    setFocused(0);
    setCountdown(25);
    setRunId((id) => id + 1);
    if (announce) onStatusChange?.("ENTER CODE");
    requestAnimationFrame(() => inputs.current[0]?.focus());
  };

  const setAt = (index: number, value: string) => {
    setDigits((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleChange = (index: number, value: string) => {
    if (busy) return;
    const digit = value.replace(/\D/g, "").slice(-1);
    setAt(index, digit);
    if (digit && index < 3) {
      inputs.current[index + 1]?.focus();
      setFocused(index + 1);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (busy) return;
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus();
      setFocused(index - 1);
    }
    if (e.key === "ArrowLeft" && index > 0) inputs.current[index - 1]?.focus();
    if (e.key === "ArrowRight" && index < 3) inputs.current[index + 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    if (busy) return;
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
    if (!pasted) return;
    e.preventDefault();
    const next = INITIAL.slice();
    pasted.split("").forEach((ch, i) => (next[i] = ch));
    setDigits(next);
    const focusIndex = Math.min(pasted.length, 3);
    inputs.current[focusIndex]?.focus();
    setFocused(focusIndex);
  };

  const runVerification = async (code: string[]) => {
    if (busy) return;
    const wrong = code.some((d, i) => d !== CORRECT[i]);
    if (wrong || code.some((d) => d === "")) {
      clearTimers();
      setStage("error");
      onStatusChange?.("WRONG CODE");
      schedule(() => {
        setDigits(INITIAL);
        setStage("input");
        onStatusChange?.("ENTER CODE");
        inputs.current[0]?.focus();
        setFocused(0);
      }, 650);
      return;
    }

    clearTimers();
    setStage("verifying");
    onStatusChange?.("VERIFYING...");
    await wait(700);
    setStage("connected");
    onStatusChange?.("VERIFIED");
    await wait(750);
    setStage("merged");
    onStatusChange?.("MERGING...");
    await wait(900);
    setStage("success");
    onStatusChange?.("YOU'RE VERIFIED");
  };

  const submit = () => runVerification(digits);

  const tryWrong = () => {
    if (busy) return;
    const wrong = ["9", "1", "3", "7"];
    setDigits(wrong);
    setRunId((id) => id + 1);
    runVerification(wrong);
  };

  const refill = async () => {
    if (busy) return;
    clearTimers();
    setStage("input");
    setDigits(INITIAL);
    setFocused(0);
    onStatusChange?.("AUTO-FILLING...");
    for (let i = 0; i < CORRECT.length; i++) {
      await wait(i === 0 ? 180 : 220);
      const value = CORRECT[i];
      setDigits((prev) => {
        const next = [...prev];
        next[i] = value;
        return next;
      });
      setFocused(Math.min(i + 1, 3));
      inputs.current[Math.min(i + 1, 3)]?.focus();
    }
    await wait(280);
    runVerification([...CORRECT]);
  };

  const resend = () => {
    if (busy || countdown > 0) return;
    setCountdown(25);
    onStatusChange?.("CODE RESENT");
  };

  const showGrid = stage !== "input" && stage !== "error";
  const complete = digits.every((d) => d !== "");

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center overflow-y-auto overflow-x-hidden px-4 py-6"
      style={{
        backgroundImage:
          "radial-gradient(ellipse at 20% 15%, rgba(255,214,170,0.22), transparent 35%), radial-gradient(ellipse at 80% 70%, rgba(120,90,70,0.25), transparent 40%), linear-gradient(160deg, #3a2a22 0%, #5a4336 35%, #2a211d 100%)",
      }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[url('https://images.unsplash.com/photo-1521017432531-fbd92d768814?q=80&w=1200&auto=format&fit=crop')] bg-cover bg-center opacity-35 saturate-[0.7]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(255,236,214,0.18),transparent_55%),linear-gradient(180deg,rgba(20,14,12,0.18),rgba(10,8,7,0.52))]" />

      <LayoutGroup id="otp-v15">
        <motion.div
          layout
          className="relative z-10 w-full max-w-[380px] rounded-[32px] border border-white/20 bg-black/45 p-7 shadow-[0_24px_80px_rgba(0,0,0,0.55)] backdrop-blur-2xl"
        >
          <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent" />

          <div className="flex justify-center">
            <motion.div
              layoutId="heroBadge"
              className={`relative flex h-12 w-12 items-center justify-center border shadow-lg ${
                stage === "success"
                  ? "rounded-full border-emerald-400/50 bg-emerald-500 text-white shadow-[0_0_28px_rgba(34,197,94,0.45)]"
                  : "rounded-full border-white/25 bg-white/15 text-white"
              }`}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
            >
              {stage === "success" ? (
                <motion.span
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 26 }}
                >
                  <Check size={22} strokeWidth={2.6} />
                </motion.span>
              ) : (
                <Mail size={20} />
              )}
            </motion.div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {stage === "success" ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="mt-5 text-center"
              >
                <h2 className="text-[28px] font-semibold tracking-tight text-white">
                  You&apos;re verified
                </h2>
                <p className="mx-auto mt-2 max-w-[290px] text-sm leading-relaxed text-white/65">
                  Your email is confirmed and this browser is now trusted. Welcome back,{" "}
                  <span className="font-medium text-white/90">{DEMO_NAME}</span>.
                </p>

                <div className="mt-6 space-y-3 text-left">
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-md">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white/85">
                        <Mail size={17} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white">Email confirmed</p>
                        <p className="truncate text-xs text-white/55">{DEMO_EMAIL}</p>
                      </div>
                    </div>
                    <CheckCircle2 size={20} className="shrink-0 text-emerald-400" />
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-md">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white/85">
                        <ShieldCheck size={17} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white">Device trusted</p>
                        <p className="truncate text-xs text-white/55">
                          {DEMO_PHONE} · {DEMO_REGION} · 30 days
                        </p>
                      </div>
                    </div>
                    <CheckCircle2 size={20} className="shrink-0 text-emerald-400" />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onStatusChange?.("CONTINUE")}
                  className="mt-6 flex h-12 w-full items-center justify-center rounded-xl bg-white px-4 text-sm font-semibold text-neutral-900 transition-transform active:scale-[0.99]"
                >
                  Continue <span className="ml-2">→</span>
                </button>
                <button
                  type="button"
                  onClick={() => reset(true)}
                  className="mt-4 inline-flex items-center gap-2 text-xs text-white/55 transition-colors hover:text-white/85"
                >
                  <RefreshCw size={13} />
                  Replay demo
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="input"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="mt-5 text-center"
              >
                <h2 className="text-xl font-semibold tracking-tight text-white">
                  Check your inbox
                </h2>
                <p className="mx-auto mt-2 max-w-[280px] text-sm leading-relaxed text-white/65">
                  Enter the 4-digit code we sent to{" "}
                  <span className="font-medium text-white/90">{DEMO_EMAIL_MASK}</span>
                  <span className="mt-1 block text-[11px] text-white/45">
                    {DEMO_PHONE} · {DEMO_REGION}
                  </span>
                </p>

                <div className="mt-7 flex justify-center">
                  <motion.div
                    layout
                    className="relative"
                    style={{
                      width: showGrid ? BOX * 2 + 14 : BOX * 4 + 12 * 3,
                      height: showGrid ? BOX * 2 + 14 : BOX,
                    }}
                    transition={{ type: "spring", stiffness: 340, damping: 28 }}
                  >
                    {showGrid && (
                      <svg
                        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                        viewBox={`0 0 ${BOX * 2 + 14} ${BOX * 2 + 14}`}
                      >
                        <defs>
                          <filter id="glowLine" x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur stdDeviation="2.5" result="blur" />
                            <feMerge>
                              <feMergeNode in="blur" />
                              <feMergeNode in="SourceGraphic" />
                            </feMerge>
                          </filter>
                        </defs>
                        <motion.line
                          x1={BOX / 2}
                          y1={BOX / 2}
                          x2={BOX * 1.5 + 14}
                          y2={BOX * 1.5 + 14}
                          stroke="rgba(110, 231, 183, 0.95)"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          filter="url(#glowLine)"
                          initial={{ pathLength: 0, opacity: 0 }}
                          animate={{
                            pathLength: stage === "connected" || stage === "merged" ? 1 : 0,
                            opacity: stage === "connected" || stage === "merged" ? 1 : 0,
                          }}
                          transition={{ duration: 0.55, ease: "easeInOut" }}
                        />
                        <motion.line
                          x1={BOX * 1.5 + 14}
                          y1={BOX / 2}
                          x2={BOX / 2}
                          y2={BOX * 1.5 + 14}
                          stroke="rgba(110, 231, 183, 0.95)"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          filter="url(#glowLine)"
                          initial={{ pathLength: 0, opacity: 0 }}
                          animate={{
                            pathLength: stage === "connected" || stage === "merged" ? 1 : 0,
                            opacity: stage === "connected" || stage === "merged" ? 1 : 0,
                          }}
                          transition={{ duration: 0.55, ease: "easeInOut", delay: 0.05 }}
                        />
                        <motion.circle
                          cx={BOX + 7}
                          cy={BOX + 7}
                          r="18"
                          fill="rgba(52, 211, 153, 0.35)"
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{
                            scale: stage === "connected" || stage === "merged" ? [0.4, 1.2, 1] : 0,
                            opacity: stage === "connected" || stage === "merged" ? [0, 0.9, 0.55] : 0,
                          }}
                          transition={{ duration: 0.45, ease: "easeOut", delay: 0.2 }}
                        />
                      </svg>
                    )}

                    {digits.map((digit, index) => {
                      const col = index === 0 || index === 2 ? 0 : 1;
                      const row = index < 2 ? 0 : 1;
                      const x = showGrid ? col * (BOX + 14) : index * (BOX + 12);
                      const y = showGrid ? row * (BOX + 14) : 0;
                      const isFocused = focused === index && stage === "input";
                      const isError = stage === "error";
                      const mergedAway = stage === "merged";

                      return (
                        <motion.div
                          key={index}
                          layout
                          animate={{
                            x: mergedAway ? BOX / 2 + 7 : x,
                            y: mergedAway ? BOX / 2 + 7 : y,
                            scale: mergedAway ? 0.35 : 1,
                            opacity: mergedAway ? 0 : 1,
                          }}
                          transition={{ type: "spring", stiffness: 340, damping: 26 }}
                          className="absolute left-0 top-0"
                          style={{ width: BOX, height: BOX }}
                        >
                          <motion.div
                            animate={isError ? { x: [0, -10, 10, -8, 8, 0] } : { x: 0 }}
                            transition={{ duration: 0.38, ease: "easeInOut" }}
                            className="h-full w-full"
                          >
                            <div
                              className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl border text-2xl font-semibold text-white backdrop-blur-md transition-colors duration-300 ${
                                verified
                                  ? "border-emerald-400/50 bg-emerald-500/25 shadow-[0_0_0_1px_rgba(74,222,128,0.15)]"
                                  : isError
                                    ? "border-rose-500/80 bg-rose-500/15"
                                    : "border-white/15 bg-white/10"
                              } ${isFocused && !isError ? "ring-2 ring-white/55 ring-offset-0" : ""}`}
                            >
                              <input
                                ref={(el) => {
                                  inputs.current[index] = el;
                                }}
                                inputMode="numeric"
                                autoComplete={index === 0 ? "one-time-code" : "off"}
                                maxLength={1}
                                value={digit}
                                disabled={busy}
                                onFocus={() => setFocused(index)}
                                onChange={(e) => handleChange(index, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(index, e)}
                                onPaste={handlePaste}
                                className="absolute inset-0 h-full w-full cursor-text bg-transparent text-center text-2xl font-semibold text-white caret-white outline-none disabled:cursor-default"
                                aria-label={`Digit ${index + 1}`}
                              />
                              <AnimatePresence>
                                {digit && (
                                  <motion.span
                                    key={`${runId}-${index}-${digit}`}
                                    initial={{ scale: 0.6, opacity: 0, y: 4 }}
                                    animate={{ scale: 1, opacity: 1, y: 0 }}
                                    exit={{ scale: 0.6, opacity: 0 }}
                                    transition={{ type: "spring", stiffness: 520, damping: 24 }}
                                    className="pointer-events-none"
                                  >
                                    {digit}
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </div>
                          </motion.div>
                        </motion.div>
                      );
                    })}

                    <AnimatePresence>
                      {stage === "merged" && (
                        <motion.div
                          initial={{ scale: 0.2, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          transition={{ type: "spring", stiffness: 420, damping: 24 }}
                          className="absolute flex items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-[0_0_32px_rgba(34,197,94,0.6)]"
                          style={{
                            width: 64,
                            height: 64,
                            left: BOX + 7 - 32,
                            top: BOX + 7 - 32,
                          }}
                        >
                          <motion.svg viewBox="0 0 24 24" className="h-8 w-8" fill="none">
                            <motion.path
                              d="M5 12.5l4.2 4.2L19 7"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              initial={{ pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: 0.45, ease: "easeOut", delay: 0.1 }}
                            />
                          </motion.svg>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </div>

                <motion.button
                  type="button"
                  layout
                  onClick={submit}
                  disabled={busy || (!complete && stage === "input")}
                  className={`mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors duration-300 ${
                    stage === "connected" || stage === "merged"
                      ? "bg-emerald-500 text-white shadow-[0_10px_30px_rgba(16,185,129,0.35)]"
                      : stage === "verifying"
                        ? "bg-white text-neutral-900"
                        : complete
                          ? "bg-white/92 text-neutral-900"
                          : "bg-white/10 text-white/55 border border-white/10"
                  } disabled:cursor-default`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {stage === "verifying" ? (
                      <motion.span
                        key="verifying"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Loader2 size={16} className="animate-spin" />
                        Verifying...
                      </motion.span>
                    ) : stage === "connected" || stage === "merged" ? (
                      <motion.span
                        key="verified"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Check size={16} strokeWidth={2.5} />
                        Verified
                      </motion.span>
                    ) : (
                      <motion.span
                        key="verify"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                      >
                        Verify code
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>

                <p className="mt-5 text-xs text-white/55">
                  Didn&apos;t get a code?{" "}
                  <button
                    type="button"
                    onClick={resend}
                    className="inline-flex items-center gap-1 text-white/75 transition-colors hover:text-white disabled:no-underline"
                    disabled={countdown > 0 || busy}
                  >
                    <RefreshCw size={11} />
                    {countdown > 0 ? `Resend in 0:${String(countdown).padStart(2, "0")}` : "Resend now"}
                  </button>
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>

      <div className="relative z-10 mt-4 flex w-full max-w-[380px] items-center justify-between gap-3 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 text-xs text-white/80 shadow-lg backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="text-white/45">Demo code</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[11px] text-white">
            2 4 6 8
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={tryWrong}
            className="rounded-full px-2 py-1 text-white/65 transition-colors hover:bg-white/10 hover:text-white"
          >
            Try wrong
          </button>
          <button
            type="button"
            onClick={refill}
            className="rounded-full bg-white/10 px-2.5 py-1 text-white transition-colors hover:bg-white/18"
          >
            Refill
          </button>
        </div>
      </div>
    </div>
  );
}
