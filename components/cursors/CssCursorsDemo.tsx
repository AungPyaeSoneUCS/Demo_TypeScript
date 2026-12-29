"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, RotateCcw } from "lucide-react";

export type CssCursorsDemoProps = {
  onStatusChange?: (status: string) => void;
  compact?: boolean;
  autoPlay?: boolean;
};

type CursorKind =
  | "pointer"
  | "text"
  | "help"
  | "wait"
  | "not-allowed"
  | "grab"
  | "grabbing"
  | "move"
  | "zoom-in"
  | "col-resize"
  | "crosshair"
  | "custom";

type RowSpec = {
  label: string;
  kind: CursorKind;
  keyword: string; // displayed pill / code chip keyword
  targetLabel: string;
  cssCursor: string; // genuine CSS cursor property value
  muted?: boolean;
};

/* Stylized diagonal RPG sword (silver blade, gold guard & pommel) pointing up-left */
const SWORD_INNER_SVG = `<g transform="rotate(-45 12 12)">
  <path d="M12 1.8l2.8 4.6v8.6H9.2V6.4L12 1.8z" fill="#E2E8F0" stroke="#334155" stroke-width="1.1" stroke-linejoin="round"/>
  <path d="M12 1.8l2.8 4.6v8.6H12V1.8z" fill="#CBD5E1"/>
  <path d="M12 3.2v11.2" stroke="#F8FAFC" stroke-width="0.9"/>
  <rect x="5.2" y="14.6" width="13.6" height="3" rx="1.5" fill="#F59E0B" stroke="#92400E" stroke-width="1.1"/>
  <rect x="10.4" y="17.6" width="3.2" height="3.8" rx="0.6" fill="#92400E" stroke="#451A03" stroke-width="0.9"/>
  <path d="M10.4 19h3.2M10.4 20.5h3.2" stroke="#FBBF24" stroke-width="0.6"/>
  <circle cx="12" cy="22" r="2" fill="#FBBF24" stroke="#92400E" stroke-width="1.1"/>
</g>`;

const SWORD_STANDALONE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24">${SWORD_INNER_SVG}</svg>`;

const CUSTOM_SVG_CURSOR = `url("data:image/svg+xml,${encodeURIComponent(
  SWORD_STANDALONE_SVG,
)}") 4 4, auto`;

const ROWS: RowSpec[] = [
  { label: "Link", kind: "pointer", keyword: "pointer", targetLabel: "Buy now", cssCursor: "pointer" },
  { label: "Text", kind: "text", keyword: "text", targetLabel: "Select text", cssCursor: "text" },
  { label: "Help", kind: "help", keyword: "help", targetLabel: "Shipping", cssCursor: "help" },
  { label: "Loading", kind: "wait", keyword: "wait", targetLabel: "Saving...", cssCursor: "wait" },
  { label: "Disabled", kind: "not-allowed", keyword: "not-allowed", targetLabel: "Submit", cssCursor: "not-allowed", muted: true },
  { label: "Drag", kind: "grab", keyword: "grab", targetLabel: "Task card", cssCursor: "grab" },
  { label: "Dragging", kind: "grabbing", keyword: "grabbing", targetLabel: "Task card", cssCursor: "grabbing" },
  { label: "Move", kind: "move", keyword: "move", targetLabel: "Note", cssCursor: "move" },
  { label: "Zoom", kind: "zoom-in", keyword: "zoom-in", targetLabel: "Photo", cssCursor: "zoom-in" },
  { label: "Resize", kind: "col-resize", keyword: "col-resize", targetLabel: "Sidebar", cssCursor: "col-resize" },
  { label: "Precise", kind: "crosshair", keyword: "crosshair", targetLabel: "Canvas", cssCursor: "crosshair" },
  { label: "Custom", kind: "custom", keyword: "url(..), auto", targetLabel: "Play game", cssCursor: CUSTOM_SVG_CURSOR },
];

