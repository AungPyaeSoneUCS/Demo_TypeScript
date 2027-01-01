import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import FloresMoradasDemo from "@/components/flores-moradas/FloresMoradasDemo";

export const metadata: Metadata = {
  title: "34 — Flores Moradas Greeting Card | Motion Lab",
  description:
    "4-stage animated bouquet experience with flower-tracked loader, moonlit growing flowers, blossom transition, and revealable letter card",
};

export default function FloresMoradasPage() {
  return (
    <main className="relative min-h-dvh bg-[#F5F4FD]">
      <Link
        href="/"
        className="fixed left-3 top-3 z-30 inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-[0_4px_14px_rgba(96,93,255,0.1)] backdrop-blur-sm transition-colors hover:text-[#605dff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#605dff]/30 sm:left-5 sm:top-5"
      >
        <ArrowLeft size={13} />
        Motion Lab
      </Link>
      <FloresMoradasDemo />
    </main>
  );
}
