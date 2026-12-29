"use client";

import { useState } from "react";
import { motion } from "framer-motion";

type GlowButtonProps = {
  onStatusChange?: (status: string) => void;
};

export default function GlowButton({ onStatusChange }: GlowButtonProps) {
  const [lit, setLit] = useState(true);

  const handleClick = () => {
    const next = !lit;
    setLit(next);
    onStatusChange?.(next ? "GLOWING" : "DIMMED");
  };

  return (
    <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_35%,#ffffff_0%,#f3f4f6_45%,#e7e9ee_100%)] p-6">
      <div className="flex flex-col items-center gap-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">
          Edge glow
        </p>

        <div className="relative inline-flex">
          {/* Ambient halo */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[3px] rounded-full blur-md"
            animate={{ opacity: lit ? 0.6 : 0.18 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <motion.div
              className="absolute left-1/2 top-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2"
              style={{
                background:
                  "conic-gradient(from 0deg, transparent 0%, transparent 18%, #38BDF8 28%, #5CE1E6 38%, #6366F1 48%, transparent 62%, transparent 100%)",
              }}
              animate={{ rotate: 360 }}
              transition={{ duration: 3.2, ease: "linear", repeat: Infinity }}
            />
          </motion.div>

          {/* 2px border wrapper */}
          <motion.button
            type="button"
            aria-label="Upgrade"
            aria-pressed={lit}
            onClick={handleClick}
            className="relative inline-flex rounded-full p-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5CE1E6]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f3f4f6]"
            animate={{
              boxShadow: lit
                ? "0 0 0 1px rgba(92,225,230,0.08), 0 10px 30px rgba(56,189,248,0.18)"
                : "0 0 0 1px rgba(255,255,255,0.04), 0 8px 20px rgba(15,23,42,0.12)",
            }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <span className="absolute inset-0 overflow-hidden rounded-full">
              <motion.span
                className="absolute left-1/2 top-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2"
                style={{
                  background:
                    "conic-gradient(from 0deg, transparent 0%, transparent 18%, #38BDF8 28%, #5CE1E6 38%, #6366F1 48%, transparent 62%, transparent 100%)",
                }}
                animate={{ rotate: 360, opacity: lit ? 1 : 0.35 }}
                transition={{
                  rotate: { duration: 3.2, ease: "linear", repeat: Infinity },
                  opacity: { duration: 0.35, ease: "easeOut" },
                }}
              />
            </span>

            <span className="relative z-10 inline-flex min-w-[148px] items-center justify-center gap-2 rounded-full bg-[#0B0D12] px-7 py-3 text-sm font-semibold tracking-[-0.01em] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
              <span className="text-[15px] leading-none text-[#8BE9F3]">✦</span>
              <span>Upgrade</span>
            </span>
          </motion.button>
        </div>

        <p className="text-[11px] text-slate-500">
          {lit ? "Tap to dim the beam" : "Tap to relight the beam"}
        </p>
      </div>
    </div>
  );
}
