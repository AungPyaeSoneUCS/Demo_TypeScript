import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { ThemeProvider } from "@/components/showcase/ThemeProvider";
import { PwaProvider } from "@/components/pwa/PwaProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Motion Lab — Interactive Design Showcase",
  description:
    "Interactive system toggles, tab bars, auth flows, and morphing buttons built with Next.js, Framer Motion and lucide-react. Preview the design, inspect the code space, and copy the source.",
  authors: [
    {
      name: "AungPyaeSoneUCS",
      url: "https://github.com/AungPyaeSoneUCS",
    },
  ],
  creator: "AungPyaeSoneUCS",
  applicationName: "Motion Lab",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Motion Lab",
  },
  formatDetection: {
    telephone: false,
  },
  metadataBase: new URL("https://github.com/AungPyaeSoneUCS/Demo_TypeScript"),
  openGraph: {
    title: "Motion Lab — Interactive Design Showcase",
    description: "Live interactive specs, code space, and one-click source copy.",
    url: "https://github.com/AungPyaeSoneUCS/Demo_TypeScript",
    siteName: "Motion Lab",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#090b10" },
    { media: "(prefers-color-scheme: light)", color: "#f4f6fb" },
  ],
};

const themeBootScript = `(function(){try{var t=localStorage.getItem('motion-lab-theme');var l=window.matchMedia('(prefers-color-scheme: light)').matches;document.documentElement.dataset.theme=(t==='light'||t==='dark')?t:(t==='system'||!t?(l?'light':'dark'):'dark')}catch(e){document.documentElement.dataset.theme='dark'}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </head>
      <body className="min-h-dvh font-sans antialiased">
        <Script id="theme-boot" strategy="beforeInteractive">
          {themeBootScript}
        </Script>
        <ThemeProvider>
          <PwaProvider>{children}</PwaProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
