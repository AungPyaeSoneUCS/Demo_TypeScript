import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import NewYear2027Demo from "@/components/new-year-2027/NewYear2027Demo";

export const metadata: Metadata = {
  title: "33 — New Year 2027 Celebration | Motion Lab",
  description:
    "Live 2026 → 2027 countdown with mechanical digit flip, click-to-launch canvas fireworks, and shimmering glass celebration card",
};

export default function NewYear2027Page() {
  return (
    <main className="relative min-h-dvh bg-[#F5F4FD]">
      <Link
        href="/"
        className="fixed left-3 top-3 z-30 inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-[0_4px_14px_rgba(96,93,255,0.1)] backdrop-blur-sm transition-colors hover:text-[#605dff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#605dff]/30 sm:left-5 sm:top-5"
      >
        <ArrowLeft size={13} />
        Motion Lab
      </Link>
      <NewYear2027Demo />
    </main>
  );
}
