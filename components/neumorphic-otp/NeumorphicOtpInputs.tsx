"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";

export type OtpStatus = "idle" | "verifying" | "verified" | "error";

export type NeumorphicOtpInputsProps = {
  digits: string[];
  onChange: (next: string[]) => void;
  status: OtpStatus;
  compact?: boolean;
  focusSignal?: number;
  onSubmit?: () => void;
};

const RAISED_SHADOW =
  "10px 10px 24px rgba(163, 177, 198, 0.55), -10px -10px 24px rgba(255, 255, 255, 0.9)";
const RAISED_SOFT =
  "6px 6px 14px rgba(163, 177, 198, 0.45), -6px -6px 14px rgba(255, 255, 255, 0.95)";
const INSET_SHADOW =
  "inset 5px 5px 10px rgba(163, 177, 198, 0.5), inset -5px -5px 10px rgba(255, 255, 255, 0.95)";
const INSET_SOFT =
  "inset 4px 4px 8px rgba(163, 177, 198, 0.48), inset -4px -4px 8px rgba(255, 255, 255, 0.95)";

type BoxProps = {
  index: number;
  digit: string;
  status: OtpStatus;
  compact: boolean;
  focused: boolean;
  disabled: boolean;
  inputRef: (el: HTMLInputElement | null) => void;
  onFocus: () => void;
  onBlur: () => void;
  onDigitChange: (index: number, raw: string) => void;
  onKeyDown: (index: number, event: React.KeyboardEvent<HTMLInputElement>) => void;
  onPaste: (index: number, event: React.ClipboardEvent<HTMLInputElement>) => void;
};

