"use client";

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Check,
  Globe,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";

export type HtmlTablesDemoProps = {
  onStatusChange?: (status: string) => void;
  compact?: boolean;
  autoPlay?: boolean;
};

type BeatKey =
  | "table"
  | "caption"
  | "th"
  | "tbody"
  | "colspan"
  | "rowspan"
  | "tfoot"
  | "summary";

type BeatSpec = {
  key: BeatKey;
  label: string;
  chip: string;
  code: string;
  description: string;
  counter: string;
  startMs: number;
  nextLabel: string;
};

/* Exact 19.9s loop: steps run 2.3s–2.9s each, summary lands at 17.9s and holds 2.0s */
const BEATS: BeatSpec[] = [
  {
    key: "table",
    label: "table",
    chip: "<table><tr><td>",
    code: "<table>",
    description: "rows and cells",
    counter: "1 / 7",
    startMs: 0,
    nextLabel: "<table>",
  },
  {
    key: "caption",
    label: "caption",
    chip: "<caption>",
    code: "<caption>",
    description: "the table's title",
    counter: "2 / 7",
    startMs: 2600,
    nextLabel: "<caption>",
  },
  {
    key: "th",
    label: "th",
    chip: "<thead><th>",
    code: "<th>",
    description: "header cells",
    counter: "3 / 7",
    startMs: 5400,
    nextLabel: "<th>",
  },
  {
    key: "tbody",
    label: "tbody",
    chip: "<tbody>",
    code: "<tbody>",
    description: "the body rows",
    counter: "4 / 7",
    startMs: 7700,
    nextLabel: "<tbody>",
  },
  {
    key: "colspan",
    label: "colspan",
    chip: '<td colspan="2">',
    code: "colspan",
    description: "merge across",
    counter: "5 / 7",
    startMs: 10000,
    nextLabel: "colspan",
  },
  {
    key: "rowspan",
    label: "rowspan",
    chip: '<td rowspan="2">',
    code: "rowspan",
    description: "merge down",
    counter: "6 / 7",
    startMs: 12500,
    nextLabel: "rowspan",
  },
  {
    key: "tfoot",
    label: "tfoot",
    chip: "<tfoot>",
    code: "<tfoot>",
    description: "summary row",
    counter: "7 / 7",
    startMs: 15000,
    nextLabel: "<tfoot>",
  },
  {
    key: "summary",
    label: "Summary",
    chip: "<table>",
    code: "",
    description: "readable by everyone",
    counter: "7 / 7",
    startMs: 17900,
    nextLabel: "Summary",
  },
];

