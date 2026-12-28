"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Home, Plus, Search } from "lucide-react";

type Account = "AungPyaeSoneUCS" | "Demo Workspace";

const ACCOUNTS: { id: Account; initial: string; color: string }[] = [
  { id: "AungPyaeSoneUCS", initial: "A", color: "#8B5CF6" },
  { id: "Demo Workspace", initial: "D", color: "#3B82F6" },
];

export default function LongPressSwitch({
  onStatusChange,
}: {
  onStatusChange?: (status: string) => void;
}) {
  const [account, setAccount] = useState<Account>("AungPyaeSoneUCS");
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
    if (menuOpen) return;
    setHolding(true);
    holdTimer.current = setTimeout(() => {
      setHolding(false);
      setMenuOpen(true);
      onStatusChange?.("PICK ACCOUNT");
    }, 350);
  };

  const handleAccount = (next: Account) => {
    setAccount(next);
    setMenuOpen(false);
    setToast(`Switched to ${next}`);
    onStatusChange?.("SWITCHED");
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 1800);
  };

  const active = ACCOUNTS.find((entry) => entry.id === account) ?? ACCOUNTS[0];

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#14161B] text-white"
      onClick={() => {
        if (menuOpen) {
          setMenuOpen(false);
          onStatusChange?.("LONG PRESS");
        }
      }}
    >
      {/* Skeleton content */}
      <div className="space-y-4 px-6 pt-7">
        <div className="flex items-center justify-between">
          <div className="h-2.5 w-24 rounded-full bg-white/10" />
          <div className="h-8 w-8 rounded-full bg-white/10" />
        </div>
        <div className="grid grid-cols-3 gap-3 pt-2">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div
              key={index}
              className={`h-20 rounded-xl ${
                index % 2 === 0 ? "bg-white/[0.06]" : "bg-white/[0.035]"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Confirmation toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 8, opacity: 1 }}
            exit={{ y: -30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="absolute top-2 left-1/2 z-30 -translate-x-1/2 rounded-full bg-[#2A2E38] px-4 py-2 text-[11px] font-medium text-white/90 shadow-lg"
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
            exit={{ opacity: 0, scale: 0.92, y: 8 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            style={{ originX: 1, originY: 1 }}
            onClick={(event) => event.stopPropagation()}
            className="absolute right-6 bottom-[84px] z-20 w-52 overflow-hidden rounded-xl border border-white/10 bg-[#222630] p-1.5 shadow-2xl"
          >
            <p className="px-3 pt-2 pb-1.5 text-[10px] font-semibold tracking-wider text-white/40">
              SWITCH ACCOUNT
            </p>
            {ACCOUNTS.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => handleAccount(entry.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-white/5 ${
                  account === entry.id ? "bg-white/[0.04]" : ""
                }`}
              >
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold uppercase text-white"
                  style={{ backgroundColor: entry.color }}
                >
                  {entry.initial}
                </span>
                <span className="flex-1 capitalize">{entry.id}</span>
                {account === entry.id && (
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                )}
              </button>
            ))}
            <div className="my-1 h-px bg-white/10" />
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onStatusChange?.("LONG PRESS");
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-white/60 hover:bg-white/5"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 text-white/60">
                <Plus size={14} />
              </span>
              Add account
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom tab bar */}
      <div className="absolute inset-x-0 bottom-0 flex h-[68px] items-center justify-around border-t border-white/5 bg-[#1E2128] px-4">
        {[Home, Search, Heart].map((Icon, index) => (
          <button
            key={index}
            type="button"
            aria-label={["Home", "Search", "Likes"][index]}
            className="text-white/40 transition-colors hover:text-white/70"
          >
            <Icon size={20} strokeWidth={1.75} />
          </button>
        ))}

        {/* Profile avatar — long press to switch */}
        <div className="relative">
          <motion.button
            type="button"
            aria-label="Hold to switch account"
            onPointerDown={startHold}
            onPointerUp={cancelHold}
            onPointerLeave={cancelHold}
            onPointerCancel={cancelHold}
            animate={{ scale: holding ? 0.92 : 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold uppercase text-white outline-none ring-2 ring-[#8B5CF6] ring-offset-2 ring-offset-[#1E2128]"
            style={{ backgroundColor: active.color }}
          >
            {active.initial}
          </motion.button>
          {holding && (
            <motion.span
              aria-hidden="true"
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 1.9, opacity: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="pointer-events-none absolute inset-0 rounded-full bg-[#8B5CF6]"
            />
          )}
        </div>
      </div>
    </div>
  );
}
