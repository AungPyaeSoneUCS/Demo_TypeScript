import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Motion Lab — Interactive Design Showcase",
  description:
    "Eight interactive system toggle and tab bar designs built with Next.js, Framer Motion and lucide-react. Preview the design, inspect the code space, and copy the source.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
