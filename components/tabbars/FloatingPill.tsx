"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { Bookmark, Home, Search, User } from "lucide-react";

type TabId = "home" | "search" | "saved" | "profile";

const TABS = [
  { id: "home", label: "Home", Icon: Home },
  { id: "search", label: "Search", Icon: Search },
  { id: "saved", label: "Saved", Icon: Bookmark },
  { id: "profile", label: "Profile", Icon: User },
] as const;

export default function FloatingPill({
  onStatusChange,
}: {
  onStatusChange?: (status: string) => void;
}) {
  const [active, setActive] = useState<TabId>("saved");
  const uid = useId();

  const handleSelect = (id: TabId) => {
    setActive(id);
    onStatusChange?.("OUTLINE → FILLED");
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F1F5F9] text-slate-800">
      {/* Skeleton mini-app content */}
      <div className="space-y-4 px-6 pt-7 pb-28">
        <div className="flex items-center justify-between">
          <div className="h-3 w-24 rounded-full bg-slate-300/80" />
          <div className="h-7 w-7 rounded-full bg-slate-300/70" />
        </div>

        <div className="h-28 rounded-2xl bg-gradient-to-br from-slate-200 to-slate-300/60 p-4">
          <div className="h-2.5 w-20 rounded-full bg-slate-400/50" />
          <div className="mt-3 h-2.5 w-36 rounded-full bg-slate-400/35" />
          <div className="mt-2 h-2.5 w-24 rounded-full bg-slate-400/25" />
        </div>

        <div className="space-y-3 rounded-2xl bg-white/80 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-orange-100" />
            <div className="flex-1 space-y-2">
              <div className="h-2.5 w-3/4 rounded-full bg-slate-200" />
              <div className="h-2 w-1/2 rounded-full bg-slate-100" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-sky-100" />
            <div className="flex-1 space-y-2">
              <div className="h-2.5 w-2/3 rounded-full bg-slate-200" />
              <div className="h-2 w-2/5 rounded-full bg-slate-100" />
            </div>
          </div>
        </div>
      </div>

      {/* Detached floating dark capsule */}
      <div className="absolute bottom-3 left-1/2 flex w-[min(300px,90%)] -translate-x-1/2 items-center justify-around rounded-full bg-[#181A20] px-2 py-2.5 shadow-xl shadow-black/30 ring-1 ring-white/10">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              aria-label={label}
              aria-current={isActive ? "page" : undefined}
              onClick={() => handleSelect(id)}
              className="relative flex h-11 w-12 flex-col items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-orange-400/70"
            >
              {isActive && (
                <motion.span
                  layoutId={`${uid}-backdrop`}
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  className="absolute inset-0 rounded-full bg-orange-500/12"
                />
              )}
              <motion.span
                key={`${id}-${isActive ? "filled" : "outline"}`}
                initial={isActive ? { scale: 0.85 } : false}
                animate={
                  isActive
                    ? { scale: [1, 0.85, 1.12, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 0.36, ease: "easeOut" }}
                className="relative z-10 flex items-center justify-center"
              >
                <Icon
                  size={21}
                  strokeWidth={isActive ? 2 : 1.75}
                  fill={isActive ? "currentColor" : "none"}
                  className={
                    isActive
                      ? "text-[#F97316] drop-shadow-[0_0_8px_rgba(249,115,22,0.55)]"
                      : "text-slate-400"
                  }
                />
              </motion.span>
              {isActive && (
                <motion.span
                  layoutId={`${uid}-active`}
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  className="absolute -bottom-0.5 z-10 h-1 w-1 rounded-full bg-[#F97316] shadow-[0_0_8px_2px_rgba(249,115,22,0.7)]"
                />
              )}
              <span className="sr-only">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
