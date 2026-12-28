"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Folder,
  Home,
  Menu,
  MessageCircle,
  RotateCcw,
} from "lucide-react";

const DOCK_APPS = [
  { label: "Home", Icon: Home, color: "#3B82F6" },
  { label: "Chat", Icon: MessageCircle, color: "#22C55E" },
  { label: "Folder", Icon: Folder, color: "#F59E0B" },
  { label: "Menu", Icon: Menu, color: "#06B6D4" },
] as const;

type Phase = "waiting" | "message" | "caught";

export default function BadgeCatch({
  onStatusChange,
}: {
  onStatusChange?: (status: string) => void;
}) {
  const [phase, setPhase] = useState<Phase>("waiting");
  const [badge, setBadge] = useState(3);
  const [orbVisible, setOrbVisible] = useState(false);
  const [bounce, setBounce] = useState(false);
  const [runId, setRunId] = useState(0);
  const [orbStart, setOrbStart] = useState({ x: -20, y: -230 });
  const badgeRef = useRef<HTMLSpanElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const statusRef = useRef(onStatusChange);
  statusRef.current = onStatusChange;

  const schedule = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const play = useCallback(() => {
    clearTimers();
    setRunId((id) => id + 1);
    setPhase("waiting");
    setBadge(3);
    setOrbVisible(false);
    setBounce(false);
    statusRef.current?.("WAITING...");

    schedule(() => {
      setPhase("message");
      statusRef.current?.("NEW MESSAGE");
    }, 180);

    schedule(() => {
      const badge = badgeRef.current?.getBoundingClientRect();
      const banner = bannerRef.current?.getBoundingClientRect();
      if (badge && banner) {
        setOrbStart({
          x: banner.left + banner.width * 0.14 - (badge.left + badge.width / 2),
          y: banner.top + banner.height / 2 - (badge.top + badge.height / 2),
        });
      }
      setOrbVisible(true);
    }, 650);

    schedule(() => {
      setOrbVisible(false);
      setBadge(4);
      setBounce(true);
      setPhase("caught");
      statusRef.current?.("BADGE: 4");
    }, 1400);
  }, []);

  useEffect(() => {
    const initial = setTimeout(play, 450);
    return () => {
      clearTimeout(initial);
      clearTimers();
    };
  }, [play]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#2563EB] via-[#06B6D4] to-[#7C3AED] text-white">
      {/* Soft glowing orbs */}
      <div className="pointer-events-none absolute -top-12 -left-10 h-48 w-48 rounded-full bg-white/25 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 right-[-30px] h-44 w-44 rounded-full bg-fuchsia-400/35 blur-3xl" />
      <div className="pointer-events-none absolute bottom-6 left-6 h-36 w-36 rounded-full bg-cyan-200/30 blur-3xl" />

      {/* Replay trigger */}
      <button
        type="button"
        onClick={play}
        className="absolute top-3 right-3 z-30 flex items-center gap-1.5 rounded-full border border-white/40 bg-white/20 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white backdrop-blur-md transition-colors hover:bg-white/30"
      >
        <RotateCcw size={11} />
        REPLAY
      </button>

      {/* Incoming frosted notification banner */}
      <AnimatePresence>
        {phase !== "waiting" && (
          <motion.div
            ref={bannerRef}
            key={`banner-${runId}`}
            initial={{ y: -70, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -70, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="absolute top-4 left-4 z-20 flex w-[calc(100%-88px)] max-w-[280px] items-center gap-2.5 rounded-2xl border border-white/60 bg-white/80 px-3 py-2 text-slate-800 shadow-lg backdrop-blur-md"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-xs font-bold text-white">
              D
            </span>
            <div className="min-w-0 leading-tight">
              <p className="text-[11px] font-semibold">AungPyaeSoneUCS</p>
              <p className="truncate text-[10px] text-slate-600">
                &ldquo;OTP verified. Ship it!&rdquo;
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Frosted glass floating dock */}
      <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-white/30 bg-white/20 px-3.5 py-3 shadow-xl backdrop-blur-md">
        {DOCK_APPS.map(({ label, Icon, color }, index) => {
          const isChat = index === 1;
          return (
            <motion.div
              key={label}
              animate={isChat && bounce ? { scale: [1, 1.35, 0.9, 1.05, 1] } : { scale: 1 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="relative"
            >
              <button
                type="button"
                aria-label={label}
                className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-md"
                style={{ backgroundColor: color }}
              >
                <Icon size={22} strokeWidth={2} />
              </button>

              {isChat && (
                <>
                  <motion.span
                    ref={badgeRef}
                    animate={bounce ? { scale: [1, 1.35, 0.9, 1.05, 1] } : { scale: 1 }}
                    transition={{ duration: 0.55, ease: "easeOut" }}
                    className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold text-white shadow-md ring-2 ring-white/50"
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={badge}
                        initial={{ y: 8, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -8, opacity: 0 }}
                        transition={{ duration: 0.18 }}
                      >
                        {badge}
                      </motion.span>
                    </AnimatePresence>
                  </motion.span>

                  {/* Red notification orb arcing from the banner into the badge */}
                  {orbVisible && (
                    <motion.span
                      key={`orb-${runId}`}
                      initial={{ x: orbStart.x, y: orbStart.y, scale: 0.6, opacity: 0 }}
                      animate={{
                        x: [orbStart.x, orbStart.x * 0.35 + 22, -10, 0],
                        y: [orbStart.y, orbStart.y * 0.68, orbStart.y * 0.3, 0],
                        scale: [0.6, 1.15, 1, 0.3],
                        opacity: [0, 1, 1, 0],
                      }}
                      transition={{ duration: 0.72, ease: "easeInOut" }}
                      className="pointer-events-none absolute -top-1 right-0 z-20 h-5 w-5 rounded-full bg-[#EF4444] shadow-[0_0_14px_3px_rgba(239,68,68,0.65)]"
                    />
                  )}
                </>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
