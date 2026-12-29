"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";

type MorphButtonProps = {
  onStatusChange?: (status: string) => void;
};

export default function MorphButton({ onStatusChange }: MorphButtonProps) {
  const [morphed, setMorphed] = useState(false);

  const toggle = () => {
    const next = !morphed;
    setMorphed(next);
    onStatusChange?.(next ? "MORPHED" : "ADD ITEM");
  };

  return (
    <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_top,_#f8fbff_0%,_#eef4ff_45%,_#e6edf8_100%)] p-6">
      <div className="flex flex-col items-center gap-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">
          Morph action
        </p>

        <motion.button
          type="button"
          aria-label={morphed ? "Add item (icon state)" : "Add item"}
          aria-pressed={morphed}
          onClick={toggle}
          initial={false}
          animate={{ width: morphed ? 44 : 144 }}
          transition={{ type: "spring", stiffness: 440, damping: 28 }}
          className="relative inline-flex h-11 items-center justify-center overflow-hidden rounded-full bg-[#2563EB] text-white shadow-[0_10px_24px_rgba(37,99,235,0.35)] ring-1 ring-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#eef4ff]"
          style={{ width: morphed ? 44 : 144 }}
        >
          <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.22),rgba(255,255,255,0))]" />
          <AnimatePresence mode="wait" initial={false}>
            {morphed ? (
              <motion.span
                key="icon"
                initial={{ opacity: 0, scale: 0.5, rotate: -90 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.5, rotate: 90 }}
                transition={{ type: "spring", stiffness: 520, damping: 28 }}
                className="relative z-10 flex items-center justify-center"
              >
                <Plus size={20} strokeWidth={2.6} aria-hidden="true" />
              </motion.span>
            ) : (
              <motion.span
                key="label"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="relative z-10 whitespace-nowrap px-5 text-sm font-semibold tracking-[-0.01em]"
              >
                Add item
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        <p className="text-[11px] text-slate-500">
          {morphed ? "Tap to expand" : "Tap to morph"}
        </p>
      </div>
    </div>
  );
}
