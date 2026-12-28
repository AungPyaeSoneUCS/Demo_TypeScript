"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  Home,
  ImagePlus,
  Mic,
  Plus,
  Search,
  User,
} from "lucide-react";

const RADIUS = 92;

const ACTIONS = [
  { label: "Camera", Icon: Camera, color: "#F97316", angle: -150 },
  { label: "Upload", Icon: ImagePlus, color: "#14B8A6", angle: -90 },
  { label: "Voice", Icon: Mic, color: "#3B82F6", angle: -30 },
] as const;

const SIDE_TABS = [
  { label: "Home", Icon: Home },
  { label: "Search", Icon: Search },
  { label: "Profile", Icon: User },
] as const;

export default function CentreButtonMenu({
  onStatusChange,
}: {
  onStatusChange?: (status: string) => void;
}) {
  const [open, setOpen] = useState(false);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    onStatusChange?.(next ? "MENU OPEN" : "TAP +");
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F1F5F9] text-slate-800">
      {/* Mini-app skeleton content */}
      <div className="space-y-4 px-6 pt-7 pb-28">
        <div className="h-3 w-24 rounded-full bg-slate-300/80" />
        <div className="h-32 rounded-2xl bg-white/80 p-4 shadow-sm">
          <div className="h-20 rounded-xl bg-violet-100" />
          <div className="mt-3 h-2.5 w-2/3 rounded-full bg-slate-200" />
        </div>
        <div className="h-16 rounded-2xl bg-white/80 p-4 shadow-sm">
          <div className="h-2.5 w-1/2 rounded-full bg-slate-200" />
          <div className="mt-3 h-2 w-1/3 rounded-full bg-slate-100" />
        </div>
      </div>

      {/* Dim overlay when the radial menu opens */}
      <motion.button
        type="button"
        aria-hidden={!open}
        tabIndex={open ? 0 : -1}
        aria-label={open ? "Close menu" : undefined}
        onClick={() => open && toggle()}
        initial={false}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className={`absolute inset-0 bg-black/20 ${open ? "pointer-events-auto" : "pointer-events-none"}`}
      />

      {/* White bottom bar with 4 split icons + elevated centre FAB */}
      <div className="absolute inset-x-0 bottom-0 h-[74px] bg-white shadow-[0_-4px_20px_rgba(15,23,42,0.06)]">
        <div className="flex h-full items-center justify-around px-3">
          <div className="flex flex-1 items-center justify-around">
            {SIDE_TABS.slice(0, 2).map(({ label, Icon }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                onClick={() => open && toggle()}
                className="text-slate-400 transition-colors hover:text-slate-600"
              >
                <Icon size={21} strokeWidth={1.75} />
              </button>
            ))}
          </div>
          <div className="w-14 shrink-0" />
          <div className="flex flex-1 items-center justify-around">
            {SIDE_TABS.slice(2).map(({ label, Icon }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                onClick={() => open && toggle()}
                className="text-slate-400 transition-colors hover:text-slate-600"
              >
                <Icon size={21} strokeWidth={1.75} />
              </button>
            ))}
          </div>
        </div>

        {/* Staggered radial action buttons */}
        {ACTIONS.map(({ label, Icon, color, angle }, index) => {
          const rad = (angle * Math.PI) / 180;
          const x = Math.cos(rad) * RADIUS;
          const y = Math.sin(rad) * RADIUS;
          return (
            <motion.button
              key={label}
              type="button"
              aria-label={label}
              onClick={toggle}
              initial={false}
              animate={
                open
                  ? { x, y, scale: 1, opacity: 1 }
                  : { x: 0, y: 0, scale: 0, opacity: 0 }
              }
              transition={{
                type: "spring",
                stiffness: 420,
                damping: 24,
                delay: open ? index * 0.04 : 0,
              }}
              style={{ backgroundColor: color }}
              className="absolute bottom-[21px] left-1/2 -ml-[23px] flex h-[46px] w-[46px] items-center justify-center rounded-full text-white shadow-lg"
            >
              <Icon size={20} strokeWidth={2} />
            </motion.button>
          );
        })}

        {/* Centre FAB morph */}
        <motion.button
          type="button"
          aria-label={open ? "Close action menu" : "Open action menu"}
          aria-expanded={open}
          onClick={toggle}
          initial={false}
          animate={{
            backgroundColor: open ? "#1E293B" : "#8B5CF6",
            rotate: open ? 45 : 0,
            scale: open ? 1.04 : 1,
          }}
          transition={{ type: "spring", stiffness: 400, damping: 26 }}
          whileTap={{ scale: 0.94 }}
          className="absolute bottom-[15px] left-1/2 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full text-white shadow-lg shadow-violet-500/35 ring-4 ring-white"
        >
          <Plus size={22} strokeWidth={2.25} />
        </motion.button>
      </div>
    </div>
  );
}
