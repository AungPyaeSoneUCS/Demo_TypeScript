import type { Metadata } from "next";
import { WifiOff } from "lucide-react";

export const metadata: Metadata = {
  title: "Offline | Motion Lab",
};

export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-lg shadow-orange-500/25">
        <WifiOff size={28} strokeWidth={2} />
      </div>
      <p className="mt-6 text-[11px] font-semibold tracking-[0.2em] text-subtle">
        MOTION LAB · OFFLINE
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        You&apos;re offline
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">
        Motion Lab is installed and ready to work offline. Reconnect to the
        internet to load pages you haven&apos;t opened yet, or jump back to the
        cached showcase below.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <a
          href="/"
          className="inline-flex items-center justify-center rounded-xl bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--cta-ink)] transition-opacity hover:opacity-85"
        >
          Open showcase
        </a>
        <a
          href="/demos/string-methods"
          className="inline-flex items-center justify-center rounded-xl border border-hairline bg-black/[0.03] px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-black/[0.06] dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
        >
          String Methods demo
        </a>
      </div>
    </main>
  );
}
