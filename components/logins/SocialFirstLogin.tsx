"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type SocialFirstLoginProps = {
  onStatusChange?: (status: string) => void;
};

const DEMO_NAME = "AungPyaeSoneUCS";
const DEMO_EMAIL = "aungpyaesone@ucsy.edu.mm";

const SHEET_SPRING = { type: "spring", stiffness: 380, damping: 32 } as const;

function AppleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 12.54c-.02-2.26 1.85-3.35 1.93-3.4-1.06-1.54-2.7-1.75-3.28-1.77-1.4-.14-2.73.82-3.44.82-.71 0-1.8-.8-2.96-.78-1.52.02-2.93.88-3.71 2.24-1.58 2.74-.4 6.8 1.13 9.02.75 1.09 1.64 2.31 2.81 2.26 1.13-.04 1.55-.73 2.91-.73 1.36 0 1.74.73 2.93.71 1.21-.02 1.98-1.1 2.72-2.19.86-1.25 1.21-2.46 1.23-2.53-.03-.01-2.34-.9-2.37-3.65ZM14.91 6.06c.62-.75 1.04-1.79.92-2.83-.89.04-1.98.6-2.62 1.34-.58.67-1.08 1.73-.95 2.75.99.08 2.03-.5 2.65-1.26Z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.28-1.93-6.15-4.54H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.85 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.67-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.67 2.84C6.72 7.31 9.14 5.38 12 5.38Z" />
    </svg>
  );
}

export default function SocialFirstLogin({ onStatusChange }: SocialFirstLoginProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selected, setSelected] = useState(false);

  const openSheet = () => {
    setSelected(false);
    setSheetOpen(true);
    onStatusChange?.("CHOOSE ACCOUNT");
  };

  const closeSheet = () => {
    setSheetOpen(false);
    setSelected(false);
    onStatusChange?.("SOCIAL LOGIN");
  };

  const chooseAccount = () => {
    setSelected(true);
    onStatusChange?.("SIGNED IN");
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-white p-5 text-[#0F1115]">
      <div className="flex w-full max-w-[280px] flex-col items-center text-center">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#7C3AED] text-[11px] font-bold text-white">
            A
          </span>
          <span className="text-[14px] font-bold tracking-[-0.03em] text-[#0F1115]">
            {DEMO_NAME}
          </span>
        </div>

        <h2 className="mt-4 text-[20px] font-bold tracking-[-0.03em] text-[#0F1115]">
          Let&apos;s get started
        </h2>
        <p className="mt-1 text-[11px] text-slate-500">One tap, no new password.</p>

        <div className="mt-6 flex w-full flex-col gap-2.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-xl bg-[#0F1115] text-[13px] font-semibold text-white shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F1115]/40 focus-visible:ring-offset-2"
          >
            <AppleIcon />
            Continue with Apple
          </motion.button>

          <motion.button
            type="button"
            onClick={openSheet}
            whileTap={{ scale: 0.98 }}
            className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold text-[#0F1115] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-2"
          >
            <GoogleIcon />
            Continue with Google
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] text-[13px] font-semibold text-white shadow-sm shadow-blue-600/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 focus-visible:ring-offset-2"
          >
            <span aria-hidden="true">✉</span>
            Continue with email
          </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {sheetOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close account sheet"
              onClick={closeSheet}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 cursor-default bg-black/25"
            />
            <motion.div
              role="dialog"
              aria-label="Choose an account"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={SHEET_SPRING}
              className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-slate-200 bg-white px-5 pb-5 pt-3 text-left shadow-2xl"
            >
              <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-slate-200" />
              <h3 className="text-[15px] font-bold tracking-[-0.02em] text-[#0F1115]">
                Choose an account
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500">
                to continue to {DEMO_NAME}
              </p>

              <motion.button
                type="button"
                onClick={chooseAccount}
                whileTap={{ scale: 0.98 }}
                className="mt-4 flex w-full items-center gap-3 rounded-xl border border-slate-200 p-2.5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7C3AED] text-sm font-bold text-white">
                  A
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-[#0F1115]">
                    {DEMO_NAME}
                  </span>
                  <span className="block truncate text-[11px] text-slate-500">
                    {DEMO_EMAIL}
                  </span>
                </span>
                {selected ? (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 450, damping: 22 }}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#22C55E] text-xs font-bold text-white"
                  >
                    ✓
                  </motion.span>
                ) : (
                  <span className="text-slate-300" aria-hidden="true">
                    ›
                  </span>
                )}
              </motion.button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
