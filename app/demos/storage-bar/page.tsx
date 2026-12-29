import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import StorageUsageBar from "@/components/storage-bar/StorageUsageBar";

export const metadata: Metadata = {
  title: "15 — Storage Usage Bar | Motion Lab",
  description:
    "Tri-zone Safe / Warning / Full bar revealed via a right-anchored mask",
};

export default function StorageUsageBarPage() {
  return (
    <main className="relative min-h-dvh bg-[#F4F4F4]">
      <Link
        href="/"
        className="fixed left-3 top-3 z-30 inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#555555] shadow-[0_4px_14px_rgba(0,0,0,0.08)] backdrop-blur-sm transition-colors hover:text-[#333333] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#333333]/25 sm:left-5 sm:top-5"
      >
        <ArrowLeft size={13} />
        Motion Lab
      </Link>
      <StorageUsageBar />
    </main>
  );
}
