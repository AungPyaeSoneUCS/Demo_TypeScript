"use client";

import { useId } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { OtpStatus } from "./NeumorphicOtpInputs";

export type Padlock3DProps = {
  status: OtpStatus;
  filledCount?: number;
  compact?: boolean;
};

const RAISED_SHADOW =
  "10px 10px 24px rgba(163, 177, 198, 0.55), -10px -10px 24px rgba(255, 255, 255, 0.9)";
const INSET_SHADOW =
  "inset 5px 5px 10px rgba(163, 177, 198, 0.5), inset -5px -5px 10px rgba(255, 255, 255, 0.95)";

export default function Padlock3D({
  status,
  filledCount = 0,
  compact = false,
}: Padlock3DProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const shackleGradientId = `shackle-metal-${uid}`;
  const slotGradientId = `keyhole-slot-${uid}`;

  const verifying = status === "verifying";
  const verified = status === "verified";
  const progress = Math.min(6, Math.max(0, filledCount)) / 6;

  return (
    <div
      className={`flex flex-col justify-between rounded-[28px] border border-white/60 bg-[#EEF2F7] ${
        compact ? "min-h-[228px] p-4" : "min-h-[280px] p-5"
      }`}
      style={{ boxShadow: INSET_SHADOW, colorScheme: "light" }}
    >
      {/* Morph stage — fixed flex area so the footer never shifts */}
      <div className="relative flex flex-1 items-center justify-center py-2">
        {/* Ambient floor light inside the recessed tray */}
        <motion.div
          aria-hidden
          animate={{
            opacity: verified ? 0.22 : verifying ? 0.35 : 0.35 + progress * 0.35,
            scale: verified ? 0.8 : 1 + progress * 0.15,
            backgroundColor: verified
              ? "rgba(34, 197, 94, 0.28)"
              : "rgba(37, 99, 235, 0.18)",
          }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="pointer-events-none absolute h-40 w-40 rounded-full blur-2xl"
        />

        <AnimatePresence mode="wait" initial={false}>
        {verified ? (
          /* ---------- Emerald checkmark medallion ---------- */
          <motion.div
            key="medallion"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{
              scale: 0.85,
              opacity: 0,
              transition: { duration: 0.2, ease: "easeIn" },
            }}
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
            className="relative flex items-center justify-center"
          >
            {/* Soft emerald aura */}
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-7 rounded-full bg-emerald-400/20 blur-2xl"
            />

            {/* Expanding confirmation ripple */}
            <motion.div
              aria-hidden
              initial={{ scale: 0.85, opacity: 0.65 }}
              animate={{ scale: 1.55, opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.05 }}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-emerald-400/50"
            />

            <div
              className={`relative flex items-center justify-center rounded-full bg-[#EEF2F7] ${
                compact ? "h-24 w-24" : "h-28 w-28"
              }`}
              style={{
                background:
                  "linear-gradient(145deg, #FFFFFF 0%, #F6F9FD 55%, #EBF1F8 100%)",
                boxShadow: `${RAISED_SHADOW}, inset 2px 3px 5px rgba(255,255,255,0.95), inset -3px -4px 8px rgba(163,177,198,0.22)`,
              }}
            >
              <svg
                viewBox="0 0 52 52"
                fill="none"
                aria-hidden
                className={compact ? "h-12 w-12" : "h-14 w-14"}
                style={{
                  filter: "drop-shadow(0 3px 6px rgba(34, 197, 94, 0.22))",
                }}
              >
                <motion.path
                  d="M14 27l8 8 16-16"
                  stroke="#22C55E"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{
                    duration: 0.45,
                    ease: "easeInOut",
                  }}
                />
              </svg>
            </div>
          </motion.div>
        ) : (
          /* ---------- 3D Neumorphic Padlock ---------- */
          <motion.div
            key="padlock"
            initial={{ opacity: 0, scale: 0.9, filter: "blur(6px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{
              opacity: 0,
              scale: 0.85,
              filter: "blur(6px)",
              transition: { duration: 0.25, ease: "easeOut" },
            }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformPerspective: 700 }}
            className={`relative ${
              compact ? "h-[134px] w-[116px]" : "h-[158px] w-[132px]"
            }`}
          >
            {/* Soft contact shadow on the recessed floor */}
            <div className="pointer-events-none absolute inset-x-0 -bottom-3 flex justify-center">
              <motion.div
                aria-hidden
                animate={{
                  scaleX: verifying ? 0.75 : 1 - progress * 0.12,
                  opacity: verifying ? 0.35 : 0.55,
                }}
                transition={{ duration: 0.4 }}
                className="h-5 w-28 rounded-full bg-[#94A3B8]/50 blur-md"
              />
            </div>

            {/* Metallic U-shackle (lifts as you type and unlocks on verify) */}
            <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center">
              <motion.div
                animate={{
                  y: verifying ? -13 : -progress * 7,
                  rotate: verifying
                    ? [0, -3.5, 3, 0]
                    : status === "error"
                      ? [0, -4, 4, -2, 0]
                      : 0,
                }}
                transition={{
                  y: { type: "spring", stiffness: 300, damping: 18 },
                  rotate: { duration: 0.38, ease: "easeInOut" },
                }}
                className={
                  compact ? "h-[70px] w-[82px]" : "h-[82px] w-[96px]"
                }
              >
              <svg
                viewBox="0 0 96 82"
                className="h-full w-full overflow-visible"
                style={{
                  filter: "drop-shadow(4px 7px 6px rgba(148, 163, 184, 0.4))",
                }}
              >
                <defs>
                  <linearGradient
                    id={shackleGradientId}
                    x1="8"
                    y1="0"
                    x2="88"
                    y2="0"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#B6C2D3" />
                    <stop offset="18%" stopColor="#EEF3FA" />
                    <stop offset="32%" stopColor="#FFFFFF" />
                    <stop offset="52%" stopColor="#D5DFEB" />
                    <stop offset="74%" stopColor="#ACB9CC" />
                    <stop offset="100%" stopColor="#E5ECF4" />
                  </linearGradient>
                </defs>
                {/* Base metal tube */}
                <path
                  d="M20 80 L20 40 A28 28 0 0 1 76 40 L76 80"
                  fill="none"
                  stroke={`url(#${shackleGradientId})`}
                  strokeWidth={15}
                  strokeLinecap="round"
                />
                {/* Specular top-left highlight */}
                <path
                  d="M20 80 L20 40 A28 28 0 0 1 76 40 L76 80"
                  fill="none"
                  stroke="rgba(255,255,255,0.85)"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  transform="translate(-2.5, -1.5)"
                />
                {/* Inner cylindrical shade */}
                <path
                  d="M20 80 L20 40 A28 28 0 0 1 76 40 L76 80"
                  fill="none"
                  stroke="rgba(100,116,139,0.22)"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  transform="translate(2.5, 1.5)"
                />
              </svg>
              </motion.div>
            </div>

            {/* Matte white 3D ceramic body */}
            <div className="absolute inset-x-0 bottom-0 flex justify-center">
              <motion.div
                animate={{ y: verifying ? -4 : 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 22 }}
                className={`relative ${
                  compact ? "h-[88px] w-[112px]" : "h-[102px] w-[128px]"
                }`}
              >
              {/* Extruded bottom rim for 3D slab thickness */}
              <div className="absolute inset-0 translate-y-[5px] rounded-[26px] bg-gradient-to-b from-[#D3DCE8] to-[#C3CEDD]" />

              {/* Front matte face */}
              <div
                className="absolute inset-0 flex items-center justify-center rounded-[26px]"
                style={{
                  background:
                    "linear-gradient(145deg, #FFFFFF 0%, #F5F8FC 45%, #E4EBF4 100%)",
                  boxShadow:
                    "10px 14px 26px rgba(163, 177, 198, 0.45), -6px -8px 18px rgba(255, 255, 255, 0.95), inset 2px 3px 6px rgba(255, 255, 255, 1), inset -3px -4px 8px rgba(163, 177, 198, 0.32)",
                }}
              >
                {/* Top-left specular sheen */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-[26px]"
                  style={{
                    background:
                      "radial-gradient(120% 90% at 18% 12%, rgba(255,255,255,0.95), transparent 55%)",
                  }}
                />

                {/* Keyhole glow halo */}
                <motion.div
                  aria-hidden
                  animate={
                    verifying
                      ? { opacity: [0.55, 1, 0.7], scale: [1, 1.35, 1.15] }
                      : {
                          opacity: 0.35 + progress * 0.55,
                          scale: 1 + progress * 0.2,
                        }
                  }
                  transition={
                    verifying
                      ? { duration: 0.42, repeat: 1, ease: "easeInOut" }
                      : { duration: 0.35, ease: "easeOut" }
                  }
                  className="pointer-events-none absolute h-20 w-20 rounded-full bg-blue-500/35 blur-xl"
                />

                {/* Ceramic bezel collar */}
                <div
                  className={`relative flex items-center justify-center rounded-full bg-[#EDF2F8] ${
                    compact ? "h-14 w-14" : "h-16 w-16"
                  }`}
                  style={{
                    boxShadow:
                      "3px 4px 9px rgba(163,177,198,0.32), -2px -2px 6px rgba(255,255,255,0.95), inset 1px 1px 2px rgba(255,255,255,0.9)",
                  }}
                >
                  {/* Royal-blue keyhole cylinder */}
                  <div
                    className={`flex items-center justify-center rounded-full ${
                      compact ? "h-11 w-11" : "h-12 w-12"
                    }`}
                    style={{
                      background:
                        "linear-gradient(145deg, #60A5FA 0%, #2563EB 48%, #1D4ED8 100%)",
                      boxShadow:
                        "inset 3px 4px 7px rgba(30, 58, 138, 0.5), inset -2px -2px 5px rgba(147, 197, 253, 0.55), 0 1px 2px rgba(255, 255, 255, 0.95)",
                    }}
                  >
                    <svg viewBox="0 0 44 44" className="h-full w-full" aria-hidden>
                      <defs>
                        <linearGradient
                          id={slotGradientId}
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="0%" stopColor="#0B1528" />
                          <stop offset="100%" stopColor="#1E293B" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M22 10.5a5.5 5.5 0 0 0-2.4 10.45l-.8 11.05a3.2 3.2 0 0 0 6.4 0l-.8-11.05A5.5 5.5 0 0 0 22 10.5Z"
                        fill={`url(#${slotGradientId})`}
                      />
                    </svg>
                  </div>
                </div>
              </div>
              </motion.div>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </div>

      {/* Footer strip */}
      <div className="mt-2 flex items-center justify-between">
        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400">
          SECURE ACCESS
        </span>
        <span className="flex items-center gap-1.5">
          <motion.span
            animate={{
              backgroundColor: verified ? "#22C55E" : "#2563EB",
              scale: verifying ? [1, 1.35, 1] : 1,
            }}
            transition={
              verifying
                ? { duration: 0.45, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0.3 }
            }
            className="h-1.5 w-1.5 rounded-full shadow-[0_0_8px_rgba(37,99,235,0.45)]"
          />
          <span className="text-[10px] font-medium text-slate-500">
            Session Protected
          </span>
        </span>
      </div>
    </div>
  );
}
