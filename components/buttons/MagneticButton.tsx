"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

type MagneticButtonProps = {
  onStatusChange?: (status: string) => void;
};

const SPRING = { stiffness: 220, damping: 18, mass: 0.6 };
const MAX_X = 12;
const MAX_Y = 8;
const FACTOR = 0.25;

export default function MagneticButton({ onStatusChange }: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING);
  const y = useSpring(rawY, SPRING);
  const labelX = useSpring(rawX, { ...SPRING, stiffness: 180 });
  const labelY = useSpring(rawY, { ...SPRING, stiffness: 180 });

  const handleMouseMove = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = (event.clientX - (rect.left + rect.width / 2)) * FACTOR;
    const dy = (event.clientY - (rect.top + rect.height / 2)) * FACTOR;
    rawX.set(Math.max(-MAX_X, Math.min(MAX_X, dx)));
    rawY.set(Math.max(-MAX_Y, Math.min(MAX_Y, dy)));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
    onStatusChange?.("HOVER ME");
  };

  const handleMouseEnter = () => {
    onStatusChange?.("TRACKING CURSOR");
  };

  return (
    <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_35%,#ffffff_0%,#f3f4f6_45%,#e7e9ee_100%)] p-6">
      <div className="flex flex-col items-center gap-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">
          Magnetic pull
        </p>

        <motion.button
          ref={ref}
          type="button"
          aria-label="Hover me"
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          style={{ x, y }}
          whileTap={{ scale: 0.96 }}
          className="relative inline-flex items-center justify-center rounded-full bg-[#0B0D12] px-7 py-3 text-sm font-semibold tracking-[-0.01em] text-white shadow-[0_10px_28px_rgba(11,13,18,0.22)] ring-1 ring-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0D12]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f3f4f6]"
        >
          <span className="pointer-events-none absolute inset-0 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.12),rgba(255,255,255,0))]" />
          <motion.span
            style={{ x: labelX, y: labelY }}
            className="relative z-10 whitespace-nowrap"
          >
            Hover me
          </motion.span>
        </motion.button>

        <p className="text-[11px] text-slate-500">Move your cursor near the pill</p>
      </div>
    </div>
  );
}
