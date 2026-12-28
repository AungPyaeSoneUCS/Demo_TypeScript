"use client";

import { useRef, useState, type UIEvent } from "react";
import { motion } from "framer-motion";
import { Film, Home, Search, User } from "lucide-react";

const TABS = [
  { id: "home", label: "Home", Icon: Home },
  { id: "search", label: "Search", Icon: Search },
  { id: "reels", label: "Reels", Icon: Film },
  { id: "profile", label: "Profile", Icon: User },
] as const;

export default function HideOnScroll({
  onStatusChange,
}: {
  onStatusChange?: (status: string) => void;
}) {
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string>("home");
  const lastTop = useRef(0);

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const top = event.currentTarget.scrollTop;
    const delta = top - lastTop.current;

    if (delta > 6 && top > 10 && !hidden) {
      setHidden(true);
      onStatusChange?.("BAR HIDDEN");
    } else if (delta < -6 && hidden) {
      setHidden(false);
      onStatusChange?.("SCROLL UP · BACK");
    }

    lastTop.current = top;
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F1F5F9]">
      {/* Scrollable skeleton feed */}
      <div
        onScroll={handleScroll}
        className="thin-scroll h-full overflow-y-auto px-4 pt-6 pb-24"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="h-3.5 w-28 rounded-full bg-slate-300/90" />
          <div className="h-6 w-6 rounded-full bg-slate-300/70" />
        </div>

        <div className="space-y-3">
          {Array.from({ length: 10 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl bg-white p-3.5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-2.5 w-2/5 rounded-full bg-slate-300/80" />
                  <div className="h-2 w-1/4 rounded-full bg-slate-200" />
                </div>
              </div>
              <div
                className={`mt-3 rounded-xl ${
                  index % 3 === 0
                    ? "bg-gradient-to-r from-rose-100 to-orange-100"
                    : "bg-slate-100"
                }`}
                style={{ height: index % 2 === 0 ? 86 : 62 }}
              />
              <div className="mt-3 space-y-2">
                <div className="h-2.5 w-11/12 rounded-full bg-slate-200" />
                <div className="h-2.5 w-3/5 rounded-full bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll hint */}
      <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full bg-slate-900/75 px-3 py-1 text-[10px] font-medium tracking-wide text-white/90 backdrop-blur-sm">
        SCROLL INSIDE PREVIEW
      </div>

      {/* Direction-aware bottom tab bar */}
      <motion.div
        initial={false}
        animate={{
          y: hidden ? "100%" : "0%",
          opacity: hidden ? 0 : 1,
        }}
        transition={
          hidden
            ? { duration: 0.25, ease: "easeIn" }
            : { type: "spring", stiffness: 450, damping: 32 }
        }
        className="absolute inset-x-0 bottom-0 flex h-[68px] items-center justify-around border-t border-slate-200 bg-white"
      >
        {TABS.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              aria-label={label}
              aria-current={isActive ? "page" : undefined}
              onClick={() => setActive(id)}
              className={`flex flex-col items-center gap-1 transition-colors ${
                isActive ? "text-[#EF4444]" : "text-slate-400"
              }`}
            >
              <Icon
                size={20}
                strokeWidth={isActive ? 2.2 : 1.75}
                fill={isActive ? "currentColor" : "none"}
              />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          );
        })}
      </motion.div>
    </div>
  );
}