/* Choreography (~19.7s loop, ~1.36s per row for steps 1–11, ~2.5s emerald 12/12 hold, reset wipe) */
const STEP_MS = 1360;
const STEP_STARTS = ROWS.map((_, i) => i * STEP_MS); // row 12 focuses at 14.96s
const ARRIVE_MS = 480; // row 12 reveals at 15.44s -> counter 12 / 12 emerald
const RESET_AT_MS = 18000; // 12/12 held ~2.56s, then reset wipe to 0 / 12 violet
const LOOP_MS = 19700; // wrap back to row 1 focused at 19.7s

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const HEX_PATTERN_BG = {
  backgroundColor: "#F5F4FD",
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='49' viewBox='0 0 28 49'%3E%3Cpath fill='%23705CF6' fill-opacity='0.06' d='M13.99 9.25l13 7.5v15l-13 7.5L1 31.75v-15l12.99-7.5zM3 17.9v12.7l10.99 6.34 11-6.35V17.9l-11-6.34L3 17.9zM0 15l12.98-7.5V0h-2v6.35L0 12.69V15zm0 18.5L12.98 41v8h-2v-6.85L0 35.81v-2.31zM15 0v7.5L27.99 15H28v-2.31h-.01L17 6.35V0h-2zm0 49v-8l12.99-7.5H28v2.31h-.01L17 42.15V49h-2z'/%3E%3C/svg%3E\")",
};

