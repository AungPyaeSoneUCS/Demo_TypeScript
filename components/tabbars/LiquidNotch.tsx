"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { Heart, Home, Search, User } from "lucide-react";

const BAR_HEIGHT = 68;
const NOTCH_DEPTH = 25;
const NOTCH_HALF = 38;

const TABS = [
  { id: "home", label: "HOME", Icon: Home },
  { id: "search", label: "SEARCH", Icon: Search },
  { id: "likes", label: "LIKES", Icon: Heart },
  { id: "profile", label: "PROFILE", Icon: User },
] as const;

type TabId = (typeof TABS)[number]["id"];

function notchPath(cx: number, width: number) {
  return [
    "M 0 0",
    `L ${cx - NOTCH_HALF} 0`,
    `C ${cx - 30} 0, ${cx - 21} ${NOTCH_DEPTH}, ${cx} ${NOTCH_DEPTH}`,
    `C ${cx + 21} ${NOTCH_DEPTH}, ${cx + 30} 0, ${cx + NOTCH_HALF} 0`,
    `L ${width} 0`,
    `L ${width} ${BAR_HEIGHT}`,
    "L 0 " + BAR_HEIGHT,
    "Z",
  ].join(" ");
}

export default function LiquidNotch({
  onStatusChange,
}: {
  onStatusChange?: (status: string) => void;
}) {
  const [active, setActive] = useState<TabId>("home");
  const [barWidth, setBarWidth] = useState(360);
  const barRef = useRef<HTMLDivElement>(null);

  const tabX = (index: number) => (barWidth / TABS.length) * (index + 0.5);
  const targetX = useMotionValue(tabX(0));
  const springX = useSpring(targetX, { stiffness: 380, damping: 30 });
  const pathD = useTransform(springX, (cx) => notchPath(cx, barWidth));

  useEffect(() => {
    const element = barRef.current;
    if (!element) return;
    const measure = () => setBarWidth(element.clientWidth || 360);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const index = TABS.findIndex((tab) => tab.id === active);
    targetX.set(tabX(index < 0 ? 0 : index));
  }, [active, barWidth, targetX]);

  const activeIndex = TABS.findIndex((tab) => tab.id === active);
  const ActiveIcon = TABS[activeIndex < 0 ? 0 : activeIndex].Icon;

  const handleSelect = (tab: (typeof TABS)[number], index: number) => {
    setActive(tab.id);
    targetX.set(tabX(index));
    onStatusChange?.(`NOTCH ON ${tab.label}`);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F1F5F9] text-slate-800">
      {/* Subtle card placeholders */}
      <div className="space-y-4 px-6 pt-7 pb-28">
        <div className="h-2.5 w-28 rounded-full bg-slate-300/80" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-32 rounded-2xl bg-white/80 p-3 shadow-sm">
            <div className="h-16 rounded-xl bg-emerald-100/80" />
            <div className="mt-3 h-2.5 w-3/4 rounded-full bg-slate-200" />
          </div>
          <div className="h-32 rounded-2xl bg-white/80 p-3 shadow-sm">
            <div className="h-16 rounded-xl bg-slate-200/80" />
            <div className="mt-3 h-2.5 w-2/3 rounded-full bg-slate-200" />
          </div>
        </div>
        <div className="h-20 rounded-2xl bg-white/80 p-4 shadow-sm">
          <div className="h-2.5 w-1/2 rounded-full bg-slate-200" />
          <div className="mt-3 h-2.5 w-1/3 rounded-full bg-slate-100" />
        </div>
      </div>

      {/* White bottom bar with animated concave SVG notch */}
      <div
        ref={barRef}
        className="absolute bottom-0 left-1/2 w-[360px] max-w-full -translate-x-1/2"
      >
        <svg
          width="100%"
          height={BAR_HEIGHT}
          viewBox={`0 0 ${barWidth} ${BAR_HEIGHT}`}
          className="block drop-shadow-[0_-6px_18px_rgba(15,23,42,0.06)]"
          aria-hidden="true"
        >
          <motion.path d={pathD} fill="#FFFFFF" />
        </svg>

        {/* Emerald bubble nestled inside the liquid cutout */}
        <motion.div
          style={{ x: springX }}
          className="pointer-events-none absolute top-[-18px] left-0 -ml-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#10B981] text-white shadow-lg shadow-emerald-500/35 ring-4 ring-[#F1F5F9]"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={active}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="flex items-center justify-center"
            >
              <ActiveIcon
                size={19}
                strokeWidth={2}
                fill={active === "likes" ? "currentColor" : "none"}
              />
            </motion.span>
          </AnimatePresence>
        </motion.div>

        {/* Tab hit targets */}
        <div className="absolute inset-x-0 bottom-0 top-0 flex">
          {TABS.map((tab, index) => {
            const isActive = active === tab.id;
            const Icon = tab.Icon;
            return (
              <button
                key={tab.id}
                type="button"
                aria-label={tab.label}
                aria-current={isActive ? "page" : undefined}
                onClick={() => handleSelect(tab, index)}
                className="flex flex-1 items-end justify-center pb-3.5 outline-none focus-visible:bg-emerald-50"
              >
                {!isActive && (
                  <Icon size={20} strokeWidth={1.75} className="text-slate-400" />
                )}
                <span className="sr-only">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
