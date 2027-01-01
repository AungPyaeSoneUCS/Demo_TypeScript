"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ComponentType } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUp,
  Blend,
  Box,
  Bug,
  CalendarDays,
  Check,
  Clapperboard,
  Code2,
  Copy,
  Cpu,
  ExternalLink,
  FileCode2,
  Flower2,
  Gauge,
  GitBranch,
  Heart,
  Keyboard,
  Layers,
  LayoutGrid,
  Mail,
  MapPin,
  Monitor,
  Moon,
  MousePointer2,
  MousePointerClick,
  Palette,
  PanelBottom,
  PartyPopper,
  Phone,
  ShieldCheck,
  Sparkles,
  Sun,
  Table2,
  ToggleRight,
  Trees,
  Type,
  X,
  type LucideIcon,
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
import CssShadowsDemo from "@/components/css-shadows/CssShadowsDemo";
import HtmlTablesDemo from "@/components/html-tables/HtmlTablesDemo";
import CssGradientsDemo from "@/components/css-gradients/CssGradientsDemo";
import NewYear2027Demo from "@/components/new-year-2027/NewYear2027Demo";
import FloresMoradasDemo from "@/components/flores-moradas/FloresMoradasDemo";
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
import { DEMO_IDENTITY } from "@/lib/demoIdentity";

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

function CssShadowsPreview({ onStatusChange }: StatusHandler) {
  return <CssShadowsDemo compact onStatusChange={onStatusChange} />;
}

function HtmlTablesPreview({ onStatusChange }: StatusHandler) {
  return <HtmlTablesDemo compact onStatusChange={onStatusChange} />;
}

function CssGradientsPreview({ onStatusChange }: StatusHandler) {
  return <CssGradientsDemo compact onStatusChange={onStatusChange} />;
}

function NewYear2027Preview({ onStatusChange }: StatusHandler) {
  return <NewYear2027Demo compact onStatusChange={onStatusChange} />;
}