function ArrowPointerSvg() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible" aria-hidden="true">
      <path
        d="M4 2.5L20 11.5L12.6 13L16.4 20.2L13.2 21.8L9.4 14.6L4 19.8V2.5Z"
        fill="#0F172A"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CursorGlyph({ kind }: { kind: CursorKind }) {
  if (kind === "pointer") {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible" aria-hidden="true">
        <path
          d="M9.2 10.4V4.1c0-.9.7-1.6 1.6-1.6s1.6.7 1.6 1.6v5.2h.5V7.7c0-.8.6-1.4 1.4-1.4s1.4.6 1.4 1.4v2.2h.4V8.4c0-.8.6-1.4 1.4-1.4s1.4.6 1.4 1.4v7.2c0 3.6-2.3 5.8-5.8 5.8h-1.6c-2 0-3.4-.8-4.5-2.4l-2.4-3.7c-.5-.8-.3-1.8.5-2.3.7-.5 1.7-.3 2.2.4l1.3 1.6V10.4z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M12.8 10.6v3M15.8 11.2v2.4" stroke="#0F172A" strokeOpacity="0.35" strokeWidth="1.1" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === "text") {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible" aria-hidden="true">
        <path d="M7.5 3.5h9M12 3.5v17M7.5 20.5h9" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        <path d="M7.5 3.5h9M12 3.5v17M7.5 20.5h9" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === "help") {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible" aria-hidden="true">
        <path
          d="M3.5 2L17.5 10.5L11.2 11.8L14.4 18.2L11.5 19.7L8.3 13.3L3.5 18V2Z"
          fill="#0F172A"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <circle cx="17.5" cy="17.5" r="5.4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
        <path
          d="M15.8 15.9c.2-1 1-1.6 1.9-1.6 1.1 0 1.9.7 1.9 1.7 0 1.2-1.8 1.5-1.8 2.8"
          fill="none"
          stroke="#0F172A"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="17.8" cy="20.7" r="0.85" fill="#0F172A" />
      </svg>
    );
  }

  if (kind === "wait") {
    return (
      <motion.div
        className="h-full w-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 0.9, ease: "linear", repeat: Infinity }}
      >
        <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
          <path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" fill="none" stroke="#3B82F6" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </motion.div>
    );
  }

  if (kind === "not-allowed") {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2.6" />
        <path d="M6 6l12 12" stroke="#DC2626" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === "grab") {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible" aria-hidden="true">
        <path
          d="M8.5 12.5V6.2a1.35 1.35 0 0 1 2.7 0v4.3V4.8a1.35 1.35 0 0 1 2.7 0v5.7V6a1.35 1.35 0 0 1 2.7 0v5.1V8.2a1.3 1.3 0 0 1 2.6 0v7.2c0 3.5-2.3 5.8-5.7 5.8h-2c-2 0-3.4-.8-4.5-2.4l-2.8-4.1a1.4 1.4 0 0 1 .3-1.9c.6-.5 1.5-.4 2 .3l1.2 1.6v-1.2z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === "grabbing") {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible" aria-hidden="true">
        <path
          d="M6.8 10V7.4c0-.8.6-1.4 1.4-1.4h.5c.2-.8.8-1.3 1.6-1.3h.9c.5 0 1 .2 1.3.5.3-.3.8-.5 1.3-.5h.9c.8 0 1.4.5 1.6 1.3h.3c.8 0 1.4.6 1.4 1.4V11c.7.3 1.2 1 1.2 1.8v2.6c0 2.8-2.1 4.8-4.9 4.8h-4c-2.5 0-4.3-1.5-4.8-3.8l-.9-4.1c-.2-.9.3-1.8 1.2-2l.5-.1z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M9.2 9.4h2.2M12.6 9.4h2.2M15.8 9.6h1.2" stroke="#0F172A" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M7.2 12.4l2.6-.6c1-.2 1.9.4 2 1.4.1.9-.6 1.6-1.5 1.7" fill="none" stroke="#0F172A" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === "move") {
    const d = "M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3";
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible" aria-hidden="true">
        <path d={d} stroke="#FFFFFF" strokeWidth="3.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke="#0F172A" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (kind === "zoom-in") {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible" aria-hidden="true">
        <path d="M15.5 15.5L20.5 20.5" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
        <circle cx="10.2" cy="10.2" r="6.5" fill="#EFF6FF" stroke="#0F172A" strokeWidth="2" />
        <path d="M15.5 15.5L20.5 20.5" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M10.2 7.7v5M7.7 10.2h5" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === "col-resize") {
    const d = "M12 3.5v17M9.5 7.5L5 12l4.5 4.5M5 12h5.5M14.5 7.5L19 12l-4.5 4.5M19 12h-5.5";
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible" aria-hidden="true">
        <path d={d} stroke="#FFFFFF" strokeWidth="3.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke="#0F172A" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (kind === "crosshair") {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible" aria-hidden="true">
        <path d="M12 2v20M2 12h20" stroke="#FFFFFF" strokeWidth="3" />
        <circle cx="12" cy="12" r="3.6" fill="none" stroke="#0F172A" strokeWidth="1.2" />
        <path d="M12 2v20M2 12h20" stroke="#0F172A" strokeWidth="1.3" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible" aria-hidden="true">
      <g transform="rotate(-45 12 12)">
        <path d="M12 1.8l2.8 4.6v8.6H9.2V6.4L12 1.8z" fill="#E2E8F0" stroke="#334155" strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M12 1.8l2.8 4.6v8.6H12V1.8z" fill="#CBD5E1" />
        <path d="M12 3.2v11.2" stroke="#F8FAFC" strokeWidth="0.9" />
        <rect x="5.2" y="14.6" width="13.6" height="3" rx="1.5" fill="#F59E0B" stroke="#92400E" strokeWidth="1.1" />
        <rect x="10.4" y="17.6" width="3.2" height="3.8" rx="0.6" fill="#92400E" stroke="#451A03" strokeWidth="0.9" />
        <path d="M10.4 19h3.2M10.4 20.5h3.2" stroke="#FBBF24" strokeWidth="0.6" />
        <circle cx="12" cy="22" r="2" fill="#FBBF24" stroke="#92400E" strokeWidth="1.1" />
      </g>
    </svg>
  );
}

type RowVisualState = "idle" | "focusing" | "done";

function measureSlotCenter(slotEl: HTMLElement, cardEl: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = slotEl;
  while (node && node !== cardEl) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  if (node !== cardEl) return null;
  return {
    x: x + slotEl.offsetWidth / 2,
    y: y + slotEl.offsetHeight / 2,
  };
}