function OtpBox({
  index,
  digit,
  status,
  compact,
  focused,
  disabled,
  inputRef,
  onFocus,
  onBlur,
  onDigitChange,
  onKeyDown,
  onPaste,
}: BoxProps) {
  const pop = useAnimationControls();
  const filled = digit !== "";
  const verified = status === "verified";
  const isError = status === "error";

  useEffect(() => {
    if (filled) {
      pop.start({
        scale: [0.95, 1.05, 1],
        transition: { duration: 0.2, ease: "easeOut" },
      });
    }
  }, [digit, filled, pop]);

  const ringStyle = focused && !disabled
    ? "0 0 0 2.5px rgba(37, 99, 235, 0.45)"
    : verified
      ? "0 0 0 2px rgba(34, 197, 94, 0.35)"
      : isError
        ? "0 0 0 2px rgba(244, 63, 94, 0.4)"
        : "0 0 0 0px rgba(37, 99, 235, 0)";

  return (
    <div className={`relative ${compact ? "h-10 w-9" : "h-11 w-10"} shrink-0`}>
      <motion.div animate={pop} className="absolute inset-0" initial={false}>
        {/* Recessed well */}
        <div
          className="absolute inset-0 rounded-xl bg-[#EEF2F7]"
          style={{ boxShadow: compact ? INSET_SOFT : INSET_SHADOW }}
        />

        {/* Extruded surface that rises as a digit lands */}
        <motion.div
          initial={false}
          animate={{ opacity: filled ? 1 : 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="absolute inset-0 rounded-xl"
          style={{
            background:
              "linear-gradient(145deg, #FFFFFF 0%, #F1F5FA 55%, #E8EEF6 100%)",
            boxShadow: compact ? RAISED_SOFT : RAISED_SHADOW,
          }}
        />

        {/* Soft focus / state halo */}
        <div
          className="pointer-events-none absolute inset-0 rounded-xl transition-shadow duration-200"
          style={{ boxShadow: ringStyle }}
        />

        {/* Blinking cursor, filled digit, or faint ghost index (1–6) */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {focused && !disabled && !filled ? (
            <motion.span
              aria-hidden
              initial={{ opacity: 1 }}
              animate={{ opacity: [1, 0] }}
              transition={{
                duration: 0.9,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut",
              }}
              className={`w-[2px] rounded-full bg-blue-600 ${
                compact ? "h-4" : "h-5"
              }`}
            />
          ) : filled ? (
            <span
              className={`font-bold tracking-tight ${
                compact ? "text-[17px]" : "text-lg sm:text-xl"
              } ${verified ? "text-emerald-600" : "text-[#1E293B]"}`}
            >
              {digit}
            </span>
          ) : (
            <span
              className={`font-medium text-[#AEB9C8] ${
                compact ? "text-xs" : "text-sm"
              }`}
            >
              {index + 1}
            </span>
          )}
        </div>
      </motion.div>

      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete={index === 0 ? "one-time-code" : "off"}
        maxLength={6}
        value={digit}
        disabled={disabled}
        aria-label={`Digit ${index + 1}`}
        onFocus={(event) => {
          onFocus();
          event.currentTarget.select();
        }}
        onBlur={onBlur}
        onChange={(event) => onDigitChange(index, event.target.value)}
        onKeyDown={(event) => onKeyDown(index, event)}
        onPaste={(event) => onPaste(index, event)}
        className="absolute inset-0 z-10 h-full w-full cursor-text rounded-xl bg-transparent text-center text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-default"
        style={{ colorScheme: "light" }}
      />
    </div>
  );
}

export default function NeumorphicOtpInputs({
  digits,
  onChange,
  status,
  compact = false,
  focusSignal = 0,
  onSubmit,
}: NeumorphicOtpInputsProps) {
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const shake = useAnimationControls();
  const prevFocusSignal = useRef(focusSignal);

  const disabled = status === "verifying" || status === "verified";

  useEffect(() => {
    if (status === "error") {
      shake.start({
        x: [0, -8, 8, -6, 6, -2, 0],
        transition: { duration: 0.42, ease: "easeInOut" },
      });
    }
  }, [status, shake]);

  useEffect(() => {
    if (focusSignal !== prevFocusSignal.current) {
      prevFocusSignal.current = focusSignal;
      const firstEmpty = digits.findIndex((d) => !d);
      const target = firstEmpty === -1 ? 0 : firstEmpty;
      const el = inputs.current[target];
      el?.focus({ preventScroll: true });
      el?.select();
    }
  }, [focusSignal, digits]);

  const focusAt = (index: number) => {
    const clamped = Math.max(0, Math.min(digits.length - 1, index));
    const el = inputs.current[clamped];
    el?.focus({ preventScroll: true });
    el?.select();
  };

  const writeDigits = (start: number, values: string[]) => {
    const next = [...digits];
    values.forEach((value, offset) => {
      const idx = start + offset;
      if (idx < next.length) next[idx] = value;
    });
    onChange(next);
  };

  const handleDigitChange = (index: number, raw: string) => {
    if (disabled) return;
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      writeDigits(index, [""]);
      return;
    }
    if (clean.length === 1) {
      writeDigits(index, [clean]);
      if (index < digits.length - 1) focusAt(index + 1);
      return;
    }
    // Multi-character input (SMS / password-manager autofill)
    const start = clean.length >= digits.length ? 0 : index;
    const slice = clean.slice(0, digits.length - start).split("");
    writeDigits(start, slice);
    const nextFocus =
      start + slice.length >= digits.length
        ? digits.length - 1
        : start + slice.length;
    focusAt(nextFocus);
  };

  const handleKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (disabled) return;

    if (event.key === "Backspace") {
      event.preventDefault();
      if (digits[index]) {
        writeDigits(index, [""]);
      } else if (index > 0) {
        writeDigits(index - 1, [""]);
        focusAt(index - 1);
      }
      return;
    }

    if (event.key === "Delete") {
      event.preventDefault();
      writeDigits(index, [""]);
      return;
    }

    if (/^\d$/.test(event.key) && digits[index]) {
      event.preventDefault();
      writeDigits(index, [event.key]);
      if (index < digits.length - 1) focusAt(index + 1);
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusAt(index - 1);
    } else if (event.key === "ArrowRight" && index < digits.length - 1) {
      event.preventDefault();
      focusAt(index + 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusAt(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusAt(digits.length - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      onSubmit?.();
    }
  };

  const handlePaste = (
    index: number,
    event: React.ClipboardEvent<HTMLInputElement>,
  ) => {
    if (disabled) return;
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    event.preventDefault();

    const start = pasted.length >= digits.length ? 0 : index;
    const slice = pasted.slice(0, digits.length - start).split("");
    writeDigits(start, slice);

    const nextFocus =
      start + slice.length >= digits.length
        ? digits.length - 1
        : start + slice.length;
    focusAt(nextFocus);
  };

  return (
    <motion.div
      animate={shake}
      initial={false}
      role="group"
      aria-label="6-digit verification code"
      className={`flex items-center ${
        compact ? "gap-1.5" : "gap-2 sm:gap-2.5"
      }`}
    >
      {digits.map((digit, index) => (
        <OtpBox
          key={index}
          index={index}
          digit={digit}
          status={status}
          compact={compact}
          focused={focusedIndex === index}
          disabled={disabled}
          inputRef={(el) => {
            inputs.current[index] = el;
          }}
          onFocus={() => setFocusedIndex(index)}
          onBlur={() =>
            setFocusedIndex((current) => (current === index ? null : current))
          }
          onDigitChange={handleDigitChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
        />
      ))}
    </motion.div>
  );
}
