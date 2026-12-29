"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type OtpCodeLoginProps = {
  onStatusChange?: (status: string) => void;
};

const DEMO_NAME = "AungPyaeSoneUCS";
const MASKED_PHONE = "+95 967 ••• 0113";
const LENGTH = 6;
const INITIAL = Array<string>(LENGTH).fill("");
const POP = { type: "spring", stiffness: 520, damping: 24 } as const;

export default function OtpCodeLogin({ onStatusChange }: OtpCodeLoginProps) {
  const [digits, setDigits] = useState<string[]>(INITIAL);
  const [focused, setFocused] = useState<number | null>(null);
  const [countdown, setCountdown] = useState(27);
  const [verified, setVerified] = useState(false);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  const complete = digits.every(Boolean);

  useEffect(() => {
    if (countdown <= 0 || verified) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, verified]);

  useEffect(() => {
    if (verified) {
      onStatusChange?.("VERIFIED");
    } else if (complete) {
      onStatusChange?.("READY TO VERIFY");
    } else {
      onStatusChange?.("ENTER CODE");
    }
  }, [complete, verified, onStatusChange]);

  const setDigit = (index: number, value: string) => {
    if (verified) return;
    const clean = value.replace(/\D/g, "").slice(-1);
    setDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });
    if (clean && index < LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (verified) return;
    if (event.key === "Backspace") {
      event.preventDefault();
      if (digits[index]) {
        setDigits((prev) => {
          const next = [...prev];
          next[index] = "";
          return next;
        });
      } else if (index > 0) {
        setDigits((prev) => {
          const next = [...prev];
          next[index - 1] = "";
          return next;
        });
        inputs.current[index - 1]?.focus();
      }
    } else if (/^\d$/.test(event.key) && digits[index]) {
      event.preventDefault();
      setDigit(index, event.key);
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < LENGTH - 1) {
      event.preventDefault();
      inputs.current[index + 1]?.focus();
    }
  };

  const handleVerify = () => {
    if (verified) {
      setDigits(INITIAL);
      setVerified(false);
      setCountdown(27);
      setFocused(null);
      return;
    }
    if (complete) setVerified(true);
  };

  const resend = () => {
    if (countdown > 0 || verified) return;
    setDigits(INITIAL);
    setCountdown(27);
    setFocused(null);
    inputs.current[0]?.focus();
  };

  return (
    <div className="flex h-full w-full items-center justify-center bg-white p-5 text-[#0F1115]">
      <div className="flex w-full max-w-[280px] flex-col items-center text-center">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#7C3AED] text-[11px] font-bold text-white">
            A
          </span>
          <span className="text-[14px] font-bold tracking-[-0.03em] text-[#0F1115]">
            {DEMO_NAME}
          </span>
        </div>

        <h2 className="mt-4 text-[20px] font-bold tracking-[-0.03em] text-[#0F1115]">
          Enter the code
        </h2>
        <p className="mt-1 text-[11px] text-slate-500">Sent by SMS to {MASKED_PHONE}</p>

        <div className="mt-6 grid w-full grid-cols-6 gap-2">
          {digits.map((digit, index) => (
            <div key={index} className="relative aspect-square w-full">
              <input
                ref={(el) => {
                  inputs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                aria-label={`Digit ${index + 1}`}
                maxLength={1}
                value={digit}
                disabled={verified}
                onChange={(event) => setDigit(index, event.target.value)}
                onKeyDown={(event) => handleKeyDown(index, event)}
                onFocus={() => setFocused(index)}
                className={`h-full w-full rounded-xl border text-center text-transparent caret-transparent outline-none transition-colors ${
                  focused === index && !verified
                    ? "border-[#2563EB] bg-blue-50/40 ring-2 ring-[#2563EB]/15"
                    : "border-slate-200 bg-slate-50/50"
                }`}
              />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <AnimatePresence mode="popLayout" initial={false}>
                  {digit && (
                    <motion.span
                      key={digit}
                      initial={{ scale: 0.6, opacity: 0.4 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.6, opacity: 0 }}
                      transition={POP}
                      className="text-[18px] font-bold text-[#0F1115]"
                    >
                      {digit}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 h-4 text-[11px]">
          {countdown > 0 ? (
            <span className="text-slate-400">Resend code in 0:{String(countdown).padStart(2, "0")}</span>
          ) : (
            <button
              type="button"
              onClick={resend}
              className="font-semibold text-[#2563EB] hover:underline focus-visible:outline-none focus-visible:underline"
            >
              Resend code
            </button>
          )}
        </div>

        <motion.button
          type="button"
          onClick={handleVerify}
          disabled={!complete && !verified}
          whileTap={complete || verified ? { scale: 0.98 } : undefined}
          initial={false}
          animate={{
            backgroundColor: verified ? "#22C55E" : complete ? "#2563EB" : "#F1F5F9",
            color: complete || verified ? "#FFFFFF" : "#94A3B8",
          }}
          transition={{ duration: 0.25 }}
          className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-xl text-[13px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={verified ? "verified" : "verify"}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              {verified ? "✓ Verified · tap to reset" : "Verify"}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}