export default function CssCursorsDemo({
  onStatusChange,
  compact = false,
  autoPlay = true,
}: CssCursorsDemoProps) {
  const [rowStates, setRowStates] = useState<RowVisualState[]>(() =>
    ROWS.map((_, i) => (autoPlay && i === 0 ? "focusing" : "idle")),
  );
  const [activeKeywordIndex, setActiveKeywordIndex] = useState<number | null>(
    autoPlay ? 0 : null,
  );
  const [arrivedRowIndex, setArrivedRowIndex] = useState<number | null>(null);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number }>({ x: 120, y: 70 });
  const [hasMeasuredPointer, setHasMeasuredPointer] = useState(false);
  const [tourState, setTourState] = useState<"auto" | "paused" | "manual">(
    autoPlay ? "auto" : "paused",
  );
  const [runId, setRunId] = useState(0);

  const cardRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const hasPointerMovedRef = useRef(false);

  useEffect(() => {
    const markMoved = () => {
      hasPointerMovedRef.current = true;
    };
    window.addEventListener("pointermove", markMoved, { passive: true });
    window.addEventListener("mousemove", markMoved, { passive: true });
    return () => {
      window.removeEventListener("pointermove", markMoved);
      window.removeEventListener("mousemove", markMoved);
    };
  }, []);

  const statusCallbackRef = useRef(onStatusChange);
  statusCallbackRef.current = onStatusChange;

  useEffect(() => {
    statusCallbackRef.current?.(
      tourState === "auto" ? "AUTO TOUR" : tourState === "paused" ? "PAUSED" : "MANUAL",
    );
  }, [tourState, onStatusChange]);

  const movePointerToRow = useCallback((index: number) => {
    const card = cardRef.current;
    const slot = slotRefs.current[index];
    if (!card || !slot) return;
    const pos = measureSlotCenter(slot, card);
    if (pos) {
      setPointerPos(pos);
      setHasMeasuredPointer(true);
    }
  }, []);

  /* Choreographed auto-tour: one clean relative-timeline effect per cycle */
  useEffect(() => {
    if (tourState !== "auto") return;

    const timers: ReturnType<typeof setTimeout>[] = [];

    const focusRow = (i: number) => {
      setRowStates((prev) => prev.map((s, idx) => (idx === i ? "focusing" : s)));
      setActiveKeywordIndex(i);
      setArrivedRowIndex(null);
      movePointerToRow(i);
    };

    const completeRow = (i: number) => {
      setRowStates((prev) => prev.map((s, idx) => (idx === i ? "done" : s)));
      setArrivedRowIndex(i);
    };

    // t = 0: row 1 focused, counter 0 / 12
    setRowStates(ROWS.map((_, i) => (i === 0 ? "focusing" : "idle")));
    setActiveKeywordIndex(0);
    setArrivedRowIndex(null);
    movePointerToRow(0);

    for (let i = 1; i < ROWS.length; i++) {
      timers.push(setTimeout(() => focusRow(i), STEP_STARTS[i]));
    }
    for (let i = 0; i < ROWS.length; i++) {
      timers.push(setTimeout(() => completeRow(i), STEP_STARTS[i] + ARRIVE_MS));
    }

    // Reset wipe: clear revealed chips back to dashed ..., counter back to violet 0 / 12
    timers.push(
      setTimeout(() => {
        setRowStates(ROWS.map(() => "idle"));
        setActiveKeywordIndex(null);
        setArrivedRowIndex(null);
        movePointerToRow(0);
      }, RESET_AT_MS),
    );

    // Loop wrap back to row 1 focused
    timers.push(setTimeout(() => setRunId((r) => r + 1), LOOP_MS));

    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [tourState, runId, movePointerToRow]);

  // Keep pointer aligned to target slot on container resize while touring
  useIsomorphicLayoutEffect(() => {
    if (tourState !== "auto") return;
    const card = cardRef.current;
    if (!card || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const focusedIdx = rowStates.findIndex((s) => s === "focusing");
      if (focusedIdx !== -1) movePointerToRow(focusedIdx);
    });
    observer.observe(card);
    return () => observer.disconnect();
  }, [tourState, rowStates, movePointerToRow]);

  const handleManualExplore = (index: number) => {
    setTourState("manual");
    setActiveKeywordIndex(index);
    setArrivedRowIndex(null);
    setRowStates((prev) => prev.map((s, idx) => (idx === index ? "done" : s)));
  };

  const handleRowHover = (index: number) => {
    if (!hasPointerMovedRef.current) return;
    handleManualExplore(index);
  };

  const startFreshTour = () => {
    setRowStates(ROWS.map((_, i) => (i === 0 ? "focusing" : "idle")));
    setActiveKeywordIndex(0);
    setArrivedRowIndex(null);
    setTourState("auto");
    setRunId((r) => r + 1);
  };

  const toggleAutoPlay = () => {
    if (tourState === "auto") {
      setTourState("paused");
    } else {
      startFreshTour();
    }
  };

  const revealedCount = rowStates.filter((s) => s === "done").length;
  const isComplete = revealedCount === ROWS.length;
  const codeKeyword = activeKeywordIndex !== null ? ROWS[activeKeywordIndex].keyword : "_";

  const showFloatingPointer = tourState !== "manual" && hasMeasuredPointer;
  const floatingKind: CursorKind | null =
    arrivedRowIndex !== null ? ROWS[arrivedRowIndex].kind : null;

  /* ---------------------------------- Card --------------------------------- */

  const cardBody = (
    <div
      ref={cardRef}
      data-testid="cursors-card"
      className="relative w-full rounded-3xl border border-purple-100/80 bg-white text-slate-900"
      style={{
        boxShadow:
          "0 24px 64px -20px rgba(112, 92, 246, 0.22), 0 8px 24px -12px rgba(112, 92, 246, 0.12), 0 1px 2px rgba(112, 92, 246, 0.05)",
        colorScheme: "light",
      }}
    >
      {/* 1. Top status bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5 sm:px-5 sm:py-3.5">
        <div className="flex min-w-0 items-center rounded-xl border border-purple-100 bg-[#F3F1FE] px-2.5 py-1.5 font-mono text-[11px] sm:px-3 sm:text-[13px]">
          <span className="whitespace-nowrap">
            <span className="font-semibold text-purple-600">cursor</span>
            <span className="text-slate-400">: </span>
            <motion.span
              key={codeKeyword}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="inline-block font-semibold text-[#6D5EF3]"
            >
              {codeKeyword}
            </motion.span>
            <span className="text-slate-400">;</span>
          </span>
        </div>

        <motion.div
          data-testid="cursors-counter"
          initial={false}
          animate={{ backgroundColor: isComplete ? "#16A34A" : "#6D5EF3" }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="min-w-[126px] shrink-0 rounded-full px-3 py-1.5 text-center font-mono text-[11px] font-bold text-white sm:min-w-[134px] sm:text-xs"
          style={{
            backgroundColor: isComplete ? "#16A34A" : "#6D5EF3",
            boxShadow: isComplete
              ? "0 4px 12px rgba(22, 163, 74, 0.3)"
              : "0 4px 12px rgba(109, 94, 243, 0.3)",
          }}
        >
          <span className="inline-block">
            <motion.span
              key={revealedCount}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="inline-block"
            >
              {revealedCount}
            </motion.span>
          </span>
          {" / 12 cursors"}
        </motion.div>
      </div>

      {/* 2. 12 stacked cursor rows */}
      <div className="space-y-1.5 px-3 py-3 sm:space-y-2 sm:px-5 sm:py-4">
        {ROWS.map((row, i) => {
          const state = rowStates[i];
          const isFocusing = state === "focusing";
          const isDone = state === "done";

          return (
            <div
              key={row.keyword}
              data-row-index={i}
              data-state={state}
              onMouseEnter={() => handleRowHover(i)}
              onClick={() => handleManualExplore(i)}
              className="grid grid-cols-[54px_102px_minmax(0,1fr)] items-center gap-1.5 sm:grid-cols-[92px_148px_minmax(0,1fr)] sm:gap-3"
            >
              <span
                className={`truncate text-xs font-bold sm:text-[13px] ${
                  isFocusing ? "text-[#6D5EF3]" : "text-slate-800"
                }`}
              >
                {row.label}
              </span>

              {/* Value pill */}
              <motion.div
                animate={{
                  backgroundColor: isDone ? "#F1EEFE" : "#FFFFFF",
                  borderColor: isFocusing
                    ? "#6D5EF3"
                    : isDone
                      ? "#E4DFFF"
                      : "#CBD5E1",
                  boxShadow: isFocusing
                    ? "0 0 0 4px rgba(109, 94, 243, 0.16)"
                    : "0 0 0 0px rgba(109, 94, 243, 0)",
                }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className={`flex h-[30px] items-center justify-center rounded-full border font-mono ${
                  isFocusing
                    ? "border-solid"
                    : isDone
                      ? "border-solid"
                      : "border-dashed bg-slate-50/60"
                }`}
                style={{ borderStyle: isFocusing || isDone ? "solid" : "dashed" }}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {isDone ? (
                    <motion.span
                      key={`kw-${row.keyword}`}
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: [0.92, 1.04, 1] }}
                      exit={{ opacity: 0, scale: 0.94 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className={`font-bold text-[#6D5EF3] ${
                        row.keyword.length > 11
                          ? "text-[9.5px] tracking-tight sm:text-[11px]"
                          : "text-[10.5px] sm:text-xs"
                      }`}
                    >
                      {row.keyword}
                    </motion.span>
                  ) : (
                    <motion.span
                      key="dots"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.12 }}
                      className={`leading-none ${
                        isFocusing ? "text-sm font-bold text-[#6D5EF3]" : "text-sm font-bold text-slate-400"
                      }`}
                    >
                      ...
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Interactive target with genuine CSS cursor */}
              <button
                type="button"
                aria-disabled={row.muted ? "true" : undefined}
                aria-label={`${row.label}: ${row.targetLabel} (cursor ${row.keyword})`}
                data-cursor={row.keyword}
                style={{ cursor: row.cssCursor }}
                className={`flex h-[38px] w-full min-w-0 items-center justify-between rounded-xl border px-2.5 text-left text-xs font-medium transition-colors sm:h-[40px] sm:px-3.5 sm:text-[13px] ${
                  row.muted
                    ? "border-slate-200 bg-slate-100 text-slate-400"
                    : isFocusing
                      ? "border-purple-200 bg-[#FCFBFF] text-slate-700"
                      : "border-slate-200 bg-white text-slate-700"
                }`}
              >
                <span className="truncate">{row.targetLabel}</span>
                <span
                  ref={(el) => {
                    slotRefs.current[i] = el;
                  }}
                  data-testid={`cursor-slot-${i}`}
                  className="ml-2 flex h-7 w-7 shrink-0 items-center justify-center"
                >
                  <AnimatePresence>
                    {isDone ? (
                      <motion.span
                        key={`icon-${row.kind}`}
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{
                          opacity: 0,
                          scale: 0.6,
                          transition: { duration: 0.16, ease: "easeOut" },
                        }}
                        transition={{ type: "spring", stiffness: 380, damping: 24 }}
                        className="block h-6 w-6 sm:h-[26px] sm:w-[26px]"
                      >
                        <CursorGlyph kind={row.kind} />
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Floating spring pointer overlay (glides between target slots, swaps badge on arrival) */}
      <motion.div
        data-testid="floating-pointer"
        className="pointer-events-none absolute top-0 left-0 z-20 h-7 w-7"
        initial={false}
        animate={{
          x: pointerPos.x - 12,
          y: pointerPos.y - 12,
          opacity: showFloatingPointer ? 1 : 0,
        }}
        transition={{
          x: { type: "spring", stiffness: 260, damping: 28 },
          y: { type: "spring", stiffness: 260, damping: 28 },
          opacity: { duration: 0.2 },
        }}
        style={{ filter: "drop-shadow(0 3px 5px rgba(15, 23, 42, 0.2))" }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={floatingKind ?? "arrow"}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.12 }}
            className="h-full w-full"
          >
            {floatingKind ? <CursorGlyph kind={floatingKind} /> : <ArrowPointerSvg />}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );

  /* ------------------------- Controls beneath the card ---------------------- */

  const controlsRow = (
    <div className={`${compact ? "mt-3" : "mt-5"} flex items-center justify-center gap-2.5`}>
      <button
        type="button"
        onClick={startFreshTour}
        aria-label="Replay cursor tour"
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-purple-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-[0_2px_8px_rgba(112,92,246,0.08)] transition-colors hover:border-[#6D5EF3] hover:text-[#6D5EF3]"
      >
        <RotateCcw size={13} />
        Replay
      </button>
      <button
        type="button"
        onClick={toggleAutoPlay}
        aria-label={tourState === "auto" ? "Pause auto-play" : "Start auto-play"}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
          tourState === "auto"
            ? "border-[#6D5EF3] bg-[#6D5EF3] text-white shadow-[0_4px_12px_rgba(109,94,243,0.28)]"
            : "border-purple-200 bg-white text-slate-700 shadow-[0_2px_8px_rgba(112,92,246,0.08)] hover:border-[#6D5EF3] hover:text-[#6D5EF3]"
        }`}
      >
        {tourState === "auto" ? <Pause size={12} /> : <Play size={12} className="fill-current" />}
        Auto-play
      </button>
    </div>
  );

  const stageContent = (
    <div className="w-full">
      {cardBody}
      {controlsRow}
    </div>
  );

  /* ---------------------- Compact gallery preview stage -------------------- */

  const stageRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ cw: 440, ch: 380 });
  const [naturalHeight, setNaturalHeight] = useState(690);

  useIsomorphicLayoutEffect(() => {
    if (!compact) return;
    const stage = stageRef.current;
    if (!stage) return;

    const read = () => {
      const rect = stage.getBoundingClientRect();
      setStageSize({
        cw: rect.width || 440,
        ch: rect.height || 380,
      });
      if (measureRef.current) {
        setNaturalHeight(measureRef.current.offsetHeight || 690);
      }
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(stage);
    if (measureRef.current) observer.observe(measureRef.current);
    return () => observer.disconnect();
  }, [compact]);

  if (compact) {
    const baseWidth = 740;
    const scale = Math.max(
      0.2,
      Math.min(
        1,
        (stageSize.cw - 14) / baseWidth,
        (stageSize.ch - 14) / Math.max(1, naturalHeight),
      ),
    );
    return (
      <div
        ref={stageRef}
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
      >
        <div
          className="relative flex-shrink-0"
          style={{ width: baseWidth * scale, height: naturalHeight * scale }}
        >
          <div
            ref={measureRef}
            className="absolute top-0 left-0"
            style={{
              width: baseWidth,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          >
            {stageContent}
          </div>
        </div>
      </div>
    );
  }

  /* ---------------------- Standalone Segment 16 route ---------------------- */

  return (
    <div
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-3 py-14 sm:px-6 sm:py-10"
      style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
    >
      <div className="relative z-10 mb-5 text-center sm:mb-6">
        <p className="text-[10px] font-bold tracking-[0.28em] text-slate-500 sm:text-[11px]">
          CSS · CURSOR
        </p>
        <h1 className="mt-1.5 text-[28px] font-extrabold tracking-tight text-[#705CF6] sm:text-4xl">
          CSS Cursors
        </h1>
      </div>
      <div className="relative z-10 w-full max-w-[780px]">{stageContent}</div>
    </div>
  );
}
