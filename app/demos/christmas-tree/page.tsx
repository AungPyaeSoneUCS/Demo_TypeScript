import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ChristmasTreeCanvas from "@/components/christmas-tree/ChristmasTreeCanvas";

export const metadata: Metadata = {
  title: "12 — Animated Christmas Tree Canvas | Motion Lab",
  description: "Bottom-up tree reveal with twinkling lights, red ribbon & snow",
};

export default function ChristmasTreeDemoPage() {
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#0B0A16]">
      <Link
        href="/"
        className="fixed left-4 top-4 z-30 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#151222]/75 px-3.5 py-2 text-xs font-medium text-white/85 shadow-[0_8px_28px_rgba(0,0,0,0.35)] backdrop-blur-md transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60 sm:left-6 sm:top-6"
      >
        <ArrowLeft size={13} />
        Motion Lab
      </Link>

      <span className="pointer-events-none fixed right-5 top-5 z-20 hidden rounded-full border border-white/10 bg-[#151222]/60 px-3 py-1.5 font-mono text-[10px] tracking-wider text-white/45 backdrop-blur-md sm:block">
        12 · CANVAS · 90 STARS · 140 FLAKES
      </span>

      <ChristmasTreeCanvas />
    </main>
  );
}
