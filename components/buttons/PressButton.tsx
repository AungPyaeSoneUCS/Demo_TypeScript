"use client";

import { useState } from "react";
import { motion } from "framer-motion";

type PressButtonProps = {
  onStatusChange?: (status: string) => void;
};

const SPRING = { type: "spring", stiffness: 520, damping: 24 } as const;

export default function PressButton({ onStatusChange }: PressButtonProps) {
  const [pressed, setPressed] = useState(false);

  return (
    <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_top,_#f8fbff_0%,_#eef4ff_45%,_#e6edf8_100%)] p-6">
      <div className="flex flex-col items-center gap-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">
          Tactile press
        </p>

        <motion.button
          type="button"
          onPointerDown={() => {
            setPressed(true);
            onStatusChange?.("PRESSED");
          }}
          onPointerUp={() => {
            setPressed(false);
            onStatusChange?.("CONTINUE");
          }}
          onPointerLeave={() => {
            if (pressed) {
              setPressed(false);
              onStatusChange?.("CONTINUE");
            }
          }}
          onPointerCancel={() => {
            setPressed(false);
            onStatusChange?.("CONTINUE");
          }}
          initial={false}
          animate={{
            backgroundColor: pressed ? "#1D4ED8" : "#2563EB",
            boxShadow: pressed
              ? "0 2px 6px rgba(29,78,216,0.25)"
              : "0 8px 18px rgba(37,99,235,0.30)",
          }}
          whileTap={{ scale: 0.94, y: 2 }}
          transition={SPRING}
          className="relative inline-flex items-center justify-center rounded-full px-7 py-3 text-sm font-bold tracking-[-0.01em] text-white ring-1 ring-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#eef4ff]"
        >
          <span className="pointer-events-none absolute inset-0 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.18),rgba(255,255,255,0))]" />
          <span className="relative z-10 whitespace-nowrap">Continue</span>
        </motion.button>

        <p className="text-[11px] text-slate-500">Press and hold to feel the sink</p>
      </div>
    </div>
  );
}
