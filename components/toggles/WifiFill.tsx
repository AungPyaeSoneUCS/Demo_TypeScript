"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationControls,
} from "framer-motion";

// Concentric Wi-Fi arcs centred at (12, 20.5), radii 5 / 9 / 13
const ARCS = [
  "M 8.46 16.96 A 5 5 0 0 1 15.54 16.96",
  "M 5.64 14.14 A 9 9 0 0 1 18.36 14.14",
  "M 2.81 11.31 A 13 13 0 0 1 21.19 11.31",
];

export default function WifiFill({
  onStatusChange,
}: {
  onStatusChange?: (status: string) => void;
}) {
  const [connected, setConnected] = useState(false);
  const pop = useAnimationControls();
  const popId = useRef(0);

  const toggle = () => {
    const next = !connected;
    setConnected(next);
    onStatusChange?.(next ? "CONNECTED" : "SEARCHING");

    // scale: [1, 0.9, 1.06, 1] using the specified spring physics
    const id = ++popId.current;
    pop.set({ scale: 0.9 });
    void pop.start({
      scale: 1.06,
      transition: { type: "spring", stiffness: 500, damping: 25 },
    }).then(() => {
      if (id !== popId.current) return;
      void pop.start({
        scale: 1,
        transition: { type: "spring", stiffness: 500, damping: 25 },
      });
    });
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#0E1015] text-white">
      {/* Ambient blue glow when connected */}
      <motion.div
        initial={false}
        animate={{ opacity: connected ? 1 : 0 }}
        transition={{ duration: 0.35 }}
        className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#0EA5E9]/12 blur-3xl"
      />

      <div className="relative z-10 flex flex-col items-center">
        <p className="mb-5 text-[10px] font-semibold tracking-[0.22em] text-slate-500">
          WI-FI
        </p>

        <motion.button
          type="button"
          role="switch"
          aria-checked={connected}
          aria-label="Wi-Fi connection"
          onClick={toggle}
          whileTap={{ scale: 0.94 }}
          initial={false}
          animate={{
            backgroundColor: connected ? "#0EA5E9" : "#22252C",
            boxShadow: connected
              ? "0 0 30px rgba(14, 165, 233, 0.5), 0 0 10px rgba(37, 99, 235, 0.35)"
              : "0 2px 8px rgba(0, 0, 0, 0.4)",
          }}
          transition={{ duration: 0.32 }}
          className="relative h-14 w-14 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
        >
          {/* Electric blue gradient wash */}
          <motion.span
            initial={false}
            animate={{ opacity: connected ? 1 : 0 }}
            transition={{ duration: 0.32 }}
            className="absolute inset-0 rounded-full bg-gradient-to-br from-[#2563EB] to-[#0EA5E9]"
          />

          <motion.span
            animate={pop}
            className="relative flex h-full w-full items-center justify-center"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-8 w-8"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {/* Base dot — illuminates first (0ms) */}
              <motion.circle
                cx={12}
                cy={20.5}
                initial={false}
                animate={{
                  fill: connected ? "#FFFFFF" : "#525866",
                  r: connected ? [1.7, 2.15, 1.9] : 1.7,
                  filter: connected
                    ? "drop-shadow(0px 0px 2.5px rgba(255,255,255,0.7))"
                    : "drop-shadow(0px 0px 0px rgba(255,255,255,0))",
                }}
                transition={{
                  fill: { duration: 0.22, delay: 0 },
                  r: { duration: 0.3, delay: 0, ease: "easeOut" },
                  filter: { duration: 0.22, delay: 0 },
                }}
              />

              {/* Three arcs illuminate bottom-to-top at 80ms / 160ms / 240ms */}
              {ARCS.map((d, index) => {
                const delay = (index + 1) * 0.08;
                return (
                  <motion.path
                    key={d}
                    d={d}
                    strokeWidth={2.2}
                    initial={false}
                    animate={{
                      stroke: connected ? "#FFFFFF" : "#525866",
                      opacity: connected ? [0.45, 1] : 0.9,
                      filter: connected
                        ? "drop-shadow(0px 0px 2.5px rgba(255,255,255,0.7))"
                        : "drop-shadow(0px 0px 0px rgba(255,255,255,0))",
                    }}
                    transition={{
                      stroke: { duration: 0.22, delay },
                      opacity: { duration: 0.26, delay, ease: "easeOut" },
                      filter: { duration: 0.22, delay },
                    }}
                  />
                );
              })}
            </svg>
          </motion.span>
        </motion.button>

        <div className="mt-5 h-4 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={connected ? "connected" : "searching"}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className={`block text-[11px] font-semibold tracking-[0.18em] ${
                connected ? "text-[#38BDF8]" : "text-slate-500"
              }`}
            >
              {connected ? "CONNECTED" : "SEARCHING"}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
