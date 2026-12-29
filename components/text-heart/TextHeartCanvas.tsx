"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

export type TextHeartCanvasProps = {
  onStatusChange?: (status: string) => void;
  compact?: boolean;
  autoPlay?: boolean;
  defaultText?: string;
};

const TAU = Math.PI * 2;
const OMEGA = 0.78; // ~0.78 rad/s -> half-turn every ~4.03s
const DRAW_IN_SECONDS = 4.5;
const Z_OFFSET = 400;
const Z_LAYERS = 7;
const Z_HALF_DEPTH = 38; // slices from -38 to +38 -> L from ~100 down to ~61 at straight-on
const MODEL_SCALE = 5.2; // x3d spans +-83.2 -> edge-on p.z spans ~ -83..+83 (full 30–100 lightness)
const POINTS_PER_LAYER = 104;

type HeartSample = {
  u: number; // 0..1 along [0, 2*PI), starts at t=0 (upper-center dip x=0, y=5)
  x: number; // model-space x (16 sin^3(t) * MODEL_SCALE)
  y: number; // model-space y (centered slightly so heart mass centers on height / 2)
  z: number; // slice z in [-Z_HALF_DEPTH, Z_HALF_DEPTH]
};

type ProjectedPoint = {
  x: number;
  y: number;
  z: number;
  t: number;
  text: string;
};

// Precomputed exact hsl strings for integer lightness in [30, 100]
const COLOR_BY_LIGHTNESS = Array.from(
  { length: 71 },
  (_, i) => `hsl(351, 100%, ${i + 30}%)`,
);

function buildHeartSamples(): HeartSample[] {
  const samples: HeartSample[] = [];
  // Vertical centering offset: curve y ranges from -17 (bottom tip) to +12 (lobes) -> midpoint -2.5
  const yCenterOffset = 2.5;
  for (let layer = 0; layer < Z_LAYERS; layer++) {
    const z = -Z_HALF_DEPTH + (2 * Z_HALF_DEPTH * layer) / (Z_LAYERS - 1);
    for (let i = 0; i < POINTS_PER_LAYER; i++) {
      const t = (i / POINTS_PER_LAYER) * TAU;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y =
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t);
      samples.push({
        u: i / POINTS_PER_LAYER,
        x: x * MODEL_SCALE,
        y: (y + yCenterOffset) * MODEL_SCALE,
        z,
      });
    }
  }
  return samples;
}

function easeInOutSine(x: number) {
  return 0.5 - 0.5 * Math.cos(Math.PI * x);
}

