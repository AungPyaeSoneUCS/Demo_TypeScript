import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import HtmlInputmodeDemo from "@/components/inputmode/HtmlInputmodeDemo";

export const metadata: Metadata = {
  title: "14 — HTML inputmode Showcase | Motion Lab",
  description: "8 HTML inputmode attributes with live virtual keyboard simulation",
};

export default function HtmlInputmodeDemoPage() {
  return (
    <main className="relative min-h-dvh bg-[#F5F4FD]">
      <Link
        href="/"
        className="fixed left-3 top-3 z-30 inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-[0_4px_14px_rgba(91,92,230,0.1)] backdrop-blur-sm transition-colors hover:text-[#5B5CE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6]/30 sm:left-5 sm:top-5"
      >
        <ArrowLeft size={13} />
        Motion Lab
      </Link>
      <HtmlInputmodeDemo />
    </main>
  );
}
