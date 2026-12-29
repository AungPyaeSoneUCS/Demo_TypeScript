import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import NeumorphicOtpCard, {
  NeumorphicOtpCanvas,
} from "@/components/neumorphic-otp/NeumorphicOtpCard";

export const metadata: Metadata = {
  title: "10 — 3D Neumorphic OTP | Motion Lab",
  description: "3D padlock morphs into a checkmark",
};

export default function NeumorphicOtpDemoPage() {
  return (
    <main className="relative min-h-dvh bg-[#EEF2F7]">
      <Link
        href="/"
        className="fixed left-4 top-4 z-30 inline-flex items-center gap-1.5 rounded-xl bg-[#EEF2F7] px-3 py-2 text-xs font-semibold text-slate-500 transition-colors hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/30 sm:left-6 sm:top-6"
        style={{
          boxShadow:
            "5px 5px 12px rgba(163, 177, 198, 0.45), -5px -5px 12px rgba(255, 255, 255, 0.92)",
        }}
      >
        <ArrowLeft size={13} />
        Motion Lab
      </Link>

      <NeumorphicOtpCanvas fullScreen>
        <NeumorphicOtpCard autoDemo />
      </NeumorphicOtpCanvas>
    </main>
  );
}
