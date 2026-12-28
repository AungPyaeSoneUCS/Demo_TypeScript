"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ComponentType } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowDownRight,
  Check,
  Code2,
  Copy,
  FileCode2,
  Layers,
  Sparkles,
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
import CodeBlock from "@/components/showcase/CodeBlock";

type StatusHandler = { onStatusChange?: (status: string) => void };

const COMPONENTS: Record<string, ComponentType<StatusHandler>> = {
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
  "01 / SYSTEM": {
    title: "System Toggles",
    description: "Tactile controls with sequential illumination and spring feedback.",
  },
  "TAB BAR • PART 2": {
    title: "Tab Bar Interactions",
    description: "Six expressive navigation patterns built from live spec files.",
  },
};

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
};

function statusClasses(status: string) {
  if (status === "IN FLIGHT") {
    return { pill: "border-amber-400/25 bg-amber-400/10 text-amber-300", dot: "bg-[#F59E0B]" };
  }
  if (status === "CONNECTED") {
    return { pill: "border-sky-400/25 bg-sky-400/10 text-[#38BDF8]", dot: "bg-[#38BDF8]" };
  }
  if (status === "ONLINE" || status === "SEARCHING") {
    return { pill: "border-white/10 bg-white/5 text-slate-400", dot: "bg-slate-500" };
  }
  return {
    pill: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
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

export default function ShowcaseGallery({ items }: { items: ShowcaseItem[] }) {
  const [statuses, setStatuses] = useState<Record<string, string>>(() =>
    Object.fromEntries(items.map((item) => [item.id, item.initialStatus])),
  );
  const [filter, setFilter] = useState<string>("ALL");
  const [codeSpaceIndex, setCodeSpaceIndex] = useState<number | null>(null);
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
      .map((item) => `// ===== ${item.filePath} =====\n${item.source}`)
      .join("\n\n");
    await copyText(bundle);
    notify(`Copied all ${items.length} source files`);
  }, [items, notify]);

  useEffect(() => {
    if (codeSpaceIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCodeSpaceIndex(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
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
      <div className="relative z-10">
        {/* Top bar */}
        <nav className="glass-bar sticky top-0 z-40 border-b border-white/[0.07]">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-lg shadow-orange-500/25">
                <Layers size={17} strokeWidth={2.2} />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold tracking-tight text-white">
                  Motion Lab
                </p>
                <p className="text-[10px] font-medium tracking-[0.16em] text-slate-500">
                  SPEC SHOWCASE
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10px] text-slate-400 sm:inline-flex">
                {items.length} COMPONENTS
              </span>
              <button
                type="button"
                onClick={() => setCodeSpaceIndex(0)}
                className="inline-flex items-center gap-2 rounded-xl border border-orange-400/30 bg-orange-500/12 px-3.5 py-2 text-xs font-semibold text-orange-200 transition-colors hover:bg-orange-500/20"
              >
                <Code2 size={15} />
                Code Space
              </button>
            </div>
          </div>
        </nav>

        <main className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
          {/* Hero */}
          <header className="relative pt-12 pb-10 sm:pt-16 sm:pb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-slate-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              LIVE INTERACTIVE SPECS
            </div>

            <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl">
              Interfaces you can{" "}
              <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-sky-400 bg-clip-text text-transparent">
                feel.
              </span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
              A curated playground of system toggles and tab bar interactions.
              Try every motion, inspect the exact component source in the code
              space, and copy it in one click.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#gallery"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-slate-200"
              >
                Explore designs
                <ArrowDownRight size={15} />
              </a>
              <button
                type="button"
                onClick={handleCopyAll}
                className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/[0.09]"
              >
                <Copy size={14} />
                Copy all sources
              </button>
              <span className="ml-1 font-mono text-[11px] text-slate-500">
                Next.js 16 · Framer Motion · lucide-react
              </span>
            </div>
          </header>

          {/* Filter bar */}
          <div className="mb-10 flex flex-col gap-3 border-t border-white/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="thin-scroll flex items-center gap-1 overflow-x-auto rounded-xl border border-white/[0.07] bg-white/[0.03] p-1">
              {filters.map((option) => {
                const selected = filter === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setFilter(option.key)}
                    className={`relative shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                      selected ? "text-white" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="activeFilter"
                        transition={{ type: "spring", stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded-lg border border-white/12 bg-white/10"
                      />
                    )}
                    <span className="relative flex items-center gap-2">
                      {option.label}
                      <span className="font-mono text-[10px] text-slate-500">
                        {option.count}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500">
              Tap, hold, and scroll inside each preview
            </p>
          </div>

          {/* Grouped sections */}
          <div id="gallery" className="space-y-14 scroll-mt-24">
            {categories.map((group) => {
              const meta = CATEGORY_META[group.category];
              return (
                <section key={group.category}>
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-orange-300/90">
                        <Sparkles size={12} />
                        {group.category}
                      </div>
                      <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                        {meta?.title ?? group.category}
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">
                        {meta?.description}
                      </p>
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-slate-500">
                      {group.entries.length} SPEC
                      {group.entries.length > 1 ? "S" : ""}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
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
                          className="showcase-card group relative flex flex-col rounded-[22px] border border-white/[0.08] transition-colors hover:border-white/[0.18]"
                        >
                          <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

                          <header className="flex items-start justify-between gap-3 px-5 pt-5 pb-4">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] font-mono text-[11px] font-semibold text-slate-300">
                                  {item.badge ?? item.id}
                                </span>
                                <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500">
                                  {item.category}
                                </span>
                              </div>
                              <h3 className="mt-3 text-lg font-semibold tracking-tight text-white">
                                {item.title}
                              </h3>
                              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                                {item.summary}
                              </p>
                              <p className="mt-2 font-mono text-[10px] tracking-wide text-slate-600">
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

                          <div className="px-4 pb-4">
                            <div className="preview-frame relative h-[380px] overflow-hidden rounded-[16px]">
                              {Preview ? (
                                <Preview
                                  onStatusChange={(next) => handleStatus(item.id, next)}
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                                  Preview unavailable
                                </div>
                              )}
                            </div>
                          </div>

                          <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] px-5 py-3.5">
                            <span className="flex min-w-0 items-center gap-2 font-mono text-[11px] text-slate-500">
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400/70" />
                              <span className="truncate">{item.filePath}</span>
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopy(
                                    item.source,
                                    `card-${item.id}`,
                                    `${item.slug}.tsx`,
                                  )
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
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
                                onClick={() => setCodeSpaceIndex(index)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-1.5 text-xs font-semibold text-white shadow-md shadow-orange-500/20 transition-opacity hover:opacity-90"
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

          <footer className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-6 text-[11px] text-slate-500">
            <span>Motion Lab — built from the local design spec files.</span>
            <span className="font-mono">Next.js 16 · Tailwind 4 · Framer Motion</span>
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
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-md sm:p-6"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.97, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 14 }}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                onClick={(event) => event.stopPropagation()}
                className="flex h-[min(90vh,900px)] w-full max-w-6xl flex-col overflow-hidden rounded-[24px] border border-white/12 bg-[#101218] shadow-2xl shadow-black/70"
              >
                {/* IDE-style title bar */}
                <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#141720] px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                    </div>
                    <div className="hidden h-4 w-px bg-white/10 sm:block" />
                    <div className="flex items-center gap-2">
                      <Code2 size={15} className="text-orange-400" />
                      <span className="text-xs font-semibold text-white">
                        Code Space
                      </span>
                      <span className="hidden font-mono text-[11px] text-slate-500 sm:inline">
                        / {activeItem.filePath}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          activeItem.source,
                          `modal-${activeItem.id}`,
                          `${activeItem.slug}.tsx`,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                    >
                      {copiedKey === `modal-${activeItem.id}` ? (
                        <Check size={13} />
                      ) : (
                        <Copy size={13} />
                      )}
                      {copiedKey === `modal-${activeItem.id}`
                        ? "Copied"
                        : "Copy Source Code"}
                    </button>
                    <button
                      type="button"
                      aria-label="Close code space"
                      onClick={() => setCodeSpaceIndex(null)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                <div className="flex min-h-0 flex-1">
                  {/* File explorer */}
                  <aside className="thin-scroll hidden w-60 shrink-0 overflow-y-auto border-r border-white/[0.07] bg-[#0D0F14] p-3 md:block">
                    <p className="px-2 pb-2 text-[10px] font-semibold tracking-[0.18em] text-slate-600">
                      EXPLORER
                    </p>
                    {Array.from(new Set(items.map((item) => item.category))).map(
                      (category) => (
                        <div key={category} className="mb-3">
                          <p className="px-2 py-1 text-[10px] font-medium text-slate-500">
                            {category}
                          </p>
                          {items.map((item, index) =>
                            item.category === category ? (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setCodeSpaceIndex(index)}
                                className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] transition-colors ${
                                  index === codeSpaceIndex
                                    ? "bg-white/10 text-white"
                                    : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                                }`}
                              >
                                <FileCode2 size={13} className="shrink-0 text-sky-400/80" />
                                <span className="truncate font-mono">
                                  {item.slug}.tsx
                                </span>
                              </button>
                            ) : null,
                          )}
                        </div>
                      ),
                    )}
                  </aside>

                  {/* Editor column */}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="thin-scroll flex items-center gap-1 overflow-x-auto border-b border-white/[0.07] bg-[#0F1117] px-3 py-2">
                      {items.map((item, index) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setCodeSpaceIndex(index)}
                          className={`shrink-0 rounded-lg px-3 py-1.5 font-mono text-[11px] transition-colors ${
                            index === codeSpaceIndex
                              ? "bg-white/10 text-white"
                              : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
                          }`}
                        >
                          <span className="mr-1.5 text-slate-600">
                            {item.badge ?? item.id}
                          </span>
                          {item.slug}.tsx
                        </button>
                      ))}
                    </div>

                    <div className="thin-scroll flex-1 overflow-auto bg-[#0B0D12] p-4 sm:p-5">
                      <CodeBlock code={activeItem.source} />
                    </div>

                    <div className="flex items-center justify-between border-t border-white/[0.07] bg-[#101218] px-4 py-2 font-mono text-[11px] text-slate-500 sm:px-5">
                      <span>
                        {activeItem.source.replace(/\r\n/g, "\n").split("\n").length} lines
                        · Framer Motion + lucide-react
                      </span>
                      <span>ESC to close</span>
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
              className="fixed right-5 bottom-5 z-[60] flex items-center gap-2.5 rounded-xl border border-emerald-400/25 bg-[#141820]/95 px-4 py-2.5 text-xs font-medium text-white shadow-2xl shadow-black/50 backdrop-blur-md"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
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
