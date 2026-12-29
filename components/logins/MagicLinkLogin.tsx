"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type MagicLinkLoginProps = {
  onStatusChange?: (status: string) => void;
};

const DEMO_NAME = "AungPyaeSoneUCS";
const DEMO_EMAIL = "aungpyaesone@ucsy.edu.mm";

const VIEW_TRANSITION = { duration: 0.3, ease: [0.22, 1, 0.36, 1] } as const;

export default function MagicLinkLogin({ onStatusChange }: MagicLinkLoginProps) {
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [sent, setSent] = useState(false);

  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const send = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!valid) return;
    setSent(true);
    onStatusChange?.("LINK SENT");
  };

  const reset = () => {
    setSent(false);
    onStatusChange?.("ENTER EMAIL");
  };

  return (
    <div className="flex h-full w-full items-center justify-center bg-white p-5 text-[#0F1115]">
      <AnimatePresence mode="wait" initial={false}>
        {!sent ? (
          <motion.form
            key="form"
            onSubmit={send}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={VIEW_TRANSITION}
            className="flex w-full max-w-[280px] flex-col"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#7C3AED] text-[11px] font-bold text-white">
                A
              </span>
              <span className="text-[14px] font-bold tracking-[-0.03em] text-[#0F1115]">
                {DEMO_NAME}
              </span>
            </div>

            <h2 className="mt-4 text-[20px] font-bold tracking-[-0.03em] text-[#0F1115]">
              No password needed
            </h2>
            <p className="mt-1 text-[11px] text-slate-500">
              We&apos;ll email you a one-tap sign-in link.
            </p>

            <div className="relative mt-6">
              <input
                id="magic-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder=" "
                autoComplete="email"
                aria-label="Email"
                className="peer h-14 w-full rounded-xl border border-slate-200 bg-white px-3.5 pt-4 pb-1.5 text-[13px] font-medium text-[#0F1115] outline-none transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
              />
              <label
                htmlFor="magic-email"
                className="pointer-events-none absolute left-3.5 top-4 text-[13px] text-slate-400 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-[13px] peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:font-semibold peer-focus:text-[#2563EB] peer-[:not(:placeholder-shown)]:top-1.5 peer-[:not(:placeholder-shown)]:text-[10px] peer-[:not(:placeholder-shown)]:font-semibold peer-[:not(:placeholder-shown)]:text-slate-500"
              >
                Email
              </label>
            </div>

            <motion.button
              type="submit"
              disabled={!valid}
              whileTap={valid ? { scale: 0.98 } : undefined}
              className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] text-[13px] font-semibold text-white shadow-sm shadow-blue-600/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none"
            >
              <span aria-hidden="true">✉</span>
              Send magic link
            </motion.button>
          </motion.form>
        ) : (
          <motion.div
            key="sent"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={VIEW_TRANSITION}
            className="flex w-full max-w-[280px] flex-col items-center text-center"
          >
            <p className="text-[14px] font-bold tracking-[-0.02em] text-[#0F1115]">
              Check your inbox
            </p>

            <motion.div
              className="my-6 flex h-32 w-32 items-center justify-center rounded-3xl bg-blue-50/60"
              initial={{ scale: 0.95 }}
              animate={{ scale: [0.95, 1.05, 1] }}
              transition={{ duration: 0.55, delay: 0.4, ease: "easeOut" }}
            >
              <svg width="88" height="88" viewBox="0 0 88 88" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="magic-envelope" x1="12" y1="20" x2="76" y2="68" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#2563EB" />
                    <stop offset="1" stopColor="#4F46E5" />
                  </linearGradient>
                </defs>
                <motion.rect
                  x="12"
                  y="24"
                  width="64"
                  height="42"
                  rx="7"
                  stroke="url(#magic-envelope)"
                  strokeWidth="2.5"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, ease: "easeInOut" }}
                />
                <motion.path
                  d="M15 28 39.6 47.2a4.4 4.4 0 0 0 5.4 0L73 28"
                  stroke="url(#magic-envelope)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, delay: 0.15, ease: "easeInOut" }}
                />
                <motion.path
                  d="M15 62l22.5-18M73 62l-22.5-18"
                  stroke="url(#magic-envelope)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.55"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, delay: 0.3, ease: "easeInOut" }}
                />
              </svg>
            </motion.div>

            <p className="max-w-[250px] text-[11px] leading-relaxed text-slate-500">
              We sent a one-tap sign-in link to{" "}
              <span className="font-semibold text-[#0F1115]">{DEMO_EMAIL}</span>.
            </p>

            <button
              type="button"
              onClick={reset}
              className="mt-5 text-[11px] font-semibold text-[#2563EB] hover:underline focus-visible:outline-none focus-visible:underline"
            >
              Back to sign in
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
