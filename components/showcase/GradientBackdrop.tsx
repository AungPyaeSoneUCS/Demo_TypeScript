"use client";

import { motion, useReducedMotion } from "framer-motion";

const BLOBS = [
  {
    className:
      "top-[-14%] left-[-10%] h-[38rem] w-[38rem] bg-[radial-gradient(circle,var(--aurora-1),transparent_68%)]",
    animate: { x: [0, 70, -30, 0], y: [0, 40, 80, 0], scale: [1, 1.12, 0.96, 1] },
    duration: 26,
  },
  {
    className:
      "top-[4%] right-[-12%] h-[34rem] w-[34rem] bg-[radial-gradient(circle,var(--aurora-2),transparent_68%)]",
    animate: { x: [0, -60, 25, 0], y: [0, 70, -20, 0], scale: [1, 0.94, 1.1, 1] },
    duration: 31,
  },
  {
    className:
      "bottom-[-18%] left-[32%] h-[36rem] w-[36rem] bg-[radial-gradient(circle,var(--aurora-3),transparent_68%)]",
    animate: { x: [0, 45, -55, 0], y: [0, -45, 20, 0], scale: [1, 1.08, 0.95, 1] },
    duration: 36,
  },
];

export default function GradientBackdrop() {
  const reduced = useReducedMotion();

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="aurora-layer" />
      {BLOBS.map((blob, index) => (
        <motion.div
          key={index}
          className={`absolute rounded-full blur-3xl ${blob.className}`}
          animate={reduced ? undefined : blob.animate}
          transition={
            reduced
              ? undefined
              : { duration: blob.duration, ease: "easeInOut", repeat: Infinity }
          }
        />
      ))}
    </div>
  );
}
