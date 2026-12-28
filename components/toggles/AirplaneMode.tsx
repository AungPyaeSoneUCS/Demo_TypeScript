"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plane } from "lucide-react";

const TRACK_WIDTH = 188;
const THUMB_SIZE = 56;
const PADDING = 6;
const SLIDE = TRACK_WIDTH - THUMB_SIZE - PADDING * 2; // 120px

export default function AirplaneMode({
  onStatusChange,
}: {
  onStatusChange?: (status: string) => void;
}) {
  const [on, setOn] = useState(false);

  const toggle = () => {
    const next = !on;
    setOn(next);
    onStatusChange?.(next ? "IN FLIGHT" : "ONLINE");
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#0E1015] text-white">
      {/* Ambient amber glow when in flight */}
      <motion.div
        initial={false}
        animate={{ opacity: on ? 1 : 0 }}
        transition={{ duration: 0.35 }}
        className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#F59E0B]/12 blur-3xl"
      />

      <div className="relative z-10 flex flex-col items-center">
        <p className="mb-5 text-[10px] font-semibold tracking-[0.22em] text-slate-500">
          AIRPLANE MODE
        </p>

        {/* Dark matte toggle track */}
        <motion.button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Airplane mode"
          onClick={toggle}
          whileTap={{ scale: 0.94 }}
          initial={false}
          animate={{
            borderColor: on
              ? "rgba(245, 158, 11, 0.6)"
              : "rgba(255, 255, 255, 0.08)",
            boxShadow: on
              ? "0 0 28px rgba(245, 158, 11, 0.18)"
              : "0 0 0px rgba(245, 158, 11, 0)",
          }}
          transition={{ duration: 0.3 }}
          style={{ width: TRACK_WIDTH, height: 72 }}
          className="relative rounded-xl border bg-[#22252C] outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
        >
          {/* Sliding rounded-square thumb */}
          <motion.span
            initial={false}
            animate={{
              x: on ? SLIDE : 0,
              backgroundColor: on ? "#F59E0B" : "#2D313A",
              boxShadow: on
                ? "0 0 24px rgba(245, 158, 11, 0.55), 0 0 8px rgba(245, 158, 11, 0.35)"
                : "0 2px 6px rgba(0, 0, 0, 0.4)",
            }}
            transition={{
              x: { type: "spring", stiffness: 450, damping: 30 },
              backgroundColor: { duration: 0.28 },
              boxShadow: { duration: 0.28 },
            }}
            style={{ width: THUMB_SIZE, height: THUMB_SIZE, left: PADDING, top: 7 }}
            className="absolute rounded-xl"
          />

          {/* Plane travels with the thumb, then overshoots slightly as it levels out */}
          <motion.span
            initial={false}
            animate={{ x: on ? SLIDE : 0 }}
            transition={{ type: "spring", stiffness: 450, damping: 30 }}
            style={{ width: THUMB_SIZE, height: THUMB_SIZE, left: PADDING, top: 7 }}
            className="pointer-events-none absolute flex items-center justify-center"
          >
            <motion.span
              initial={false}
              animate={{
                x: on ? [0, 6, 0] : [0, -4, 0],
                rotate: on ? 0 : -45,
                scale: on ? [1, 1.1, 1] : 0.92,
                color: on ? "#14161B" : "#71717A",
              }}
              transition={{
                x: { duration: 0.45, ease: "easeOut" },
                rotate: { type: "spring", stiffness: 380, damping: 26 },
                scale: { duration: 0.45, ease: "easeOut" },
                color: { duration: 0.25 },
              }}
              className="flex items-center justify-center"
            >
              <Plane
                size={25}
                strokeWidth={on ? 2.3 : 1.9}
                fill={on ? "currentColor" : "none"}
              />
            </motion.span>
          </motion.span>
        </motion.button>

        <div className="mt-5 h-4 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={on ? "in-flight" : "online"}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className={`block text-[11px] font-semibold tracking-[0.18em] ${
                on ? "text-[#F59E0B]" : "text-slate-500"
              }`}
            >
              {on ? "IN FLIGHT" : "ONLINE"}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