function FloresMoradasPreview({ onStatusChange }: StatusHandler) {
  return <FloresMoradasDemo compact onStatusChange={onStatusChange} />;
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
  CssShadowsDemo: CssShadowsPreview,
  HtmlTablesDemo: HtmlTablesPreview,
  CssGradientsDemo: CssGradientsPreview,
  NewYear2027Demo: NewYear2027Preview,
  FloresMoradasDemo: FloresMoradasPreview,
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

type CategoryMeta = {
  title: string;
  description: string;
  Icon: LucideIcon;
};

const CATEGORY_META: Record<string, CategoryMeta> = {
  "BUTTONS / INTERACTION": {
    title: "Interactive Buttons",
    description: "Motion-rich button states with glow, morph, and tactile feedback.",
    Icon: MousePointerClick,
  },
  "AUTH / VERIFICATION": {
    title: "Auth & Verification",
    description: "Passkey and OTP sign-in flows with expressive state transitions.",
    Icon: ShieldCheck,
  },
  "01 / SYSTEM": {
    title: "System Toggles",
    description: "Tactile controls with sequential illumination and spring feedback.",
    Icon: ToggleRight,
  },
  "TAB BAR • PART 2": {
    title: "Tab Bar Interactions",
    description: "Six expressive navigation patterns with spring physics and gesture feedback.",
    Icon: PanelBottom,
  },
  "CANVAS / HOLIDAY": {
    title: "Canvas & Holiday",
    description: "Procedural HTML5 canvas scenes with particles, glow, and choreographed timelines.",
    Icon: Trees,
  },
  "SEASONAL / CELEBRATION": {
    title: "Seasonal & Celebration",
    description:
      "Countdowns, digit flips, and interactive canvas fireworks for milestone celebrations.",
    Icon: PartyPopper,
  },
  "SEASONAL / GREETING": {
    title: "Seasonal & Greeting",
    description:
      "Blooming floral bouquets, glowing keepsake cards, and animated greeting reveals.",
    Icon: Flower2,
  },
  "CANVAS / 3D": {
    title: "3D & Canvas",
    description: "Real-time 3D projection, parametric geometry, and typographic canvas art.",
    Icon: Box,
  },
  "HTML / FORMS": {
    title: "HTML & Forms",
    description: "Native HTML attributes, form inputs, and live virtual keyboard behaviors.",
    Icon: Keyboard,
  },
  "UI / PROGRESS": {
    title: "Progress & Meters",
    description: "Capacity bars, threshold zones, and right-anchored mask reveals.",
    Icon: Gauge,
  },
  "CSS / CURSOR": {
    title: "CSS & Cursors",
    description: "Native CSS cursor keywords, custom SVG cursors, and pointer interactions.",
    Icon: MousePointer2,
  },
  "JS / STRINGS": {
    title: "JavaScript Strings",
    description: "String methods, index slicing, and character-level highlighting.",
    Icon: Type,
  },
  "CSS / ANIMATIONS": {
    title: "CSS Animations",
    description: "Pure CSS @keyframes motion inside a live browser stage with synced code.",
    Icon: Clapperboard,
  },
  "JS / DATES": {
    title: "JavaScript Dates",
    description: "Date getters, UTC conversion, and locale formats with live timestamp highlighting.",
    Icon: CalendarDays,
  },
  "CSS / EFFECTS": {
    title: "CSS Shadows",
    description: "Box-shadow, drop-shadow filter, and text-shadow techniques with live CSS.",
    Icon: Blend,
  },
  "HTML / TABLES": {
    title: "HTML Tables",
    description: "Semantic table elements, spans, and accessible structure step by step.",
    Icon: Table2,
  },
  "CSS / BACKGROUNDS": {
    title: "CSS Gradients",
    description:
      "Linear, radial, and conic gradients with hard stops, repeating patterns, and clipped text.",
    Icon: Palette,
  },
};

function getCategoryIcon(category: string): LucideIcon {
  return CATEGORY_META[category]?.Icon ?? Layers;
}

const AUTHOR_URL = DEMO_IDENTITY.github;
const REPO_URL = DEMO_IDENTITY.repo;
const AUTHOR_EMAIL = DEMO_IDENTITY.email;
const AUTHOR_PHONE = DEMO_IDENTITY.phone;
const AUTHOR_PHONE_HREF = `tel:${DEMO_IDENTITY.phoneIntl.replace(/\s+/g, "")}`;
const AUTHOR_REGION = DEMO_IDENTITY.region;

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

const AMBER_STATUSES = new Set([
  "IN FLIGHT",
  "VERIFYING",
  "VERIFYING...",
  "AUTO-FILLING...",
  "MERGING...",
  "LOADING",
  "PRESSED",
  "SCANNING...",
  "SIGNING IN...",
  "LOGGING IN...",
  "GROWING",
  "TOPPING",
  "WRAPPING",
  "TRACING",
  "FINAL 5S",
  "WARNING",
  "PICK ACCOUNT",
]);

const SKY_STATUSES = new Set([
  "CONNECTED",
  "GLOWING",
  "TRACKING CURSOR",
  "RIPPLING",
  "CHOOSE ACCOUNT",
  "READY TO VERIFY",
  "AUTO TOUR",
  "COUNTDOWN",
  "FLIPPING",
  "SPINNING",
  "BOUQUET",
  "MENU OPEN",
  "OUTLINE → FILLED",
  "TAP SAVED",
  "TAP LIKES",
  "CODE RESENT",
]);

const NEUTRAL_STATUSES = new Set([
  "DIMMED",
  "PAUSED",
  "ONLINE",
  "SEARCHING",
  "ENTER CODE",
  "SUBMIT",
  "HOVER ME",
  "GET STARTED",
  "CONTINUE",
  "USE PASSKEY",
  "SOCIAL LOGIN",
  "ENTER EMAIL",
  "SIGN IN",
  "LOG IN",
  "ADD ITEM",
  "TAP +",
  "SCROLL DOWN",
  "LONG PRESS",
  "WAITING...",
  "BAR HIDDEN",
]);

const ROSE_STATUSES = new Set([
  "WRONG CODE",
  "INCOMPLETE CODE",
  "FULL",
]);

const TONES = {
  amber: {
    pill: "border-amber-400/25 bg-amber-400/10 text-amber-500 dark:text-amber-300",
    dot: "bg-[#F59E0B]",
  },
  sky: {
    pill: "border-sky-400/25 bg-sky-400/10 text-sky-600 dark:text-[#38BDF8]",
    dot: "bg-[#38BDF8]",
  },
  neutral: {
    pill: "border-hairline bg-black/5 dark:bg-white/5 text-slate-500 dark:text-slate-400",
    dot: "bg-slate-400 dark:bg-slate-500",
  },
  rose: {
    pill: "border-rose-400/25 bg-rose-400/10 text-rose-500 dark:text-rose-300",
    dot: "bg-rose-400",
  },
  emerald: {
    pill: "border-emerald-400/25 bg-emerald-400/10 text-emerald-600 dark:text-emerald-300",
    dot: "bg-emerald-400",
  },
} as const;

function statusClasses(status: string) {
  if (AMBER_STATUSES.has(status)) return TONES.amber;
  if (SKY_STATUSES.has(status) || status.startsWith("NOTCH ON ")) return TONES.sky;
  if (NEUTRAL_STATUSES.has(status)) return TONES.neutral;
  if (ROSE_STATUSES.has(status)) return TONES.rose;
  return TONES.emerald;
}

function GithubIcon({
  size = 14,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.93.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.75 2.69 1.25 3.35.95.1-.74.4-1.25.72-1.53-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.1 11.1 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.67.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .3.2.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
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
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const codeSpaceCloseRef = useRef<HTMLButtonElement>(null);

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
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
    };
  }, []);

  const handleCopy = useCallback(
    async (text: string, key: string, label: string) => {
      await copyText(text);
      setCopiedKey(key);
      notify(`Copied ${label}`);
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => {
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
    codeSpaceCloseRef.current?.focus();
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
  const filters: { key: string; label: string; count: number; Icon: LucideIcon }[] = [
    {
      key: "ALL",
      label: "All designs",
      count: items.length,
      Icon: LayoutGrid,
    },
    ...Array.from(new Set(items.map((item) => item.category))).map((category) => ({
      key: category,
      label: category,
      count: items.filter((item) => item.category === category).length,
      Icon: getCategoryIcon(category),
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
                onClick={() => {
                  setCodeSpaceIndex(0);
                  setSelectedFilePath(null);
                }}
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
              A curated playground of {items.length} interactive buttons, auth
              flows, system toggles, tab bars, canvas art, and JS/CSS showcases.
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
              <span className="inline-flex items-center justify-center gap-1.5 text-center font-mono text-[11px] text-subtle sm:ml-1 sm:justify-start sm:text-left">
                <Cpu size={12} className="shrink-0" />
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
                  const FilterIcon = option.Icon;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => setFilter(option.key)}
                      aria-pressed={selected}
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
                      <span className="relative flex items-center gap-1.5 whitespace-nowrap">
                        <FilterIcon
                          size={13}
                          className={
                            selected
                              ? "text-orange-500 dark:text-orange-300"
                              : "text-subtle"
                          }
                        />
                        {option.label}
                        <span className="ml-0.5 font-mono text-[10px] text-subtle">
                          {option.count}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="hidden items-center gap-1.5 text-[11px] text-subtle lg:inline-flex">
              <MousePointerClick size={12} />
              Tap, hold, and scroll inside each preview
            </p>
          </div>

          {/* Grouped sections */}
          <div id="gallery" className="space-y-12 scroll-mt-20 sm:space-y-14 sm:scroll-mt-24">
            {categories.map((group) => {
              const meta = CATEGORY_META[group.category];
              const SectionIcon = meta?.Icon ?? Sparkles;
              return (
                <section key={group.category}>
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-orange-600 dark:text-orange-300/90">
                        <SectionIcon size={13} />
                        {group.category}
                      </div>
                      <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                        {meta?.title ?? group.category}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-muted">
                        {meta?.description}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-black/[0.03] px-2.5 py-1 font-mono text-[10px] text-subtle dark:bg-white/[0.03]">
                      <Layers size={11} />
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

                          <footer className="mt-auto flex flex-col items-center justify-center gap-3 border-t border-hairline px-4 py-3.5 text-center sm:px-5">
                            <span
                              title={item.filePath}
                              className="inline-flex max-w-full min-w-0 items-center justify-center gap-1.5 rounded-lg border border-hairline bg-black/[0.02] px-2.5 py-1 font-mono text-[10px] text-subtle dark:bg-white/[0.03] sm:text-[11px]"
                            >
                              <FileCode2 size={12} className="shrink-0 text-emerald-500 dark:text-emerald-400" />
                              <span className="truncate">{item.filePath}</span>
                            </span>
                            <div className="flex w-full flex-wrap items-center justify-center gap-2">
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

          {/* Author & repository credit — centered icon footer */}
          <footer
            data-testid="site-footer"
            className="mt-16 flex flex-col items-center justify-center gap-6 border-t border-hairline pt-10 pb-2 text-center text-xs text-muted sm:mt-20 sm:gap-7 sm:pt-12"
          >
            <a
              href="#top"
              className="group inline-flex items-center gap-2.5 rounded-2xl border border-hairline bg-black/[0.02] px-4 py-2.5 transition-colors hover:border-hairline-strong hover:bg-[var(--hover)] dark:bg-white/[0.03]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-md shadow-orange-500/25">
                <Layers size={16} strokeWidth={2.2} />
              </span>
              <span className="text-left leading-tight">
                <span className="block text-sm font-semibold tracking-tight text-ink">
                  Motion Lab
                </span>
                <span className="block font-mono text-[10px] tracking-[0.14em] text-subtle">
                  {items.length} INTERACTIVE SPECS
                </span>
              </span>
            </a>

            {/* Icon contact chips */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
              <a
                href={AUTHOR_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-hairline bg-black/[0.03] px-3.5 py-2 font-medium text-ink transition-colors hover:border-orange-400/40 hover:bg-orange-500/10 dark:bg-white/[0.04]"
              >
                <GithubIcon
                  size={14}
                  className="text-orange-500 dark:text-orange-300"
                />
                <span>{DEMO_IDENTITY.username}</span>
              </a>
              <a
                href={`mailto:${AUTHOR_EMAIL}`}
                className="inline-flex items-center gap-2 rounded-full border border-hairline bg-black/[0.03] px-3.5 py-2 font-medium text-muted transition-colors hover:border-sky-400/40 hover:text-ink dark:bg-white/[0.04]"
              >
                <Mail
                  size={13}
                  className="shrink-0 text-sky-500 dark:text-sky-300"
                />
                <span>{AUTHOR_EMAIL}</span>
              </a>
              <a
                href={AUTHOR_PHONE_HREF}
                className="inline-flex items-center gap-2 rounded-full border border-hairline bg-black/[0.03] px-3.5 py-2 font-medium text-muted transition-colors hover:border-emerald-400/40 hover:text-ink dark:bg-white/[0.04]"
              >
                <Phone
                  size={13}
                  className="shrink-0 text-emerald-500 dark:text-emerald-300"
                />
                <span className="font-mono">{AUTHOR_PHONE}</span>
              </a>
              <span className="inline-flex items-center gap-2 rounded-full border border-hairline bg-black/[0.03] px-3.5 py-2 font-medium text-muted dark:bg-white/[0.04]">
                <MapPin
                  size={13}
                  className="shrink-0 text-rose-500 dark:text-rose-300"
                />
                <span>{AUTHOR_REGION}</span>
              </span>
            </div>

            {/* Icon quick links */}
            <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-[11px] text-subtle transition-colors hover:bg-[var(--hover)] hover:text-ink"
              >
                <GitBranch size={13} />
                Demo_TypeScript
                <ExternalLink size={11} />
              </a>
              <a
                href={`${REPO_URL}/issues`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] text-subtle transition-colors hover:bg-[var(--hover)] hover:text-ink"
              >
                <Bug size={13} />
                Report an issue
              </a>
              <a
                href="#gallery"
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] text-subtle transition-colors hover:bg-[var(--hover)] hover:text-ink"
              >
                <LayoutGrid size={13} />
                Browse designs
              </a>
              <a
                href="#top"
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] text-subtle transition-colors hover:bg-[var(--hover)] hover:text-ink"
              >
                <ArrowUp size={13} />
                Back to top
              </a>
            </div>

            {/* Tech stack badges */}
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[11px] text-subtle">
              <span className="inline-flex items-center gap-1.5">
                <Cpu size={12} className="text-sky-500 dark:text-sky-300" />
                Next.js 16
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Palette size={12} className="text-cyan-500 dark:text-cyan-300" />
                Tailwind 4
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles
                  size={12}
                  className="text-orange-500 dark:text-orange-300"
                />
                Framer Motion
              </span>
            </div>

            <p className="flex flex-wrap items-center justify-center gap-1.5 font-mono text-[11px] text-subtle">
              <span>© 2026 {DEMO_IDENTITY.name}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                Made with
                <Heart size={11} className="fill-rose-500 text-rose-500" />
                in Myanmar (UTC+06:30)
              </span>
            </p>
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
                role="dialog"
                aria-modal="true"
                aria-label="Code Space"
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
                      aria-label={
                        copiedKey ===
                        `modal-${activeItem.id}-${activeFile?.filePath}`
                          ? "Copied"
                          : "Copy source code"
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
                      ref={codeSpaceCloseRef}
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
                      (category) => {
                        const CatIcon = getCategoryIcon(category);
                        return (
                        <div key={category} className="mb-3">
                          <p className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-medium text-subtle">
                            <CatIcon
                              size={11}
                              className="shrink-0 text-orange-400/80"
                            />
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
                        );
                      },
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
                      <span className="inline-flex shrink-0 items-center gap-1.5">
                        <Keyboard size={11} />
                        ESC to close
                      </span>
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
