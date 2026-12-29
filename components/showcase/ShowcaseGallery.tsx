"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ComponentType } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowDownRight,
  Check,
  Code2,
  Copy,
  AtSign,
  ExternalLink,
  FileCode2,
  Layers,
  Mail,
  Monitor,
  Moon,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import AirplaneMode from "@/components/toggles/AirplaneMode";
import WifiFill from "@/components/toggles/WifiFill";
import FloatingPill from "@/components/tabbars/FloatingPill";
import LiquidNotch from "@/components/tabbars/LiquidNotch";
import CentreButtonMenu from "@/components/tabbars/CentreButtonMenu";
import HideOnScroll from "@/components/tabbars/HideOnScroll";
import LongPressSwitch from "@/components/tabbars/LongPressSwitch";
import BadgeCatch from "@/components/tabbars/BadgeCatch";
import GlassyOtpV15 from "@/components/GlassyOtpV15";
import NeumorphicOtpCard, {
  NeumorphicOtpCanvas,
} from "@/components/neumorphic-otp/NeumorphicOtpCard";
import ChristmasTreeCanvas from "@/components/christmas-tree/ChristmasTreeCanvas";
import TextHeartCanvas from "@/components/text-heart/TextHeartCanvas";
import HtmlInputmodeDemo from "@/components/inputmode/HtmlInputmodeDemo";
import StorageUsageBar from "@/components/storage-bar/StorageUsageBar";
import CssCursorsDemo from "@/components/cursors/CssCursorsDemo";
import StringMethodsDemo from "@/components/string-methods/StringMethodsDemo";
import CssAnimationsDemo from "@/components/css-animations/CssAnimationsDemo";
import JsDateDemo from "@/components/js-date/JsDateDemo";
import PasskeyLogin from "@/components/logins/PasskeyLogin";
import SocialFirstLogin from "@/components/logins/SocialFirstLogin";
import OtpCodeLogin from "@/components/logins/OtpCodeLogin";
import MagicLinkLogin from "@/components/logins/MagicLinkLogin";
import GlassAuroraLogin from "@/components/logins/GlassAuroraLogin";
import ClassicLogin from "@/components/logins/ClassicLogin";
import GlowButton from "@/components/buttons/GlowButton";
import LoadDoneButton from "@/components/buttons/LoadDoneButton";
import MagneticButton from "@/components/buttons/MagneticButton";
import RippleButton from "@/components/buttons/RippleButton";
import PressButton from "@/components/buttons/PressButton";
import MorphButton from "@/components/buttons/MorphButton";
import CodeBlock from "@/components/showcase/CodeBlock";
import GradientBackdrop from "@/components/showcase/GradientBackdrop";
import TypingEffect from "@/components/showcase/TypingEffect";
import PwaInstallButton from "@/components/pwa/PwaInstallButton";
import { useTheme, type Theme } from "@/components/showcase/ThemeProvider";

type StatusHandler = { onStatusChange?: (status: string) => void };

function NeumorphicOtpPreview({ onStatusChange }: StatusHandler) {
  return (
    <NeumorphicOtpCanvas compact>
      <NeumorphicOtpCard compact onStatusChange={onStatusChange} />
    </NeumorphicOtpCanvas>
  );
}

function ChristmasTreePreview({ onStatusChange }: StatusHandler) {
  return <ChristmasTreeCanvas compact onStatusChange={onStatusChange} />;
}

function TextHeartPreview({ onStatusChange }: StatusHandler) {
  return <TextHeartCanvas compact onStatusChange={onStatusChange} />;
}

function HtmlInputmodePreview({ onStatusChange }: StatusHandler) {
  return <HtmlInputmodeDemo compact onStatusChange={onStatusChange} />;
}

function StorageUsageBarPreview({ onStatusChange }: StatusHandler) {
  return <StorageUsageBar compact onStatusChange={onStatusChange} />;
}

function CssCursorsPreview({ onStatusChange }: StatusHandler) {
  return <CssCursorsDemo compact onStatusChange={onStatusChange} />;
}

function StringMethodsPreview({ onStatusChange }: StatusHandler) {
  return <StringMethodsDemo compact onStatusChange={onStatusChange} />;
}