export default function TextHeartCanvas({
  onStatusChange,
  compact = false,
  autoPlay = true,
  defaultText = "I love you",
}: TextHeartCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simTimeRef = useRef(0);
  const pausedRef = useRef(!autoPlay);
  const [paused, setPaused] = useState(!autoPlay);
  const [text, setText] = useState(defaultText);
  const textRef = useRef(text);
  textRef.current = text;

  const statusCallbackRef = useRef(onStatusChange);
  statusCallbackRef.current = onStatusChange;

  const replay = useCallback(() => {
    simTimeRef.current = 0;
    pausedRef.current = false;
    setPaused(false);
    statusCallbackRef.current?.("TRACING");
  }, []);

  const togglePause = useCallback(() => {
    const next = !pausedRef.current;
    pausedRef.current = next;
    setPaused(next);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const samples = buildHeartSamples();
    let width = 0;
    let height = 0;
    let viewScale = 1;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const rebuild = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      if (width < 2 || height < 2) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      // Responsive viewScale: scales geometry and fontSize together via exact pipeline
      const halfScreen = Math.min(width * 0.32, height * 0.36);
      viewScale = halfScreen / 88;
    };

    rebuild();

    const observer = new ResizeObserver(() => {
      rebuild();
    });
    observer.observe(container);

    // Phase alignment: theta(8.21s) = 2*PI (straight-on), giving straight-on at ~8.2s & ~12.2s
    // and edge-on at ~6.2s & ~10.2s (close to clip's ~6.0, ~8.0, ~10.0, ~12.5 marks).
    const initialAngle = TAU - OMEGA * 8.21;

    const projectedPoints: ProjectedPoint[] = [];
    let lastReported = "";
    const reportStatus = (status: string) => {
      if (status === lastReported) return;
      lastReported = status;
      statusCallbackRef.current?.(status);
    };

    let rafId = 0;
    let lastNow = performance.now();

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);

      const rawDt = (now - lastNow) / 1000;
      lastNow = now;
      const dt = Math.min(0.05, Math.max(0, rawDt)); // clamp dt <= 0.05s

      const isPaused = pausedRef.current;
      if (!isPaused) simTimeRef.current += dt;

      const elapsed = simTimeRef.current;
      const rawProgress = Math.min(1, elapsed / DRAW_IN_SECONDS);
      const progress = easeInOutSine(rawProgress);
      const angle = initialAngle + OMEGA * elapsed;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const label = textRef.current.trim() || defaultText;

      reportStatus(isPaused ? "PAUSED" : rawProgress < 1 ? "TRACING" : "SPINNING");

      if (width < 2 || height < 2) return;

      // Pure black backdrop (#000000)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);

      // 1. Rotate & collect revealed points along t in [0, 2*PI)
      projectedPoints.length = 0;
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        if (s.u > progress) continue;
        // Y-axis rotation
        const rx = s.x * cosA + s.z * sinA;
        const rz = -s.x * sinA + s.z * cosA;
        projectedPoints.push({
          x: rx,
          y: s.y,
          z: rz,
          t: s.u * TAU,
          text: label,
        });
      }

      // 2. Exact depth sort & projection/render pipeline from the clip
      projectedPoints.sort((a, b) => b.z - a.z);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      let lastFont = "";
      let lastFill = "";

      for (let i = 0; i < projectedPoints.length; i++) {
        const p = projectedPoints[i];
        const perspective = Z_OFFSET / (Z_OFFSET - p.z);
        const drawX = width / 2 + p.x * viewScale * perspective;
        const drawY = height / 2 - p.y * viewScale * perspective;

        const lightnessRaw = 85 - (p.z / 40) * 25;
        const lightness = Math.max(30, Math.min(100, Math.round(lightnessRaw)));
        const fill = COLOR_BY_LIGHTNESS[lightness - 30];
        if (fill !== lastFill) {
          ctx.fillStyle = `hsl(351, 100%, ${lightness}%)`;
          lastFill = fill;
        }

        const fontSize = (6.5 * viewScale * perspective).toFixed(1);
        const font = `bold ${fontSize}px Arial`;
        if (font !== lastFont) {
          ctx.font = font;
          lastFont = font;
        }

        ctx.fillText(p.text, drawX, drawY);
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [defaultText, compact]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden bg-[#000000] select-none"
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-label="3D rotating heart built from depth-shaded I love you text layers"
      />

      {/* Subtle minimal dark floating controls */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 z-10 flex max-w-[calc(100%-1.25rem)] items-center gap-1 rounded-full border border-white/10 bg-[#0E0B10]/80 p-1 shadow-[0_8px_28px_rgba(0,0,0,0.6)] backdrop-blur-md ${compact ? "bottom-2.5" : "bottom-5"}`}
      >
        <button
          type="button"
          onClick={replay}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50 sm:px-3"
        >
          <RotateCcw size={compact ? 12 : 13} />
          <span>Replay</span>
        </button>

        <span className="h-3.5 w-px shrink-0 bg-white/10" aria-hidden />

        <label className="flex min-w-0 items-center rounded-full bg-white/[0.04] px-2 py-1 focus-within:ring-1 focus-within:ring-rose-400/40">
          <span className="sr-only">Custom heart text</span>
          <input
            type="text"
            value={text}
            maxLength={20}
            onChange={(e) => setText(e.target.value)}
            placeholder="I love you"
            aria-label="Custom heart text"
            className={`w-[86px] bg-transparent text-center font-medium text-rose-200/90 placeholder:text-rose-200/35 focus:outline-none sm:w-[112px] ${compact ? "text-[11px]" : "text-xs"}`}
          />
        </label>

        <span className="h-3.5 w-px shrink-0 bg-white/10" aria-hidden />

        <button
          type="button"
          onClick={togglePause}
          aria-label={paused ? "Play animation" : "Pause animation"}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50 sm:px-3"
        >
          {paused ? (
            <Play size={compact ? 12 : 13} className="fill-current" />
          ) : (
            <Pause size={compact ? 12 : 13} />
          )}
          <span>{paused ? "Play" : "Pause"}</span>
        </button>
      </div>
    </div>
  );
}
