"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { motion, useAnimationControls } from "framer-motion";
import { RotateCcw } from "lucide-react";

export type StorageUsageBarProps = {
  used?: number;
  total?: number;
  onStatusChange?: (status: string) => void;
  compact?: boolean;
  autoPlay?: boolean;
};

const GREEN = "#008000";
const ORANGE = "#FFA500";
const RED = "#FF0000";

const TRACK_GRADIENT =
  "linear-gradient(to right, #008000 0%, #008000 50%, #FFA500 50%, #FFA500 85%, #FF0000 85%, #FF0000 100%)";

const REVEAL_DURATION_MS = 800;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function clampPercent(value: number, total: number) {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, (value / total) * 100));
}

function maskWidthFor(value: number, total: number) {
  return `${100 - clampPercent(value, total)}%`;
}

/* CSS cubic-bezier(0.25, 0.1, 0.25, 1) solver so the readout count-up stays in lockstep with the mask */
const easeMaskReveal = (() => {
  const x1 = 0.25;
  const y1 = 0.1;
  const x2 = 0.25;
  const y2 = 1;
  const sampleX = (u: number) => {
    const inv = 1 - u;
    return 3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u;
  };
  const sampleY = (u: number) => {
    const inv = 1 - u;
    return 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u * u * u;
  };
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 24; i++) {
      const sx = sampleX(t);
      if (Math.abs(sx - x) < 1e-6) break;
      if (sx < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return sampleY(t);
  };
})();

function zoneStatus(used: number, total: number): string {
  const pct = clampPercent(used, total);
  if (pct <= 50) return "SAFE";
  if (pct <= 85) return "WARNING";
  return "FULL";
}

const LEGEND_ITEMS = [
  { label: "0 - 50% Safe", color: GREEN, bgClass: "bg-[#008000]" },
  { label: "51 - 85% Warning", color: ORANGE, bgClass: "bg-[#FFA500]" },
  { label: "86 - 100% Full", color: RED, bgClass: "bg-[#FF0000]" },
];