function CssAnimationsPreview({ onStatusChange }: StatusHandler) {
  return <CssAnimationsDemo compact onStatusChange={onStatusChange} />;
}

function JsDatePreview({ onStatusChange }: StatusHandler) {
  return <JsDateDemo compact onStatusChange={onStatusChange} />;
}

const COMPONENTS: Record<string, ComponentType<StatusHandler>> = {
  PressButton,
  RippleButton,
  MagneticButton,
  LoadDoneButton,
  GlowButton,
  MorphButton,
  GlassyOtpV15,
  NeumorphicOtpCard: NeumorphicOtpPreview,
  ChristmasTreeCanvas: ChristmasTreePreview,
  TextHeartCanvas: TextHeartPreview,
  HtmlInputmodeDemo: HtmlInputmodePreview,
  StorageUsageBar: StorageUsageBarPreview,
  CssCursorsDemo: CssCursorsPreview,
  StringMethodsDemo: StringMethodsPreview,
  CssAnimationsDemo: CssAnimationsPreview,
  JsDateDemo: JsDatePreview,
  PasskeyLogin,
  SocialFirstLogin,
  OtpCodeLogin,
  MagicLinkLogin,
  GlassAuroraLogin,
  ClassicLogin,
  AirplaneMode,
  WifiFill,
  FloatingPill,
  LiquidNotch,
  CentreButtonMenu,
  HideOnScroll,
  LongPressSwitch,
  BadgeCatch,
};

const CATEGORY_META: Record<string, { title: string; description: string }> = {
  "BUTTONS / INTERACTION": {
    title: "Interactive Buttons",
    description: "Motion-rich button states with glow, morph, and tactile feedback.",
  },
  "AUTH / VERIFICATION": {
    title: "Auth & Verification",
    description: "Passkey and OTP sign-in flows with expressive state transitions.",
  },
  "01 / SYSTEM": {
    title: "System Toggles",
    description: "Tactile controls with sequential illumination and spring feedback.",
  },
  "TAB BAR • PART 2": {
    title: "Tab Bar Interactions",
    description: "Six expressive navigation patterns built from live spec files.",
  },
  "CANVAS / HOLIDAY": {
    title: "Canvas & Holiday",
    description: "Procedural HTML5 canvas scenes with particles, glow, and choreographed timelines.",
  },
  "CANVAS / 3D": {
    title: "3D & Canvas",
    description: "Real-time 3D projection, parametric geometry, and typographic canvas art.",
  },
  "HTML / FORMS": {
    title: "HTML & Forms",
    description: "Native HTML attributes, form inputs, and live virtual keyboard behaviors.",
  },
  "UI / PROGRESS": {
    title: "Progress & Meters",
    description: "Capacity bars, threshold zones, and right-anchored mask reveals.",
  },
  "CSS / CURSOR": {
    title: "CSS & Cursors",
    description: "Native CSS cursor keywords, custom SVG cursors, and pointer interactions.",
  },
  "JS / STRINGS": {
    title: "JavaScript Strings",
    description: "String methods, index slicing, and character-level highlighting.",
  },
  "CSS / ANIMATIONS": {
    title: "CSS Animations",
    description: "Pure CSS @keyframes motion inside a live browser stage with synced code.",
  },
  "JS / DATES": {
    title: "JavaScript Dates",
    description: "Date getters, UTC conversion, and locale formats with live timestamp highlighting.",
  },
};

const AUTHOR_URL = "https://github.com/AungPyaeSoneUCS";
const REPO_URL = "https://github.com/AungPyaeSoneUCS/Demo_TypeScript";
const AUTHOR_EMAIL = "aungpyaesone@ucsy.edu.mm";
const AUTHOR_PHONE = "09674000113";
const AUTHOR_REGION = "Myanmar Region";

export type ShowcaseItem = {
  id: string;
  badge?: string;
  slug: string;
  title: string;
  category: string;
  statusFlow: string;
  initialStatus: string;
  filePath: string;
  summary: string;
  source: string;
  extraSources?: { filePath: string; source: string }[];
  standaloneHref?: string;
};

