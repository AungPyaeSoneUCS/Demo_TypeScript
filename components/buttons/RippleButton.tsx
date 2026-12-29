"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Ripple = {
  id: number;
  x: number;
  y: number;
};

type RippleButtonProps = {
  onStatusChange?: (status: string) => void;
};

const RIPPLE_SIZE = 56;

export default function RippleButton({ onStatusChange }: RippleButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextId = useRef(0);
  const clearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const spawnRipple = (event: React.PointerEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const id = nextId.current++;
    const ripple: Ripple = {
      id,
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };

    setRipples((prev) => [...prev, ripple]);
    onStatusChange?.("RIPPLING");

    if (clearTimer.current) clearTimeout(clearTimer.current);
    clearTimer.current = setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
      onStatusChange?.("GET STARTED");
    }, 720);
  };

  return (
    <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_top,_#f8fbff_0%,_#eef4ff_45%,_#e6edf8_100%)] p-6">
      <div className="flex flex-col items-center gap-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">
          Touch ripple
        </p>

        <motion.button
          type="button"
          onPointerDown={spawnRipple}
          whileTap={{ scale: 0.97 }}
          className="relative inline-flex items-center justify-center overflow-hidden rounded-full bg-[#EEF2FF] px-7 py-3 text-sm font-bold tracking-[-0.01em] text-[#2563EB] shadow-[0_8px_24px_rgba(37,99,235,0.10)] ring-1 ring-[#2563EB]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#eef4ff]"
        >
          <AnimatePresence>
            {ripples.map((ripple) => (
              <motion.span
                key={ripple.id}
                aria-hidden="true"
                className="pointer-events-none absolute rounded-full bg-blue-500/25"
                style={{
                  width: RIPPLE_SIZE,
                  height: RIPPLE_SIZE,
                  left: ripple.x - RIPPLE_SIZE / 2,
                  top: ripple.y - RIPPLE_SIZE / 2,
                }}
                initial={{ scale: 0, opacity: 0.55 }}
                animate={{ scale: 4, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                onAnimationComplete={() => {
                  setRipples((prev) => prev.filter((item) => item.id !== ripple.id));
                }}
              />
            ))}
          </AnimatePresence>

          <span className="relative z-10 whitespace-nowrap">Get started</span>
        </motion.button>

        <p className="text-[11px] text-slate-500">Click anywhere on the pill</p>
      </div>
    </div>
  );
}