export default function StorageUsageBar({
  used = 90,
  total = 100,
  onStatusChange,
  compact = false,
  autoPlay = true,
}: StorageUsageBarProps) {
  const initialUsed = Math.min(total, Math.max(0, Math.round(used)));
  const [usedGb, setUsedGb] = useState<number>(autoPlay ? 0 : initialUsed);
  const controls = useAnimationControls();
  const rafRef = useRef<number | null>(null);
  const lastStatusRef = useRef<string | null>(null);

  const statusCallbackRef = useRef(onStatusChange);
  statusCallbackRef.current = onStatusChange;

  const sliderId = useId();

  const reportZone = useCallback(
    (value: number) => {
      const status = zoneStatus(value, total);
      if (lastStatusRef.current === status) return;
      lastStatusRef.current = status;
      statusCallbackRef.current?.(status);
    },
    [total],
  );

  const cancelCountUp = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const runRevealTo = useCallback(
    (targetGb: number) => {
      cancelCountUp();
      controls.stop();
      // Snap the right-anchored #EEEEEE mask back to 100% before revealing
      controls.set({ width: "100%" });
      setUsedGb(0);
      reportZone(0);

      void controls.start({ width: maskWidthFor(targetGb, total) });

      const startTime = performance.now();
      const tick = (now: number) => {
        const linearT = Math.min(1, (now - startTime) / REVEAL_DURATION_MS);
        const eased = easeMaskReveal(linearT);
        const nextVal =
          linearT >= 1 ? targetGb : Math.round(targetGb * eased);
        setUsedGb(nextVal);
        reportZone(nextVal);
        if (linearT < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [cancelCountUp, controls, reportZone, total],
  );

  // Initial mount: reveal from empty (#EEEEEE at 100%) up to the default `used` value
  useEffect(() => {
    if (autoPlay) {
      runRevealTo(initialUsed);
    } else {
      controls.set({ width: maskWidthFor(initialUsed, total) });
      setUsedGb(initialUsed);
      reportZone(initialUsed);
    }
    return () => cancelCountUp();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => cancelCountUp();
  }, [cancelCountUp]);

  const handleScrub = (nextValue: number) => {
    cancelCountUp();
    setUsedGb(nextValue);
    reportZone(nextValue);
    void controls.start({ width: maskWidthFor(nextValue, total) });
  };

  const handleReplay = () => {
    runRevealTo(initialUsed);
  };

  /* ------------------------------ White spec card ---------------------------- */

  const card = (
    <div
      data-testid="storage-card"
      className="w-[350px] max-w-full rounded-[12px] bg-white p-5 text-[#333333] shadow-[0_8px_20px_rgba(0,0,0,0.1)]"
      style={{
        colorScheme: "light",
        boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
      }}
    >
      <h2 className="mb-[10px] text-[20px] leading-7 font-bold text-[#333333]">
        Storage Usage
      </h2>

      <div
        data-testid="storage-track"
        className="relative mb-[10px] h-[20px] w-full overflow-hidden rounded-[10px]"
        style={{ backgroundImage: TRACK_GRADIENT }}
      >
        <motion.div
          data-testid="storage-mask"
          className="absolute top-0 right-0 h-full bg-[#EEEEEE]"
          initial={{ width: "100%" }}
          animate={controls}
          transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
          style={{ width: "100%" }}
        />
      </div>

      <div
        data-testid="storage-readout"
        aria-live="polite"
        className="text-right text-[14px] font-bold text-[#333333]"
      >
        {usedGb} GB of {total} GB used
      </div>

      <div className="mt-[10px] flex items-center justify-between text-[13px] tracking-[-0.03em] text-[#555555]">
        {LEGEND_ITEMS.map((item) => (
          <span
            key={item.label}
            className="flex items-center gap-[6px] whitespace-nowrap"
          >
            <span
              className={`h-[12px] w-[12px] shrink-0 rounded-full ${item.bgClass}`}
            />
            <span>{item.label}</span>
          </span>
        ))}
      </div>
    </div>
  );

  /* ------------------------ Demo controls (outside card) --------------------- */

  const controlsPanel = (
    <div
      data-testid="storage-controls"
      className={`${
        compact ? "mt-4" : "mt-6"
      } w-[350px] max-w-full rounded-[12px] border border-black/[0.06] bg-white/80 p-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)] backdrop-blur-sm`}
      style={{ colorScheme: "light" }}
    >
      <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#555555]">
        <label htmlFor={sliderId}>Used capacity</label>
        <span className="font-mono text-[13px] font-bold text-[#333333]">
          {usedGb} GB
        </span>
      </div>

      <input
        id={sliderId}
        type="range"
        min={0}
        max={total}
        step={1}
        value={usedGb}
        aria-label="Storage usage in GB"
        onChange={(e) => handleScrub(Number(e.target.value))}
        className="h-2 w-full cursor-pointer accent-[#333333]"
      />

      <div className="relative mt-1 h-3 text-[10px] font-medium text-[#777777] select-none">
        <span className="absolute left-0">0</span>
        <span
          className="absolute -translate-x-1/2 text-[#008000]"
          style={{ left: "50%" }}
        >
          50
        </span>
        <span
          className="absolute -translate-x-1/2 text-[#d97706]"
          style={{ left: "85%" }}
        >
          85
        </span>
        <span className="absolute right-0">{total} GB</span>
      </div>

      <button
        type="button"
        onClick={handleReplay}
        className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#333333] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1F1F1F] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#333333]/40"
      >
        <RotateCcw size={13} />
        Replay
      </button>
    </div>
  );

  const stageContent = (
    <div className="flex flex-col items-center">
      {card}
      {controlsPanel}
    </div>
  );

  /* ---------------------- Compact gallery preview stage --------------------- */

  const stageRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ cw: 380, ch: 360 });
  const [naturalHeight, setNaturalHeight] = useState(330);

  useIsomorphicLayoutEffect(() => {
    if (!compact) return;
    const stage = stageRef.current;
    if (!stage) return;

    const read = () => {
      const rect = stage.getBoundingClientRect();
      setStageSize({
        cw: rect.width || 380,
        ch: rect.height || 360,
      });
      if (measureRef.current) {
        setNaturalHeight(measureRef.current.offsetHeight || 330);
      }
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(stage);
    if (measureRef.current) observer.observe(measureRef.current);
    return () => observer.disconnect();
  }, [compact]);

  if (compact) {
    const baseWidth = 380;
    const scale = Math.max(
      0.3,
      Math.min(
        1,
        (stageSize.cw - 16) / baseWidth,
        (stageSize.ch - 16) / Math.max(1, naturalHeight),
      ),
    );
    return (
      <div
        ref={stageRef}
        className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F4F4F4]"
        style={{ colorScheme: "light" }}
      >
        <div
          className="relative flex-shrink-0"
          style={{ width: baseWidth * scale, height: naturalHeight * scale }}
        >
          <div
            ref={measureRef}
            className="absolute top-0 left-0 flex justify-center"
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

  /* ---------------------- Standalone Segment 15 route ----------------------- */

  return (
    <div
      className="flex min-h-dvh w-full flex-col items-center justify-center bg-[#F4F4F4] px-3 py-16"
      style={{ colorScheme: "light" }}
    >
      {stageContent}
    </div>
  );
}