function statusClasses(status: string) {
  if (status === "IN FLIGHT" || status === "VERIFYING..." || status === "MERGING..." || status === "LOADING" || status === "PRESSED" || status === "SCANNING..." || status === "SIGNING IN..." || status === "LOGGING IN..." || status === "GROWING" || status === "TOPPING" || status === "WRAPPING" || status === "TRACING" || status === "WARNING") {
    return {
      pill: "border-amber-400/25 bg-amber-400/10 text-amber-500 dark:text-amber-300",
      dot: "bg-[#F59E0B]",
    };
  }
  if (status === "CONNECTED" || status === "GLOWING" || status === "TRACKING CURSOR" || status === "RIPPLING" || status === "CHOOSE ACCOUNT" || status === "READY TO VERIFY" || status === "AUTO TOUR") {
    return {
      pill: "border-sky-400/25 bg-sky-400/10 text-sky-600 dark:text-[#38BDF8]",
      dot: "bg-[#38BDF8]",
    };
  }
  if (status === "DIMMED" || status === "PAUSED") {
    return {
      pill: "border-hairline bg-black/5 dark:bg-white/5 text-slate-500 dark:text-slate-400",
      dot: "bg-slate-400 dark:bg-slate-500",
    };
  }
  if (status === "WRONG CODE" || status === "INCOMPLETE CODE" || status === "SPINNING" || status === "FULL") {
    return {
      pill: "border-rose-400/25 bg-rose-400/10 text-rose-500 dark:text-rose-300",
      dot: "bg-rose-400",
    };
  }
  if (status === "ONLINE" || status === "SEARCHING" || status === "ENTER CODE" || status === "SUBMIT" || status === "HOVER ME" || status === "GET STARTED" || status === "CONTINUE" || status === "USE PASSKEY" || status === "SOCIAL LOGIN" || status === "ENTER EMAIL" || status === "SIGN IN" || status === "LOG IN") {
    return {
      pill: "border-hairline bg-black/5 dark:bg-white/5 text-slate-500 dark:text-slate-400",
      dot: "bg-slate-400 dark:bg-slate-500",
    };
  }
  return {
    pill: "border-emerald-400/25 bg-emerald-400/10 text-emerald-600 dark:text-emerald-300",
    dot: "bg-emerald-400",
  };
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  }
}

const THEME_OPTIONS: { key: Theme; label: string; Icon: typeof Sun }[] = [
  { key: "light", label: "Day theme", Icon: Sun },
  { key: "dark", label: "Night theme", Icon: Moon },
  { key: "system", label: "System theme", Icon: Monitor },
];

function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  return (
    <div
      role="group"
      aria-label="Color theme"
      className="flex items-center gap-0.5 rounded-xl border border-hairline bg-black/[0.03] p-1 dark:bg-white/[0.04]"
    >
      {THEME_OPTIONS.map(({ key, label, Icon }) => {
        const selected = theme === key;
        return (
          <button
            key={key}
            type="button"
            aria-label={label}
            aria-pressed={selected}
            title={label}
            onClick={() => setTheme(key)}
            className={`relative flex h-7 w-7 items-center justify-center rounded-lg transition-colors sm:h-8 sm:w-8 ${
              selected
                ? "text-ink"
                : "text-subtle hover:text-muted"
            }`}
          >
            {selected && (
              <motion.span
                layoutId="themePill"
                transition={{ type: "spring", stiffness: 460, damping: 34 }}
                className="absolute inset-0 rounded-lg border border-hairline bg-surface-raised shadow-sm"
              />
            )}
            <Icon size={14} className="relative" />
          </button>
        );
      })}
    </div>
  );
}

