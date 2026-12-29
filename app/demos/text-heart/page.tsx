import type { Metadata } from "next";
import TextHeartCanvas from "@/components/text-heart/TextHeartCanvas";

export const metadata: Metadata = {
  title: '13 — 3D Spinning Text Heart | Motion Lab',
  description: '3D rotating heart built from depth-shaded "I love you" text layers',
};

export default function TextHeartDemoPage() {
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#000000]">
      <TextHeartCanvas />
    </main>
  );
}