const LOOP_MS = 19900;
const STEP1_MID_MS = 1000;

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;
const MERGE_SPRING = { type: "spring", stiffness: 360, damping: 28 } as const;
const POP_TRANSITION = { duration: 0.22, ease: "easeOut" as const };

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* Seamless flat-top hexagonal lattice on #F5F4FD */
const HEX_PATTERN_BG = (() => {
  const r = 16;
  const half = 8;
  const q = 13.8564;
  const h = 27.7128;
  const w = 48;
  const polyPoints = (cx: number, cy: number) =>
    [
      [cx + r, cy],
      [cx + half, cy + q],
      [cx - half, cy + q],
      [cx - r, cy],
      [cx - half, cy - q],
      [cx + half, cy - q],
    ]
      .map(([x, y]) => `${Number(x.toFixed(4))},${Number(y.toFixed(4))}`)
      .join(" ");

  const centers: [number, number][] = [
    [24, 13.8564],
    [0, 0],
    [48, 0],
    [0, 27.7128],
    [48, 27.7128],
  ];

  const polygons = centers
    .map(([cx, cy]) => `<polygon points="${polyPoints(cx, cy)}"/>`)
    .join("");

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<defs><clipPath id="hexclip-tables"><rect width="${w}" height="${h}"/></clipPath></defs>` +
    `<g clip-path="url(#hexclip-tables)" fill="none" stroke="#6D5EF3" stroke-opacity="0.075" stroke-width="1">` +
    polygons +
    `</g></svg>`;

  return {
    backgroundColor: "#F5F4FD",
    backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
  };
})();

function renderTagMarkup(source: string, prefix: string) {
  const nodes: ReactNode[] = [];
  const tagRegex = /<[^>]*>/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let k = 0;

  while ((match = tagRegex.exec(source)) !== null) {
    if (match.index > last) {
      nodes.push(
        <span key={`${prefix}-plain-${k++}`}>
          {source.slice(last, match.index)}
        </span>,
      );
    }
    const full = match[0];
    const inner = full.slice(1, -1);
    const spaceIdx = inner.indexOf(" ");

    if (spaceIdx === -1) {
      nodes.push(
        <Fragment key={`${prefix}-tag-${k++}`}>
          <span className="text-slate-400">&lt;</span>
          <span className="font-semibold text-[#6D5EF3]">{inner}</span>
          <span className="text-slate-400">&gt;</span>
        </Fragment>,
      );
    } else {
      const tag = inner.slice(0, spaceIdx);
      const attr = inner.slice(spaceIdx + 1);
      const eq = attr.indexOf("=");
      const attrName = eq === -1 ? attr : attr.slice(0, eq);
      const attrVal = eq === -1 ? "" : attr.slice(eq + 1);
      nodes.push(
        <Fragment key={`${prefix}-tag-${k++}`}>
          <span className="text-slate-400">&lt;</span>
          <span className="font-semibold text-[#6D5EF3]">{tag}</span>
          <span> </span>
          <span className="text-[#0D9488]">{attrName}</span>
          {eq !== -1 ? (
            <>
              <span className="text-slate-400">=</span>
              <span className="text-[#DB2777]">{attrVal}</span>
            </>
          ) : null}
          <span className="text-slate-400">&gt;</span>
        </Fragment>,
      );
    }
    last = match.index + full.length;
  }

  if (last < source.length) {
    nodes.push(
      <span key={`${prefix}-tail`}>{source.slice(last)}</span>,
    );
  }
  return nodes;
}

/* ------------------------------ Event palette ----------------------------- */

const EVENT_STYLES = {
  Workshop: { bg: "#EDE9FE", fg: "#5B21B6" },
  Standup: { bg: "#E0F2FE", fg: "#0369A1" },
  Review: { bg: "#FEF3C7", fg: "#854D0E" },
  Design: { bg: "#FCE7F3", fg: "#9D174D" },
  Hackathon: { bg: "#FFEDD5", fg: "#9A3412" },
  "1:1s": { bg: "#DCFCE7", fg: "#166534" },
} as const;

type EventName = keyof typeof EVENT_STYLES;

const BADGE_BASE =
  "pointer-events-none inline-flex items-center whitespace-nowrap rounded-md px-1.5 py-0.5 font-mono text-[9.5px] font-bold leading-[14px] text-white shadow-[0_3px_8px_rgba(15,23,42,0.16)] sm:text-[10.5px]";

/* Overlay item alignment against a measured anchor element */
type OverlayAlign =
  | "frame"
  | "tl"
  | "tr"
  | "bl"
  | "above-left"
  | "tfoot-tag"
  | "caption-inline-right"
  | "caption-edge-right";

type OverlaySpec = {
  id: string;
  anchor:
    | "table"
    | "captionBar"
    | "thead"
    | "row0"
    | "standup"
    | "tbody"
    | "tfoot";
  align: OverlayAlign;
  pad?: number;
  badgeKey: string;
};

const FOOTER_VALUES = ["Booked", "3h", "2h", "3h"];

export default function HtmlTablesDemo({
  onStatusChange,
  compact = false,
  autoPlay = true,
}: HtmlTablesDemoProps) {
  const [beatIndex, setBeatIndex] = useState(0);
  const [step1Phase, setStep1Phase] = useState(0);
  const [tourState, setTourState] = useState<"auto" | "paused" | "manual">(
    autoPlay ? "auto" : "paused",
  );
  const [cycleId, setCycleId] = useState(0);

  const statusCallbackRef = useRef(onStatusChange);
  statusCallbackRef.current = onStatusChange;

  useEffect(() => {
    statusCallbackRef.current?.(
      tourState === "auto"
        ? "AUTO TOUR"
        : tourState === "paused"
          ? "PAUSED"
          : "MANUAL",
    );
  }, [tourState]);

  /* ------------------------------ Auto-tour loop ---------------------------- */

  const scheduleTimers = (fromBeat: number, includeCurrentReset: boolean) => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const baseStart = BEATS[fromBeat].startMs;

    if (includeCurrentReset) {
      setBeatIndex(fromBeat);
      setStep1Phase(fromBeat === 0 ? 0 : 1);
    }

    if (fromBeat === 0) {
      timers.push(
        setTimeout(() => setStep1Phase(1), STEP1_MID_MS),
      );
    }

    for (let i = fromBeat + 1; i < BEATS.length; i++) {
      timers.push(
        setTimeout(() => setBeatIndex(i), BEATS[i].startMs - baseStart),
      );
    }

    timers.push(
      setTimeout(
        () => setCycleId((c) => c + 1),
        LOOP_MS - baseStart,
      ),
    );

    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  };

  const resumeFromBeatRef = useRef<number | null>(null);

  useEffect(() => {
    if (tourState !== "auto") return;
    const fromBeat = resumeFromBeatRef.current ?? 0;
    resumeFromBeatRef.current = null;
    return scheduleTimers(fromBeat, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourState, cycleId]);

  const handleBeatSelect = (index: number) => {
    setTourState("manual");
    setBeatIndex(index);
    if (index === 0) setStep1Phase(1);
  };

  const startFreshTour = () => {
    resumeFromBeatRef.current = null;
    setBeatIndex(0);
    setStep1Phase(0);
    setTourState("auto");
    setCycleId((c) => c + 1);
  };

  const togglePlayPause = () => {
    if (tourState === "auto") {
      setTourState("paused");
    } else if (tourState === "paused") {
      resumeFromBeatRef.current = beatIndex;
      setTourState("auto");
    } else {
      startFreshTour();
    }
  };

  /* --------------------------- Semantic state flags ------------------------- */

  const beat = BEATS[beatIndex];
  const showCaption = beatIndex >= 1;
  const showTheadOutline = beatIndex >= 2;
  const isWedThSpotlight = beatIndex >= 2;
  const showTbodyOutline = beatIndex >= 3;
  const hasColspan = beatIndex >= 4;
  const hasRowspan = beatIndex >= 5;
  const showTfoot = beatIndex >= 6;
  const isSummary = beatIndex === 7;
  const counterGreen = beatIndex >= 6;
  const showRowCellHighlight =
    beatIndex === 0 && (tourState !== "auto" || step1Phase === 1);

  /* -------------------- Overlay positioning (rAF bursts) -------------------- */

  const tableAreaRef = useRef<HTMLDivElement>(null);
  const anchorsRef = useRef<Record<string, HTMLElement | null>>({});
  const overlayElsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const overlaySpecsRef = useRef<OverlaySpec[]>([]);

  const overlaySpecs: OverlaySpec[] = [
    { id: "frame-table", anchor: "table", align: "frame", pad: 7, badgeKey: "" },
    ...(showTheadOutline
      ? [
          {
            id: "frame-thead",
            anchor: "thead",
            align: "frame",
            pad: 2.5,
            badgeKey: "",
          } as OverlaySpec,
        ]
      : []),
    ...(showRowCellHighlight
      ? [
          {
            id: "frame-row0",
            anchor: "row0",
            align: "frame",
            pad: 3,
            badgeKey: "",
          } as OverlaySpec,
        ]
      : []),
    ...(showTbodyOutline
      ? [
          {
            id: "frame-tbody",
            anchor: "tbody",
            align: "frame",
            pad: 2.5,
            badgeKey: "",
          } as OverlaySpec,
        ]
      : []),
    ...(showTfoot
      ? [
          {
            id: "frame-tfoot",
            anchor: "tfoot",
            align: "frame",
            pad: 2.5,
            badgeKey: "",
          } as OverlaySpec,
        ]
      : []),
    { id: "badge-table", anchor: "table", align: "tl", badgeKey: "<table>" },
    ...(showCaption
      ? [
          {
            id: "badge-caption",
            anchor: "captionBar",
            align: (beatIndex === 1
              ? "caption-inline-right"
              : "caption-edge-right") as OverlayAlign,
            badgeKey: "<caption>",
          } as OverlaySpec,
        ]
      : []),
    ...(showTheadOutline
      ? [
          {
            id: "badge-thead",
            anchor: "thead",
            align: "tl",
            badgeKey: "<thead>",
          } as OverlaySpec,
          {
            id: "badge-tr-thead",
            anchor: "thead",
            align: "tr",
            badgeKey: "<tr>",
          } as OverlaySpec,
        ]
      : []),
    ...(showRowCellHighlight
      ? [
          {
            id: "badge-tr-row0",
            anchor: "row0",
            align: "tr",
            badgeKey: "<tr>",
          } as OverlaySpec,
          {
            id: "badge-td-standup",
            anchor: "standup",
            align: "above-left",
            badgeKey: "<td>",
          } as OverlaySpec,
        ]
      : []),
    ...(showTbodyOutline
      ? [
          {
            id: "badge-tbody",
            anchor: "tbody",
            align: "bl",
            badgeKey: "<tbody>",
          } as OverlaySpec,
        ]
      : []),
    ...(showTfoot
      ? [
          {
            id: "badge-tfoot",
            anchor: "tfoot",
            align: "tfoot-tag",
            badgeKey: "<tfoot>",
          } as OverlaySpec,
        ]
      : []),
  ];

  overlaySpecsRef.current = overlaySpecs;

  useIsomorphicLayoutEffect(() => {
    let rafId = 0;

    const updatePositions = () => {
      const area = tableAreaRef.current;
      if (!area) return;
      const ar0 = area.getBoundingClientRect();
      const scale = area.offsetWidth > 0 ? ar0.width / area.offsetWidth : 1;
      const s = scale > 0 ? scale : 1;

      for (const spec of overlaySpecsRef.current) {
        const anchorEl = anchorsRef.current[spec.anchor];
        const overlayEl = overlayElsRef.current[spec.id];
        if (!anchorEl || !overlayEl) continue;

        const r = anchorEl.getBoundingClientRect();
        const localLeft = (r.left - ar0.left) / s;
        const localTop = (r.top - ar0.top) / s;
        const localW = r.width / s;
        const localH = r.height / s;

        if (spec.align === "frame") {
          const pad = spec.pad ?? 0;
          overlayEl.style.width = `${localW + pad * 2}px`;
          overlayEl.style.height = `${localH + pad * 2}px`;
          overlayEl.style.transform = `translate3d(${localLeft - pad}px, ${localTop - pad}px, 0)`;
          continue;
        }

        const bw = overlayEl.offsetWidth;
        const bh = overlayEl.offsetHeight;
        let x = localLeft;
        let y = localTop;

        switch (spec.align) {
          case "tl":
            x = localLeft - 8;
            y = localTop - bh / 2;
            break;
          case "tr":
            x = localLeft + localW - bw + 8;
            y = localTop - bh / 2;
            break;
          case "bl":
            x = localLeft - 8;
            y = localTop + localH - bh / 2;
            break;
          case "caption-inline-right":
            x = localLeft + localW - bw - 10;
            y = localTop + (localH - bh) / 2;
            break;
          case "above-left":
            x = localLeft - 2;
            y = localTop - bh + 2;
            break;
          case "tfoot-tag":
            x = localLeft + 56;
            y = localTop - bh + 6;
            break;
          case "caption-edge-right":
            x = localLeft + localW - bw - 6;
            y = localTop - bh / 2;
            break;
        }

        overlayEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
    };

    updatePositions();
    const t0 = performance.now();
    const tick = () => {
      updatePositions();
      if (performance.now() - t0 < 1000) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    const onResize = () => updatePositions();
    window.addEventListener("resize", onResize);

    const areaEl = tableAreaRef.current;
    const observer =
      areaEl && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => updatePositions())
        : null;
    if (areaEl && observer) observer.observe(areaEl);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
    };
  }, [beatIndex, step1Phase, tourState, compact, cycleId]);

  /* --------------------------- Shared cell renderers ------------------------ */

  const renderEventPill = (
    name: EventName,
    extraClass = "",
    extraStyle?: CSSProperties,
  ) => {
    const st = EVENT_STYLES[name];
    return (
      <motion.div
        layout
        transition={MERGE_SPRING}
        className={`rounded-xl px-2 py-2 text-center text-[11px] font-semibold whitespace-nowrap sm:text-xs ${extraClass}`}
        style={{
          backgroundColor: st.bg,
          color: st.fg,
          ...extraStyle,
        }}
      >
        {name}
      </motion.div>
    );
  };

  /* ------------------------------ Table element ----------------------------- */

  const headers = ["Time", "Mon", "Tue", "Wed"];

  const tableElement = (
    <div
      ref={tableAreaRef}
      data-testid="html-tables-stage"
      className="relative mx-auto w-full"
    >
      <table
        ref={(el) => {
          anchorsRef.current.table = el;
        }}
        data-testid="html-tables-table"
        className="w-full table-fixed border-separate"
        style={{ borderSpacing: "0px 6px" }}
      >
        <colgroup>
          <col style={{ width: "19%" }} />
          <col style={{ width: "27%" }} />
          <col style={{ width: "27%" }} />
          <col style={{ width: "27%" }} />
        </colgroup>

        {showCaption && (
          <caption
            data-testid="html-tables-caption"
            className="p-0 text-left"
            style={{ captionSide: "top" }}
          >
            <motion.div
              initial={{ opacity: 0, height: 0, y: -6 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
              className="overflow-hidden"
            >
              <div className="pb-2">
                <div
                  ref={(el) => {
                    anchorsRef.current.captionBar = el;
                  }}
                  className={`relative flex items-center gap-2 rounded-xl bg-[#EFF6FF] py-2 pl-6 pr-3 transition-colors duration-300 ${
                    beatIndex === 1
                      ? "border-2 border-[#3B82F6]"
                      : "border-2 border-[#3B82F6]/65"
                  }`}
                  style={{
                    boxShadow:
                      beatIndex === 1
                        ? "0 8px 20px -12px rgba(59, 130, 246, 0.55)"
                        : undefined,
                  }}
                >
                  <Calendar
                    size={15}
                    strokeWidth={2.4}
                    className="shrink-0 text-[#7C3AED]"
                  />
                  <span className="text-xs font-bold text-slate-800 sm:text-sm">
                    Team schedule
                  </span>
                </div>
              </div>
            </motion.div>
          </caption>
        )}

        <thead
          ref={(el) => {
            anchorsRef.current.thead = el;
          }}
          data-testid="html-tables-thead"
        >
          <motion.tr layout transition={MERGE_SPRING}>
            {headers.map((label, idx) => {
              const isWed = label === "Wed";
              const spot = isWed && isWedThSpotlight;
              return (
                <th key={label} scope="col" className="px-1 py-1.5">
                  <motion.div
                    initial={false}
                    animate={{
                      backgroundColor: spot ? "#CCFBF1" : "#F1F5F9",
                      color: spot ? "#0F766E" : idx === 0 ? "#64748B" : "#475569",
                      boxShadow: spot
                        ? "0 0 0 2px #14B8A6"
                        : "0 0 0 0px rgba(20, 184, 166, 0)",
                    }}
                    transition={{ duration: 0.3 }}
                    className="rounded-xl py-2 text-center text-[11px] font-bold sm:text-xs"
                  >
                    {label}
                  </motion.div>
                </th>
              );
            })}
          </motion.tr>
        </thead>

        <tbody
          ref={(el) => {
            anchorsRef.current.tbody = el;
          }}
          data-testid="html-tables-tbody"
        >
          {/* 9:00 row */}
          <motion.tr
            ref={(el) => {
              anchorsRef.current.row0 = el;
            }}
            layout
            transition={MERGE_SPRING}
            data-row="9:00"
          >
            <td className="px-1 py-1.5">
              <div className="py-2 text-center font-mono text-[11px] font-semibold text-slate-500 sm:text-xs">
                9:00
              </div>
            </td>

            <motion.td
              layout
              transition={MERGE_SPRING}
              colSpan={hasColspan ? 2 : 1}
              data-testid="html-tables-workshop-cell"
              animate={{
                boxShadow: hasColspan
                  ? "0 0 0 2px #F43F5E, 0 8px 20px -12px rgba(244, 63, 94, 0.45)"
                  : "0 0 0 0px rgba(244, 63, 94, 0)",
              }}
              className={`relative rounded-xl px-1 py-1.5 ${
                hasColspan ? "bg-[#FFF7F8]" : ""
              }`}
            >
              {hasColspan ? (
                <div className="flex items-center gap-1.5">
                  <motion.div
                    layout
                    transition={MERGE_SPRING}
                    className="min-w-0 flex-1 rounded-xl py-2 text-center text-[11px] font-semibold text-[#5B21B6] sm:text-xs"
                    style={{ backgroundColor: EVENT_STYLES.Workshop.bg }}
                  >
                    Workshop
                  </motion.div>
                  <motion.span
                    data-semantic-badge="colspan"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ ...MERGE_SPRING, delay: 0.06 }}
                    className={`${BADGE_BASE} shrink-0 bg-[#F43F5E] text-[8.5px] sm:text-[9.5px]`}
                  >
                    colspan=&quot;2&quot;
                  </motion.span>
                </div>
              ) : (
                renderEventPill("Workshop")
              )}
            </motion.td>

            {!hasColspan && (
              <motion.td
                layout
                transition={MERGE_SPRING}
                data-testid="html-tables-workshop-tue-cell"
                className="px-1 py-1.5"
              >
                {renderEventPill("Workshop")}
              </motion.td>
            )}

            <motion.td layout transition={MERGE_SPRING} className="px-1 py-1.5">
              <motion.div
                ref={(el) => {
                  anchorsRef.current.standup = el;
                }}
                initial={false}
                animate={{
                  boxShadow: showRowCellHighlight
                    ? "0 0 0 2px #4F46E5, 0 0 0 5px rgba(79, 70, 229, 0.18)"
                    : "0 0 0 0px rgba(79, 70, 229, 0)",
                }}
                transition={{ duration: 0.25 }}
                className="rounded-xl"
                data-testid="html-tables-standup-cell"
              >
                {renderEventPill("Standup")}
              </motion.div>
            </motion.td>
          </motion.tr>

          {/* 10:00 row */}
          <motion.tr layout transition={MERGE_SPRING} data-row="10:00">
            <td className="px-1 py-1.5">
              <div className="py-2 text-center font-mono text-[11px] font-semibold text-slate-500 sm:text-xs">
                10:00
              </div>
            </td>
            <motion.td layout transition={MERGE_SPRING} className="px-1 py-1.5">
              {renderEventPill("Review")}
            </motion.td>
            <motion.td layout transition={MERGE_SPRING} className="px-1 py-1.5">
              {renderEventPill("Design")}
            </motion.td>
            <motion.td
              layout
              transition={MERGE_SPRING}
              rowSpan={hasRowspan ? 2 : 1}
              data-testid="html-tables-hackathon-cell"
              animate={{
                boxShadow: hasRowspan
                  ? "0 0 0 2px #A855F7, 0 8px 20px -12px rgba(168, 85, 247, 0.5)"
                  : "0 0 0 0px rgba(168, 85, 247, 0)",
              }}
              className={`relative rounded-xl px-1 py-1.5 ${
                hasRowspan ? "bg-[#FBF7FF]" : ""
              }`}
            >
              <motion.div
                layout
                transition={MERGE_SPRING}
                className={`relative flex flex-col items-center ${
                  hasRowspan ? "min-h-[76px] justify-start pt-1 pb-6" : ""
                }`}
              >
                {renderEventPill("Hackathon", "w-full")}
                {hasRowspan && (
                  <div className="pointer-events-none absolute bottom-0.5 left-1/2 -translate-x-1/2">
                    <motion.span
                      data-semantic-badge="rowspan"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ ...MERGE_SPRING, delay: 0.06 }}
                      className={`${BADGE_BASE} bg-[#A855F7] text-[8.5px] sm:text-[9px]`}
                    >
                      rowspan=&quot;2&quot;
                    </motion.span>
                  </div>
                )}
              </motion.div>
            </motion.td>
          </motion.tr>

          {/* 11:00 row */}
          <motion.tr layout transition={MERGE_SPRING} data-row="11:00">
            <td className="px-1 py-1.5">
              <div className="py-2 text-center font-mono text-[11px] font-semibold text-slate-500 sm:text-xs">
                11:00
              </div>
            </td>
            <motion.td layout transition={MERGE_SPRING} className="px-1 py-1.5">
              {renderEventPill("1:1s")}
            </motion.td>
            <motion.td layout transition={MERGE_SPRING} className="px-1 py-1.5">
              <div className="flex items-center justify-center py-2">
                <div className="h-[18px] w-8 rounded-md border border-dashed border-slate-200 bg-slate-50/60" />
              </div>
            </motion.td>
            {!hasRowspan && (
              <motion.td
                layout
                transition={MERGE_SPRING}
                data-testid="html-tables-hackathon-bottom-cell"
                className="px-1 py-1.5"
              >
                {renderEventPill("Hackathon")}
              </motion.td>
            )}
          </motion.tr>
        </tbody>

        {showTfoot && (
          <tfoot
            ref={(el) => {
              anchorsRef.current.tfoot = el;
            }}
            data-testid="html-tables-tfoot"
          >
            <tr
              data-row="footer"
              className="[&>td:first-child]:rounded-l-xl [&>td:last-child]:rounded-r-xl"
            >
              {FOOTER_VALUES.map((val, idx) => (
                <td
                  key={val}
                  className="bg-[#ECFDF5] px-1 text-center"
                  data-testid={`html-tables-tfoot-cell-${idx}`}
                >
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: -6 }}
                    animate={{ opacity: 1, height: "auto", y: 0 }}
                    transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                    className="overflow-hidden"
                  >
                    <div className="px-1 py-2">
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{
                          delay: 0.35 + idx * 0.05,
                          duration: 0.22,
                          ease: "easeOut",
                        }}
                        className={`block text-[11px] font-bold sm:text-xs ${
                          idx === 0 ? "text-[#047857]" : "text-[#065F46]"
                        }`}
                      >
                        {val}
                      </motion.span>
                    </div>
                  </motion.div>
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>

      {/* Annotation overlay layer: real DOM frames & badges positioned via rAF */}
      <div
        aria-hidden="true"
        data-testid="html-tables-annotations"
        className="pointer-events-none absolute inset-0 z-20"
      >
        {overlaySpecs.map((spec) => {
          const elRef = (el: HTMLDivElement | null) => {
            overlayElsRef.current[spec.id] = el;
          };

          if (spec.align === "frame") {
            const frameBorder =
              spec.id === "frame-table"
                ? "border-2 border-[#6366F1] rounded-2xl"
                : spec.id === "frame-thead"
                  ? "border-2 border-[#10B981] rounded-xl"
                  : spec.id === "frame-tbody"
                    ? "border-2 border-[#64748B] rounded-xl"
                    : spec.id === "frame-tfoot"
                      ? "border-2 border-[#10B981] rounded-xl"
                      : "border-2 border-[#4F46E5] rounded-xl";
            return (
              <div
                key={spec.id}
                ref={elRef}
                className="pointer-events-none absolute top-0 left-0"
                style={{ width: 0, height: 0 }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={POP_TRANSITION}
                  data-overlay-frame={spec.id}
                  className={`h-full w-full ${frameBorder}`}
                />
              </div>
            );
          }

          const badgeBg =
            spec.badgeKey === "<table>"
              ? "bg-[#6366F1]"
              : spec.badgeKey === "<caption>"
                ? "bg-[#3B82F6]"
                : spec.badgeKey === "<thead>"
                  ? "bg-[#10B981]"
                  : spec.badgeKey === "<tbody>"
                    ? "bg-[#64748B]"
                    : spec.badgeKey === "<tfoot>"
                      ? "bg-[#10B981]"
                      : spec.badgeKey === "<td>"
                        ? "bg-[#4F46E5]"
                        : "bg-[#3B82F6]";

          const semanticKey =
            spec.badgeKey === "<table>"
              ? "table"
              : spec.badgeKey === "<caption>"
                ? "caption"
                : spec.badgeKey === "<thead>"
                  ? "thead"
                  : spec.badgeKey === "<tr>"
                    ? "tr"
                    : spec.badgeKey === "<tbody>"
                      ? "tbody"
                      : spec.badgeKey === "<td>"
                        ? "td"
                        : "tfoot";

          return (
            <div
              key={spec.id}
              ref={elRef}
              className="pointer-events-none absolute top-0 left-0 w-max"
            >
              <motion.span
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={POP_TRANSITION}
                data-semantic-badge={semanticKey}
                data-badge-id={spec.id}
                className={`${BADGE_BASE} ${badgeBg}`}
              >
                {spec.badgeKey}
              </motion.span>
            </div>
          );
        })}
      </div>
    </div>
  );

  /* --------------------- Header status row & subtitle pill ------------------ */

  const statusAndSubtitle = (
    <div className={compact ? "mb-2.5" : "mb-4"}>
      {/* Top status row */}
      <div className={`flex items-center justify-between gap-2 ${compact ? "mb-2" : "mb-3"}`}>
        <div
          data-testid="html-tables-code-chip"
          className={`flex min-w-0 items-center overflow-hidden rounded-xl border border-purple-200/70 bg-[#EDE9FE] font-mono whitespace-nowrap ${
            compact
              ? "px-2.5 py-1 text-[11.5px]"
              : "px-2.5 py-1.5 text-[11px] min-[380px]:text-xs sm:px-3.5 sm:text-sm"
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={beat.chip}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="block truncate"
            >
              {renderTagMarkup(beat.chip, "chip")}
            </motion.span>
          </AnimatePresence>
        </div>

        <motion.div
          data-testid="html-tables-counter"
          initial={false}
          animate={{ backgroundColor: counterGreen ? "#16A34A" : "#6D5EF3" }}
          transition={{ duration: 0.3 }}
          className={`shrink-0 rounded-full font-mono font-bold whitespace-nowrap text-white shadow-[0_4px_12px_rgba(109,94,243,0.24)] ${
            compact
              ? "px-2.5 py-1 text-[11px]"
              : "px-3 py-1.5 text-[11px] sm:px-3.5 sm:text-sm"
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={beat.counter}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="block"
            >
              {beat.counter}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Centered subtitle pill */}
      <div className="flex items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          {isSummary ? (
            <motion.div
              key="summary-pill"
              data-testid="html-tables-subtitle"
              data-pill-kind="summary"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className={`inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] font-semibold whitespace-nowrap text-[#047857] shadow-[0_4px_14px_rgba(4,120,87,0.12)] ${
                compact
                  ? "px-3 py-1 text-[11px]"
                  : "px-3.5 py-1.5 text-xs sm:px-4 sm:text-sm"
              }`}
            >
              <Check size={13} strokeWidth={2.8} />
              <span>{beat.description}</span>
            </motion.div>
          ) : (
            <motion.div
              key={`sub-${beat.key}`}
              data-testid="html-tables-subtitle"
              data-pill-kind="code"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className={`inline-flex max-w-full items-center overflow-hidden rounded-full border border-purple-100/80 bg-white font-mono whitespace-nowrap text-slate-700 shadow-[0_4px_14px_rgba(109,94,243,0.09)] ${
                compact
                  ? "px-3 py-1 text-[11px]"
                  : "px-3 py-1.5 text-[11px] min-[380px]:text-xs sm:px-4 sm:text-sm"
              }`}
            >
              <span className="truncate">
                <span
                  className={
                    beat.code.startsWith("<") ? undefined : "font-semibold text-[#6D5EF3]"
                  }
                >
                  {renderTagMarkup(beat.code, "subcode")}
                </span>
                <span className="font-sans font-medium text-slate-600">
                  {" = " + beat.description}
                </span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  /* ------------------------- Browser preview card --------------------------- */

  const browserCard = (
    <div
      data-testid="html-tables-browser-card"
      className="w-full overflow-hidden rounded-3xl border border-purple-100/80 bg-white text-slate-900"
      style={{
        boxShadow:
          "0 24px 64px -20px rgba(109, 94, 243, 0.22), 0 8px 24px -12px rgba(109, 94, 243, 0.12), 0 1px 2px rgba(109, 94, 243, 0.05)",
        colorScheme: "light",
      }}
    >
      <div
        className={`relative flex items-center border-b border-slate-100 ${
          compact ? "px-4 py-2" : "px-4 py-3 sm:px-5 sm:py-3.5"
        }`}
      >
        <div
          className="flex items-center gap-1.5"
          data-testid="html-tables-traffic-lights"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        </div>
        <div className="mx-auto flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1 font-mono text-[11px] font-medium text-slate-500 sm:px-5 sm:text-xs">
          <Globe size={12} strokeWidth={2} className="text-slate-400" />
          <span data-testid="html-tables-url">team.app/schedule</span>
        </div>
        <div className="hidden w-12 sm:block" aria-hidden="true" />
      </div>

      <div
        className={
          compact ? "px-5 py-5" : "px-4 py-6 min-[380px]:px-5 sm:px-7 sm:py-7"
        }
      >
        {tableElement}
      </div>
    </div>
  );

  /* -------------------- Step strip + Replay / Play controls ----------------- */

  const stepStrip = (
    <div
      data-testid="html-tables-step-strip"
      className={`grid grid-cols-4 gap-1.5 ${compact ? "mt-2.5" : "mt-4 gap-2"}`}
    >
      {BEATS.map((b, i) => {
        const isActive = i === beatIndex;
        return (
          <button
            key={b.key}
            type="button"
            data-step-index={i}
            data-step={i < 7 ? String(i + 1) : "summary"}
            data-beat-key={b.key}
            aria-pressed={isActive}
            aria-label={
              i < 7 ? `Step ${i + 1}: ${b.label}` : "Summary: readable by everyone"
            }
            onClick={() => handleBeatSelect(i)}
            className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg border font-mono font-semibold whitespace-nowrap transition-all duration-200 select-none ${
              compact
                ? "px-1.5 py-1 text-[10.5px]"
                : "px-1.5 py-1.5 text-[10.5px] min-[400px]:text-[11.5px] sm:py-2 sm:text-xs"
            } ${
              isActive
                ? b.key === "tfoot" || b.key === "summary"
                  ? "border-[#16A34A] bg-[#16A34A] text-white shadow-[0_4px_12px_rgba(22,163,74,0.24)]"
                  : "border-[#6D5EF3] bg-[#6D5EF3] text-white shadow-[0_4px_12px_rgba(109,94,243,0.24)]"
                : "border-purple-100 bg-white text-slate-600 hover:border-[#6D5EF3]/45 hover:text-[#6D5EF3]"
            }`}
          >
            <span
              className={`inline-flex h-4 min-w-4 items-center justify-center rounded px-0.5 text-[9px] ${
                isActive
                  ? "bg-white/20 text-white"
                  : "bg-[#F1EEFE] text-[#6D5EF3]"
              }`}
            >
              {i < 7 ? i + 1 : "★"}
            </span>
            <span className="truncate">{b.label}</span>
          </button>
        );
      })}
    </div>
  );

  /* ---------------- Compact scaled preview (gallery card frame) ------------- */

  const compactStageRef = useRef<HTMLDivElement>(null);
  const compactInnerRef = useRef<HTMLDivElement>(null);
  const [compactMetrics, setCompactMetrics] = useState({
    cw: 480,
    ch: 360,
    natH: 560,
  });

  useIsomorphicLayoutEffect(() => {
    if (!compact) return;
    const outer = compactStageRef.current;
    const inner = compactInnerRef.current;
    if (!outer || !inner) return;
    const read = () => {
      const rect = outer.getBoundingClientRect();
      setCompactMetrics({
        cw: rect.width || 480,
        ch: rect.height || 360,
        natH: inner.offsetHeight || 560,
      });
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(outer);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [compact]);

  if (compact) {
    const baseWidth = 640;
    const naturalHeight = compactMetrics.natH || 560;
    const scale = Math.max(
      0.2,
      Math.min(
        1,
        (compactMetrics.cw - 12) / baseWidth,
        (compactMetrics.ch - 12) / naturalHeight,
      ),
    );
    return (
      <div
        ref={compactStageRef}
        data-testid="html-tables-compact-root"
        data-beat={beatIndex}
        data-beat-key={beat.key}
        data-active-step={beatIndex < 7 ? String(beatIndex + 1) : "summary"}
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
      >
        <div
          className="relative flex-shrink-0"
          style={{ width: baseWidth * scale, height: naturalHeight * scale }}
        >
          <div
            ref={compactInnerRef}
            className="absolute top-0 left-0"
            style={{
              width: baseWidth,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          >
            {statusAndSubtitle}
            {browserCard}
            {stepStrip}
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------- Standalone full layout ------------------------- */

  return (
    <div
      data-testid="html-tables-demo-root"
      data-beat={beatIndex}
      data-beat-key={beat.key}
      data-active-step={beatIndex < 7 ? String(beatIndex + 1) : "summary"}
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-3 py-14 sm:px-6 sm:py-10"
      style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
    >
      {/* Centered header */}
      <div className="relative z-10 mb-4 text-center sm:mb-5">
        <p className="text-[10px] font-bold tracking-[0.28em] text-slate-500 sm:text-[11px]">
          HTML · TABLES
        </p>
        <h1 className="mt-1.5 text-[30px] font-extrabold tracking-tight text-[#6D5EF3] sm:text-4xl">
          HTML Tables
        </h1>
      </div>

      <div className="relative z-10 w-full max-w-[560px]">
        {statusAndSubtitle}
        {browserCard}
        {stepStrip}

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={startFreshTour}
            aria-label="Replay HTML tables tour"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-purple-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-[0_2px_8px_rgba(109,94,243,0.08)] transition-colors hover:border-[#6D5EF3] hover:text-[#6D5EF3] sm:px-4"
          >
            <RotateCcw size={13} />
            Replay
          </button>
          <button
            type="button"
            data-testid="html-tables-play-pause"
            onClick={togglePlayPause}
            title="Play / Pause auto-tour"
            aria-label={
              tourState === "auto" ? "Pause auto-play" : "Start auto-play"
            }
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors sm:px-4 ${
              tourState === "auto"
                ? "border-[#6D5EF3] bg-[#6D5EF3] text-white shadow-[0_4px_12px_rgba(109,94,243,0.28)]"
                : "border-purple-200 bg-white text-slate-700 shadow-[0_2px_8px_rgba(109,94,243,0.08)] hover:border-[#6D5EF3] hover:text-[#6D5EF3]"
            }`}
          >
            {tourState === "auto" ? (
              <Pause size={12} />
            ) : (
              <Play size={12} className="fill-current" />
            )}
            {tourState === "auto" ? "Pause" : "Play"}
          </button>
        </div>
      </div>
    </div>
  );
}
