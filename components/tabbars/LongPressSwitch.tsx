"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Home, Plus, Search } from "lucide-react";

type Account = "rani" | "chadha studio";

const ACCOUNTS: { id: Account; initial: string; color: string }[] = [
  { id: "rani", initial: "r", color: "#8B5CF6" },
  { id: "chadha studio", initial: "C", color: "#3B82F6" },
];

export default function LongPressSwitch({
  onStatusChange,
}: {
  onStatusChange?: (status: string) => void;
}) {
  const [account, setAccount] = useState<Account>("rani");
  const [holding, setHolding] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (holdTimer.current) clearTimeout(holdTimer.current);
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const cancelHold = () => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
    holdTimer.current = null;
    setHolding(false);
  };

  const startHold = () => {
    cancelHold();
    setHolding(true);
    holdTimer.current = setTimeout(() => {
      setHolding(false);
      setMenuOpen(true);
      onStatusChange?.("PICK ACCOUNT");
    }, 350);
  };

  const selectAccount = (next: Account) => {
    setAccount(next);
    setMenuOpen(false);
    onStatusChange?.("SWITCHED");
    setToast(`Switched to ${next}`);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  };

  const current = ACCOUNTS.find((item) => item.id === account) ?? ACCOUNTS[0];

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#14161B] text-slate-200">
      {/* Dark-mode skeleton canvas */}
      <div className="space-y-4 px-6 pt-7 pb-28">
        <div className="h-3 w-24 rounded-full bg-white/10" />
        <div className="h-28 rounded-2xl bg-[#1E2128] p-4">
          <div className="h-3 w-20 rounded-full bg-white/10" />
          <div className="mt-3 h-2.5 w-36 rounded-full bg-white/6" />
          <div className="mt-2 h-2.5 w-24 rounded-full bg-white/5" />
        </div>
        <div className="space-y-3 rounded-2xl bg-[#1E2128] p-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-white/8" />
            <div className="flex-1 space-y-2">
              <div className="h-2.5 w-3/4 rounded-full bg-white/10" />
              <div className="h-2 w-1/2 rounded-full bg-white/5" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-white/8" />
            <div className="flex-1 space-y-2">
              <div className="h-2.5 w-2/3 rounded-full bg-white/10" />
              <div className="h-2 w-1/3 rounded-full bg-white/5" />
            </div>
          </div>
        </div>
      </div>

      {/* Hint */}
      <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[10px] font-medium tracking-wide text-white/70 backdrop-blur-sm">
        HOLD AVATAR 350ms
      </div>

      {/* Confirmation toast dropping from the top */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 8, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="absolute top-0 left-1/2 z-30 -translate-x-1/2 rounded-full border border-white/10 bg-[#222630] px-4 py-2 text-xs font-medium whitespace-nowrap text-white shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Account switcher popover */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 8 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            style={{ transformOrigin: "bottom right" }}
            className="absolute right-3 bottom-[80px] z-20 w-48 rounded-xl border border-white/10 bg-[#222630] p-1.5 shadow-2xl shadow-black/60"
          >
            {ACCOUNTS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectAccount(item.id)}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 transition-colors hover:bg-white/8"
              >
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold text-white"
                  style={{ backgroundColor: item.color }}
                >
                  {item.initial}
                </span>
                <span>{item.id}</span>
              </button>
            ))}
            <div className="my-1 h-px bg-white/10" />
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onStatusChange?.("LONG PRESS");
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-slate-400 transition-colors hover:bg-white/8 hover:text-white"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-white/20">
                <Plus size={13} />
              </span>
              <span>Add account</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dark bottom tab bar */}
      <div className="absolute inset-x-0 bottom-0 flex h-[68px] items-center justify-around border-t border-white/8 bg-[#1E2128] px-3">
        <button
          type="button"
          aria-label="Home"
          className="text-slate-400"
        >
          <Home size={21} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          aria-label="Search"
          className="text-slate-400"
        >
          <Search size={21} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          aria-label="Heart"
          className="text-slate-400"
        >
          <Heart size={21} strokeWidth={1.75} />
        </button>

        {/* Long-press profile avatar */}
        <button
          type="button"
          aria-label="Hold to switch account"
          onPointerDown={startHold}
          onPointerUp={cancelHold}
          onPointerLeave={cancelHold}
          onPointerCancel={cancelHold}
          onContextMenu={(event) => event.preventDefault()}
          className="relative flex h-10 w-10 select-none items-center justify-center rounded-full outline-none"
        >
          <motion.span
            animate={{ scale: holding ? [1, 1.28] : 1, opacity: holding ? [0.8, 0] : 0 }}
            transition={{ duration: 0.35, repeat: holding ? Infinity : 0 }}
            className="absolute inset-0 rounded-full ring-2 ring-[#8B5CF6]"
          />
          <motion.span
            animate={{ scale: holding ? 0.88 : 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white ring-2 ring-[#8B5CF6] ring-offset-2 ring-offset-[#1E2128]"
            style={{ backgroundColor: current.color }}
          >
            {current.initial}
          </motion.span>
        </button>
      </div>
    </div>
  );
}
