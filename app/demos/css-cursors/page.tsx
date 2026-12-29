import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import CssCursorsDemo from "@/components/cursors/CssCursorsDemo";

export const metadata: Metadata = {
  title: "16 — CSS Cursors Showcase | Motion Lab",
  description:
    "12 CSS cursor keywords with live target boxes and animated cursor previews",
};

export default function CssCursorsPage() {
  return (
    <main className="relative min-h-dvh bg-[#F5F4FD]">
      <Link
        href="/"
        className="fixed left-3 top-3 z-30 inline-flex items-center gap-1.5 rounded-full border border-purple-100 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-[0_4px_14px_rgba(112,92,246,0.1)] backdrop-blur-sm transition-colors hover:text-[#705CF6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#705CF6]/30 sm:left-5 sm:top-5"
      >
        <ArrowLeft size={13} />
        Motion Lab
      </Link>
      <CssCursorsDemo />
    </main>
  );
}