export default function ShowcaseGallery({ items }: { items: ShowcaseItem[] }) {
  const [statuses, setStatuses] = useState<Record<string, string>>(() =>
    Object.fromEntries(items.map((item) => [item.id, item.initialStatus])),
  );
  const [filter, setFilter] = useState<string>("ALL");
  const [codeSpaceIndex, setCodeSpaceIndex] = useState<number | null>(null);
  const [selectedFilePath, setSelectedFilePath] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleStatus = useCallback((id: string, status: string) => {
    setStatuses((prev) => (prev[id] === status ? prev : { ...prev, [id]: status }));
  }, []);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const handleCopy = useCallback(
    async (text: string, key: string, label: string) => {
      await copyText(text);
      setCopiedKey(key);
      notify(`Copied ${label}`);
      setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    },
    [notify],
  );

  const handleCopyAll = useCallback(async () => {
    const bundle = items
      .flatMap((item) => [
        { filePath: item.filePath, source: item.source },
        ...(item.extraSources ?? []),
      ])
      .map((file) => `// ===== ${file.filePath} =====\n${file.source}`)
      .join("\n\n");
    await copyText(bundle);
    notify(`Copied all ${items.length} specs (${bundle.split("// ===== ").length - 1} files)`);
  }, [items, notify]);

  useEffect(() => {
    if (codeSpaceIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCodeSpaceIndex(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [codeSpaceIndex]);

  const categories = useMemo(() => {
    const groups: { category: string; entries: { item: ShowcaseItem; index: number }[] }[] = [];
    items.forEach((item, index) => {
      if (filter !== "ALL" && item.category !== filter) return;
      let group = groups.find((entry) => entry.category === item.category);
      if (!group) {
        group = { category: item.category, entries: [] };
        groups.push(group);
      }
      group.entries.push({ item, index });
    });
    return groups;
  }, [filter, items]);

  const activeItem = codeSpaceIndex === null ? null : items[codeSpaceIndex];
  const activeFiles = useMemo(() => {
    if (!activeItem) return [];
    return [
      {
        filePath: activeItem.filePath,
        label: `${activeItem.slug}.tsx`,
        source: activeItem.source,
      },
      ...(activeItem.extraSources ?? []).map((file) => ({
        filePath: file.filePath,
        label: file.filePath.split("/").pop() ?? file.filePath,
        source: file.source,
      })),
    ];
  }, [activeItem]);
  const activeFile =
    activeFiles.find((file) => file.filePath === selectedFilePath) ??
    activeFiles[0] ??
    null;
  const filters = [
    { key: "ALL", label: "All designs", count: items.length },
    ...Array.from(new Set(items.map((item) => item.category))).map((category) => ({
      key: category,
      label: category,
      count: items.filter((item) => item.category === category).length,
    })),
  ];

  return (
    <MotionConfig reducedMotion="user">
      <GradientBackdrop />

      <div className="relative z-10">
        {/* Top bar */}
        <nav className="glass-bar sticky top-0 z-40 border-b border-hairline">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-5 lg:px-8">
            <a href="#top" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-lg shadow-orange-500/25 sm:h-9 sm:w-9">
                <Layers size={16} strokeWidth={2.2} />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-semibold tracking-tight text-ink">
                  Motion Lab
                </p>
                <p className="hidden text-[10px] font-medium tracking-[0.16em] text-subtle sm:block">
                  SPEC SHOWCASE
                </p>
              </div>
            </a>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              <span className="hidden rounded-full border border-hairline bg-black/[0.03] px-3 py-1 font-mono text-[10px] text-muted dark:bg-white/[0.04] xl:inline-flex">
                {items.length} COMPONENTS
              </span>
              <ThemeSwitcher />
              <PwaInstallButton />
              <button
                type="button"
                onClick={() => setCodeSpaceIndex(0)}
                aria-label="Open code space"
                className="inline-flex items-center gap-2 rounded-xl border border-orange-400/30 bg-orange-500/12 px-2.5 py-2 text-xs font-semibold text-orange-600 transition-colors hover:bg-orange-500/20 dark:text-orange-200 sm:px-3.5"
              >
                <Code2 size={15} />
                <span className="hidden sm:inline">Code Space</span>
              </button>
            </div>
          </div>
        </nav>

        <main id="top" className="mx-auto max-w-7xl px-4 pb-12 sm:px-5 sm:pb-16 lg:px-8">
          {/* Hero */}
          <header className="relative pt-9 pb-8 sm:pt-16 sm:pb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-hairline bg-black/[0.03] px-3 py-1.5 text-[10px] font-semibold tracking-[0.16em] text-muted dark:bg-white/[0.04] dark:text-slate-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              LIVE INTERACTIVE SPECS
            </div>

            <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-[-0.035em] text-ink sm:mt-6 sm:text-5xl lg:text-6xl">
              Interfaces you can{" "}
              <span className="bg-gradient-to-r from-orange-500 via-amber-500 to-sky-500 bg-clip-text text-transparent dark:from-orange-400 dark:via-amber-300 dark:to-sky-400">
                feel.
              </span>
            </h1>
            <div className="mt-4 flex min-h-6 items-center gap-2 sm:min-h-7">
              <span className="font-mono text-sm text-subtle sm:text-base">&gt;</span>
              <TypingEffect
                words={[
                  "feel the motion.",
                  "inspect the source.",
                  "copy in one click.",
                  "ship with confidence.",
                ]}
              />
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              A curated playground of system toggles and tab bar interactions.
              Try every motion, inspect the exact component source in the code
              space, and copy it in one click.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href="#gallery"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--cta-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--cta-ink)] transition-opacity hover:opacity-85 sm:w-auto"
              >
                Explore designs
                <ArrowDownRight size={15} />
              </a>
              <button
                type="button"
                onClick={handleCopyAll}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-hairline-strong bg-black/[0.03] px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-[var(--hover)] dark:bg-white/[0.04] sm:w-auto"
              >
                <Copy size={14} />
                Copy all sources
              </button>
              <span className="text-center font-mono text-[11px] text-subtle sm:ml-1 sm:text-left">
                Next.js 16 · Framer Motion · lucide-react
              </span>
            </div>
          </header>

          {/* Filter bar */}
          <div className="mb-8 flex flex-col gap-3 border-t border-hairline pt-5 sm:mb-10 sm:flex-row sm:items-center sm:justify-between sm:pt-6">
            <div className="thin-scroll -mx-4 flex items-center gap-1 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 sm:pb-0">
              <div className="inline-flex items-center gap-1 rounded-xl border border-hairline bg-black/[0.03] p-1 dark:bg-white/[0.03]">
                {filters.map((option) => {
                  const selected = filter === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => setFilter(option.key)}
                      className={`relative shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition-colors sm:px-3.5 ${
                        selected ? "text-ink" : "text-muted hover:text-ink"
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="activeFilter"
                          transition={{ type: "spring", stiffness: 450, damping: 34 }}
                          className="absolute inset-0 rounded-lg border border-hairline-strong bg-[var(--active-pill)]"
                        />
                      )}
                      <span className="relative flex items-center gap-2 whitespace-nowrap">
                        {option.label}
                        <span className="font-mono text-[10px] text-subtle">
                          {option.count}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="hidden text-[11px] text-subtle lg:block">
              Tap, hold, and scroll inside each preview
            </p>
          </div>

          {/* Grouped sections */}
          <div id="gallery" className="space-y-12 scroll-mt-20 sm:space-y-14 sm:scroll-mt-24">
            {categories.map((group) => {
              const meta = CATEGORY_META[group.category];
              return (
                <section key={group.category}>
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-orange-600 dark:text-orange-300/90">
                        <Sparkles size={12} />
                        {group.category}
                      </div>
                      <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                        {meta?.title ?? group.category}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-muted">
                        {meta?.description}
                      </p>
                    </div>
                    <span className="rounded-full border border-hairline bg-black/[0.03] px-2.5 py-1 font-mono text-[10px] text-subtle dark:bg-white/[0.03]">
                      {group.entries.length} SPEC
                      {group.entries.length > 1 ? "S" : ""}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
                    {group.entries.map(({ item, index }) => {
                      const Preview = COMPONENTS[item.slug];
                      const status = statuses[item.id] ?? item.initialStatus;
                      const tone = statusClasses(status);
                      const cardCopied = copiedKey === `card-${item.id}`;

                      return (
                        <motion.article
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.24) }}
                          whileHover={{ y: -3 }}
                          className="showcase-card group relative flex min-w-0 flex-col rounded-[20px] border border-hairline transition-colors hover:border-hairline-strong sm:rounded-[22px]"
                        >
                          <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 transition-opacity group-hover:opacity-100 dark:via-white/25" />

                          <header className="flex flex-wrap items-start justify-between gap-3 px-4 pt-4 pb-3.5 sm:px-5 sm:pt-5 sm:pb-4">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-hairline bg-black/[0.03] font-mono text-[11px] font-semibold text-muted dark:bg-white/[0.04] dark:text-slate-300">
                                  {item.badge ?? item.id}
                                </span>
                                <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-subtle">
                                  {item.category}
                                </span>
                              </div>
                              <h3 className="mt-3 text-base font-semibold tracking-tight text-ink sm:text-lg">
                                {item.title}
                              </h3>
                              <p className="mt-1 text-xs leading-relaxed text-muted">
                                {item.summary}
                              </p>
                              <p className="mt-2 font-mono text-[10px] tracking-wide text-subtle">
                                {item.statusFlow}
                              </p>
                            </div>

                            <div
                              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wide transition-colors ${tone.pill}`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
                              {status}
                            </div>
                          </header>

                          <div className="px-3 pb-3.5 sm:px-4 sm:pb-4">
                            <div className="preview-frame relative h-[320px] overflow-hidden rounded-[14px] sm:h-[360px] sm:rounded-[16px] lg:h-[380px]">
                              {Preview ? (
                                <Preview
                                  onStatusChange={(next) => handleStatus(item.id, next)}
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center text-sm text-muted">
                                  Preview unavailable
                                </div>
                              )}
                            </div>
                          </div>

                          <footer className="mt-auto flex flex-col gap-3 border-t border-hairline px-4 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5">
                            <span className="flex min-w-0 items-center gap-2 font-mono text-[11px] text-subtle">
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400/70" />
                              <span className="truncate">{item.filePath}</span>
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              {item.standaloneHref && (
                                <a
                                  href={item.standaloneHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-500/10 px-2.5 py-2 text-xs font-medium text-sky-600 transition-colors hover:bg-sky-500/15 dark:text-sky-300 sm:flex-none sm:py-1.5"
                                >
                                  <ExternalLink size={12} />
                                  Full view
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  const files = [
                                    { filePath: item.filePath, source: item.source },
                                    ...(item.extraSources ?? []),
                                  ];
                                  const text =
                                    files.length > 1
                                      ? files
                                          .map(
                                            (file) =>
                                              `// ===== ${file.filePath} =====\n${file.source}`,
                                          )
                                          .join("\n\n")
                                      : item.source;
                                  handleCopy(
                                    text,
                                    `card-${item.id}`,
                                    files.length > 1
                                      ? `${files.length} source files`
                                      : `${item.slug}.tsx`,
                                  );
                                }}
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-hairline-strong bg-black/[0.03] px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-[var(--hover)] dark:bg-white/[0.04] sm:flex-none sm:py-1.5"
                              >
                                {cardCopied ? (
                                  <Check size={13} className="text-emerald-400" />
                                ) : (
                                  <Copy size={13} />
                                )}
                                {cardCopied ? "Copied" : "Copy Source"}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setCodeSpaceIndex(index);
                                  setSelectedFilePath(null);
                                }}
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-2 text-xs font-semibold text-white shadow-md shadow-orange-500/20 transition-opacity hover:opacity-90 sm:flex-none sm:py-1.5"
                              >
                                <Code2 size={13} />
                                Code Space
                              </button>
                            </div>
                          </footer>
                        </motion.article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          {/* Author & repository credit */}
          <footer className="mt-14 flex flex-col gap-4 border-t border-hairline pt-6 text-xs text-muted sm:mt-16 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span>
                Made by{" "}
                <a
                  href={AUTHOR_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-ink underline decoration-orange-400/50 underline-offset-4 hover:decoration-orange-400"
                >
                  <AtSign size={13} />
                  @AungPyaeSoneUCS
                </a>
              </span>
              <a
                href={`mailto:${AUTHOR_EMAIL}`}
                className="inline-flex items-center gap-1 text-subtle transition-colors hover:text-ink"
              >
                <Mail size={12} />
                {AUTHOR_EMAIL}
              </a>
              <span className="inline-flex items-center gap-1 text-subtle">
                <span className="font-mono text-[11px]">{AUTHOR_PHONE}</span>
                <span className="text-muted">·</span>
                <span>{AUTHOR_REGION}</span>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] text-subtle transition-colors hover:text-ink"
              >
                Demo_TypeScript
                <ExternalLink size={11} />
              </a>
              <span className="font-mono text-[11px] text-subtle">
                Next.js 16 · Tailwind 4 · Framer Motion
              </span>
            </div>
          </footer>
        </main>

        {/* Code Space modal */}
        <AnimatePresence>
          {activeItem && codeSpaceIndex !== null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCodeSpaceIndex(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-0 backdrop-blur-md sm:p-6"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.98, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: 12 }}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                onClick={(event) => event.stopPropagation()}
                className="code-surface flex h-[100dvh] w-full max-w-6xl flex-col overflow-hidden border-hairline shadow-2xl shadow-black/70 sm:h-[min(90vh,900px)] sm:rounded-[24px] sm:border"
              >
                {/* IDE-style title bar */}
                <div className="code-chrome flex items-center justify-between gap-2 border-b border-hairline px-3 py-2.5 sm:px-5 sm:py-3">
                  <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                    <div className="hidden items-center gap-1.5 sm:flex">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                    </div>
                    <div className="hidden h-4 w-px bg-hairline sm:block" />
                    <div className="flex min-w-0 items-center gap-2">
                      <Code2 size={15} className="shrink-0 text-orange-400" />
                      <span className="shrink-0 text-xs font-semibold text-ink">
                        Code Space
                      </span>
                      <span className="hidden truncate font-mono text-[11px] text-subtle md:inline">
                        / {activeFile?.filePath ?? activeItem.filePath}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                    {activeFiles.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            activeFiles
                              .map(
                                (file) =>
                                  `// ===== ${file.filePath} =====\n${file.source}`,
                              )
                              .join("\n\n"),
                            `modal-all-${activeItem.id}`,
                            `${activeFiles.length} source files`,
                          )
                        }
                        className="hidden items-center gap-1.5 rounded-lg border border-hairline-strong px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:text-ink sm:inline-flex"
                      >
                        {copiedKey === `modal-all-${activeItem.id}` ? (
                          <Check size={13} className="text-emerald-400" />
                        ) : (
                          <Copy size={13} />
                        )}
                        Copy all {activeFiles.length}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        activeFile &&
                        handleCopy(
                          activeFile.source,
                          `modal-${activeItem.id}-${activeFile.filePath}`,
                          activeFile.label,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-2.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:px-3"
                    >
                      {copiedKey ===
                      `modal-${activeItem.id}-${activeFile?.filePath}` ? (
                        <Check size={13} />
                      ) : (
                        <Copy size={13} />
                      )}
                      <span className="hidden sm:inline">
                        {copiedKey ===
                        `modal-${activeItem.id}-${activeFile?.filePath}`
                          ? "Copied"
                          : "Copy Source Code"}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label="Close code space"
                      onClick={() => setCodeSpaceIndex(null)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-hairline text-muted transition-colors hover:bg-[var(--hover)] hover:text-ink"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                <div className="flex min-h-0 flex-1">
                  {/* File explorer */}
                  <aside className="thin-scroll hidden w-60 shrink-0 overflow-y-auto border-r border-hairline bg-black/[0.02] p-3 dark:bg-[#0D0F14] md:block">
                    <p className="px-2 pb-2 text-[10px] font-semibold tracking-[0.18em] text-subtle">
                      EXPLORER
                    </p>
                    {Array.from(new Set(items.map((item) => item.category))).map(
                      (category) => (
                        <div key={category} className="mb-3">
                          <p className="px-2 py-1 text-[10px] font-medium text-subtle">
                            {category}
                          </p>
                          {items.map((item, index) =>
                            item.category === category ? (
                              <div key={item.id}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCodeSpaceIndex(index);
                                    setSelectedFilePath(null);
                                  }}
                                  className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] transition-colors ${
                                    index === codeSpaceIndex &&
                                    (selectedFilePath === null ||
                                      selectedFilePath === item.filePath ||
                                      !(item.extraSources ?? []).some(
                                        (f) => f.filePath === selectedFilePath,
                                      ))
                                      ? "bg-[var(--active-pill)] font-medium text-ink"
                                      : "text-muted hover:bg-[var(--hover)] hover:text-ink"
                                  }`}
                                >
                                  <FileCode2 size={13} className="shrink-0 text-sky-400/80" />
                                  <span className="truncate font-mono">
                                    {item.slug}.tsx
                                  </span>
                                </button>
                                {(item.extraSources ?? []).map((file) => {
                                  const label =
                                    file.filePath.split("/").pop() ??
                                    file.filePath;
                                  const active =
                                    index === codeSpaceIndex &&
                                    selectedFilePath === file.filePath;
                                  return (
                                    <button
                                      key={file.filePath}
                                      type="button"
                                      title={file.filePath}
                                      onClick={() => {
                                        setCodeSpaceIndex(index);
                                        setSelectedFilePath(file.filePath);
                                      }}
                                      className={`flex w-full items-center gap-2 rounded-lg py-1.5 pl-6 pr-2 text-left text-[11px] transition-colors ${
                                        active
                                          ? "bg-[var(--active-pill)] font-medium text-ink"
                                          : "text-subtle hover:bg-[var(--hover)] hover:text-ink"
                                      }`}
                                    >
                                      <FileCode2 size={12} className="shrink-0 text-sky-400/60" />
                                      <span className="truncate font-mono">
                                        {label}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            ) : null,
                          )}
                        </div>
                      ),
                    )}
                  </aside>

                  {/* Editor column */}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="code-tabs thin-scroll flex items-center gap-1 overflow-x-auto border-b border-hairline px-2 py-2 sm:px-3">
                      {items.map((item, index) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setCodeSpaceIndex(index);
                            setSelectedFilePath(null);
                          }}
                          className={`shrink-0 rounded-lg px-2.5 py-1.5 font-mono text-[11px] transition-colors sm:px-3 ${
                            index === codeSpaceIndex
                              ? "bg-[var(--active-pill)] font-medium text-ink"
                              : "text-subtle hover:bg-[var(--hover)] hover:text-ink"
                          }`}
                        >
                          <span className="mr-1.5 text-subtle">
                            {item.badge ?? item.id}
                          </span>
                          {item.slug}.tsx
                        </button>
                      ))}
                    </div>

                    {activeFiles.length > 1 && (
                      <div className="code-chrome thin-scroll flex items-center gap-1.5 overflow-x-auto border-b border-hairline px-3 py-2 sm:px-5">
                        <span className="mr-1 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-subtle">
                          Spec files
                        </span>
                        {activeFiles.map((file) => {
                          const active = activeFile?.filePath === file.filePath;
                          return (
                            <button
                              key={file.filePath}
                              type="button"
                              title={file.filePath}
                              onClick={() => setSelectedFilePath(file.filePath)}
                              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                                active
                                  ? "border-sky-400/35 bg-sky-500/12 font-medium text-sky-600 dark:text-sky-300"
                                  : "border-hairline text-muted hover:bg-[var(--hover)] hover:text-ink"
                              }`}
                            >
                              <FileCode2 size={11} className="text-sky-400" />
                              {file.label}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="thin-scroll code-surface flex-1 overflow-auto p-3 sm:p-5">
                      <CodeBlock code={activeFile?.source ?? activeItem.source} />
                    </div>

                    <div className="code-chrome flex items-center justify-between gap-3 border-t border-hairline px-3 py-2 font-mono text-[10px] text-subtle sm:px-5 sm:text-[11px]">
                      <span className="truncate">
                        {(activeFile?.source ?? activeItem.source)
                          .replace(/\r\n/g, "\n")
                          .split("\n").length}{" "}
                        lines
                        <span className="hidden sm:inline"> · Framer Motion + lucide-react</span>
                      </span>
                      <span className="shrink-0">ESC to close</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Copy confirmation toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 450, damping: 30 }}
              className="fixed right-4 bottom-4 z-[60] flex items-center gap-2.5 rounded-xl border border-emerald-400/25 bg-[var(--surface-raised)] px-4 py-2.5 text-xs font-medium text-ink shadow-2xl shadow-black/50 sm:right-5 sm:bottom-5"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-500 dark:text-emerald-300">
                <Check size={12} />
              </span>
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
