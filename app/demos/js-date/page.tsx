import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import JsDateDemo from "@/components/js-date/JsDateDemo";

export const metadata: Metadata = {
  title: "19 — JavaScript Date Showcase | Motion Lab",
  description:
    "9 JavaScript Date methods on live current Myanmar Time (MMT, UTC+06:30) with timestamp part highlighting and return-value pills",
};

export default function JsDatePage() {
  return (
    <main className="relative min-h-dvh bg-[#F5F4FD]">
      <Link
        href="/"
        className="fixed left-3 top-3 z-30 inline-flex items-center gap-1.5 rounded-full border border-purple-100 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-[0_4px_14px_rgba(109,94,243,0.1)] backdrop-blur-sm transition-colors hover:text-[#6D5EF3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D5EF3]/30 sm:left-5 sm:top-5"
      >
        <ArrowLeft size={13} />
        Motion Lab
      </Link>
      <JsDateDemo />
    </main>
  );
}
