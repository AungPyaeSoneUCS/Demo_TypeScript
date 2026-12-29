"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

export type ChristmasTreeCanvasProps = {
  onStatusChange?: (status: string) => void;
  compact?: boolean;
  autoPlay?: boolean;
};

const TAU = Math.PI * 2;
const rand = (min: number, max: number) => min + Math.random() * (max - min);

type Star = { x: number; y: number; r: number; p: number; s: number };
type Flake = { x: number; y: number; r: number; vy: number; p: number };
type FairyLight = {
  u: number;
  v: number;
  color: string;
  halo: HTMLCanvasElement;
  phase: number;
  speed: number;
  r: number;
};
type Spark = { f: number; yOff: number; p: number; s: number; size: number; gold: boolean };

type SceneGeometry = {
  cx: number;
  floorY: number;
  coneBaseY: number;
  apexY: number;
  treeH: number;
  trunkH: number;
  trunkW: number;
  maxHalfW: number;
  originX: number;
  originY: number;
  cssW: number;
  cssH: number;
  dpr: number;
};

const LIGHT_COLORS = [
  { core: "#FF5A67", halo: "rgba(255, 59, 78, 1)" }, // red
  { core: "#FFE082", halo: "rgba(255, 190, 70, 1)" }, // gold/yellow
  { core: "#6DFFB0", halo: "rgba(46, 230, 130, 1)" }, // green
  { core: "#F2F8FF", halo: "rgba(190, 220, 255, 1)" }, // cool white
];

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeOutQuad(x: number) {
  const c = clamp01(x);
  return 1 - (1 - c) * (1 - c);
}

function easeOutBack(x: number) {
  const c = clamp01(x);
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

function halfWidthAt(u: number, maxHalfW: number) {
  const t = Math.max(0, Math.min(1, u));
  return maxHalfW * Math.pow(t, 0.96);
}

function makeGlowSprite(inner: string, mid: string) {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.28, mid);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

function computeScene(width: number, height: number, dpr: number, compact: boolean): SceneGeometry {
  const cx = width * 0.5;
  const floorY = height * 0.85;
  const treeH = Math.max(130, Math.min(height * (compact ? 0.63 : 0.64), width * 0.78));
  const trunkH = Math.max(14, treeH * 0.095);
  const trunkW = Math.max(10, treeH * 0.078);
  const coneBaseY = floorY - trunkH + treeH * 0.012;
  const apexY = coneBaseY - treeH;
  const maxHalfW = treeH * 0.44;

  const padX = maxHalfW * 0.16;
  const padTop = treeH * 0.05;
  const padBottom = treeH * 0.035;
  const originX = cx - maxHalfW - padX;
  const originY = apexY - padTop;

  return {
    cx,
    floorY,
    coneBaseY,
    apexY,
    treeH,
    trunkH,
    trunkW,
    maxHalfW,
    originX,
    originY,
    cssW: (maxHalfW + padX) * 2,
    cssH: coneBaseY + padBottom - originY,
    dpr,
  };
}

/* -------------------------------------------------------------------------- */
/*  Pre-rendered lush pine foliage + glossy baubles + fairy-light wire layer    */
/* -------------------------------------------------------------------------- */

function buildFoliageLayer(
  off: HTMLCanvasElement,
  geo: SceneGeometry,
  lights: FairyLight[],
) {
  const ctx = off.getContext("2d")!;
  off.width = Math.max(1, Math.ceil(geo.cssW * geo.dpr));
  off.height = Math.max(1, Math.ceil(geo.cssH * geo.dpr));
  ctx.setTransform(
    geo.dpr,
    0,
    0,
    geo.dpr,
    -geo.originX * geo.dpr,
    -geo.originY * geo.dpr,
  );

  const { cx, apexY, coneBaseY, treeH, maxHalfW } = geo;
  const hw = (u: number) => halfWidthAt(u, maxHalfW);

  // 1. Solid cone body with cylindrical shading (no light leaks through needles)
  const coneGrad = ctx.createLinearGradient(cx - maxHalfW, 0, cx + maxHalfW, 0);
  coneGrad.addColorStop(0, "#071B12");
  coneGrad.addColorStop(0.22, "#12452C");
  coneGrad.addColorStop(0.4, "#195B39");
  coneGrad.addColorStop(0.58, "#12432B");
  coneGrad.addColorStop(0.82, "#0A2C1D");
  coneGrad.addColorStop(1, "#061810");
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(cx, apexY);
  ctx.lineTo(cx + maxHalfW, coneBaseY);
  ctx.quadraticCurveTo(cx, coneBaseY + treeH * 0.02, cx - maxHalfW, coneBaseY);
  ctx.closePath();
  ctx.fill();

  const palette = [
    "#061B12",
    "#0B2E1D",
    "#114229",
    "#175436",
    "#1F6B45",
    "#2B8A58",
    "#3CA86C",
    "#5CC98A",
  ];

  const pickNeedleColor = (v: number, u: number) => {
    // Key light from upper-left; deeper shade near cone right & underside
    const light = clamp01(
      0.58 - v * 0.42 + (1 - u) * 0.1 + rand(-0.18, 0.16),
    );
    const idx = Math.min(palette.length - 1, Math.floor(light * palette.length));
    return palette[idx];
  };

  // 2. Layered bough tiers from bottom to top so upper boughs overlap lower ones
  const tiers = 20;
  for (let tier = tiers - 1; tier >= 0; tier--) {
    const u0 = tier / tiers;
    const u1 = (tier + 1.35) / tiers;
    const uMid = clamp01((u0 + u1) * 0.5);
    const wTier = hw(u1);
    const fans = Math.max(8, Math.round(wTier / (maxHalfW * 0.042)));
    const fanLen = treeH * (0.028 + uMid * 0.032);

    // Branch shadow band beneath tier
    ctx.fillStyle = "rgba(3, 14, 9, 0.55)";
    ctx.beginPath();
    ctx.moveTo(cx - hw(u1) * 1.02, apexY + u1 * treeH);
    ctx.quadraticCurveTo(
      cx,
      apexY + (u1 + 0.025) * treeH,
      cx + hw(u1) * 1.02,
      apexY + u1 * treeH,
    );
    ctx.lineTo(cx + hw(u0) * 0.96, apexY + u0 * treeH);
    ctx.lineTo(cx - hw(u0) * 0.96, apexY + u0 * treeH);
    ctx.closePath();
    ctx.fill();

    // Draw outer/back fans first, then center/front fans on top
    const order = Array.from({ length: fans }, (_, k) => k).sort((a, b) => {
      const va = -1.12 + (2.24 * a) / (fans - 1);
      const vb = -1.12 + (2.24 * b) / (fans - 1);
      return Math.abs(vb) - Math.abs(va);
    });

    for (const k of order) {
      const vBase = -1.12 + (2.24 * k) / (fans - 1) + rand(-0.035, 0.035);
      const v = Math.max(-1.16, Math.min(1.16, vBase));
      const yBase = apexY + u0 * treeH + rand(-0.25, 0.25) * (fanLen * 0.55);
      const xBase = cx + v * hw(clamp01(u0 + 0.03));
      const fanOriginX = cx + (xBase - cx) * 0.82;
      const fanOriginY = yBase - fanLen * 0.85;
      const spread = 0.85 + rand(0, 0.25);
      const droop = (1 - Math.min(1, v * v)) * fanLen * 0.32;

      // Dark wedge body of the bough fan
      ctx.fillStyle = palette[Math.floor(rand(0, 2))];
      ctx.beginPath();
      ctx.moveTo(fanOriginX, fanOriginY);
      ctx.lineTo(xBase - fanLen * spread * 0.85, yBase + droop * 0.6);
      ctx.quadraticCurveTo(
        xBase,
        yBase + fanLen * 0.5 + droop,
        xBase + fanLen * spread * 0.85,
        yBase + droop * 0.6,
      );
      ctx.closePath();
      ctx.fill();

      // Needle strokes fanning downward & outward
      const needles = 11;
      ctx.lineCap = "round";
      for (let n = 0; n < needles; n++) {
        const frac = n / (needles - 1); // 0..1 across fan
        const angle = (-0.5 + frac) * 2.1 * spread + v * 0.35;
        const nx = Math.sin(angle);
        const ny = Math.cos(angle);
        const len = fanLen * rand(0.78, 1.18) * (1 - Math.abs(frac - 0.5) * 0.22);
        const tipX = fanOriginX + nx * len + v * fanLen * 0.22;
        const tipY = fanOriginY + ny * len + fanLen * 0.38 + droop * 0.35;

        ctx.strokeStyle = pickNeedleColor(v, uMid);
        ctx.lineWidth = Math.max(1, fanLen * 0.085);
        ctx.beginPath();
        ctx.moveTo(fanOriginX, fanOriginY);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();
      }
    }
  }

  // 3. Faint fairy-light wire curves along gentle swags (under lights & ribbon)
  ctx.strokeStyle = "rgba(6, 22, 14, 0.75)";
  ctx.lineWidth = Math.max(1, treeH * 0.0025);
  const swags = 9;
  for (let s = 0; s < swags; s++) {
    const uBase = 0.1 + (0.84 * s) / (swags - 1);
    const span = hw(clamp01(uBase)) * 0.88;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const f = i / 24;
      const x = cx + (f * 2 - 1) * span;
      const u = uBase + 0.032 * Math.sin(Math.PI * f);
      const y = apexY + u * treeH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // 4. Glossy ornaments / baubles (red, gold, pearl, emerald)
  type Bauble = { u: number; v: number; r: number; kind: number };
  const baubles: Bauble[] = [];
  const baubleCount = Math.round(treeH * 0.085);
  let guard = 0;
  while (baubles.length < baubleCount && guard++ < 4000) {
    const u = rand(0.14, 0.94);
    const v = rand(-0.82, 0.82);
    const r = treeH * rand(0.013, 0.019);
    if (baubles.some((b) => Math.hypot((b.u - u) * treeH, (b.v - v) * hw(u)) < (b.r + r) * 2.5)) {
      continue;
    }
    baubles.push({ u, v, r, kind: Math.random() });
  }
  baubles.sort((a, b) => a.u - b.u);

  const baublePalettes = [
    ["#FF9AA2", "#E11D2E", "#7F1D1D"], // ruby red
    ["#FEF3C7", "#F59E0B", "#92400E"], // gold
    ["#E11D2E", "#B91C1C", "#450A0A"], // deep red
    ["#FFFFFF", "#E2E8F0", "#94A3B8"], // pearl
    ["#A7F3D0", "#10B981", "#064E3B"], // emerald
  ];

  for (const b of baubles) {
    const x = cx + b.v * hw(b.u);
    const y = apexY + b.u * treeH;
    const r = b.r;

    // Cast shadow on needles
    ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
    ctx.beginPath();
    ctx.ellipse(x + r * 0.2, y + r * 0.35, r * 1.12, r * 1.05, 0, 0, TAU);
    ctx.fill();

    // Gold cap
    ctx.fillStyle = "#D4A64A";
    ctx.fillRect(x - r * 0.28, y - r * 1.28, r * 0.56, r * 0.32);

    const pal = baublePalettes[b.kind < 0.34 ? 0 : b.kind < 0.64 ? 1 : b.kind < 0.8 ? 2 : b.kind < 0.91 ? 3 : 4];
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.38, r * 0.08, x, y, r);
    g.addColorStop(0, pal[0]);
    g.addColorStop(0.45, pal[1]);
    g.addColorStop(1, pal[2]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();

    // Crisp specular highlight + soft bottom rim reflection
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.beginPath();
    ctx.ellipse(x - r * 0.36, y - r * 0.4, r * 0.24, r * 0.15, -0.6, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 235, 200, 0.22)";
    ctx.lineWidth = Math.max(0.8, r * 0.12);
    ctx.beginPath();
    ctx.arc(x, y, r * 0.82, 0.35, 1.9);
    ctx.stroke();
  }

  return lights;
}

function drawTrunk(ctx: CanvasRenderingContext2D, geo: SceneGeometry) {
  const { cx, floorY, trunkH, trunkW, coneBaseY } = geo;
  const top = coneBaseY - trunkH * 0.1;
  const h = floorY - top + 2;

  // Trunk ground shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.beginPath();
  ctx.ellipse(cx, floorY + 1, trunkW * 1.15, trunkW * 0.24, 0, 0, TAU);
  ctx.fill();

  const g = ctx.createLinearGradient(cx - trunkW / 2, 0, cx + trunkW / 2, 0);
  g.addColorStop(0, "#4A2C18");
  g.addColorStop(0.28, "#7C4E2C");
  g.addColorStop(0.5, "#6B4224");
  g.addColorStop(1, "#351E10");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - trunkW * 0.46, top);
  ctx.lineTo(cx + trunkW * 0.46, top);
  ctx.lineTo(cx + trunkW * 0.54, floorY);
  ctx.lineTo(cx - trunkW * 0.54, floorY);
  ctx.closePath();
  ctx.fill();

  // Subtle bark grain lines
  ctx.strokeStyle = "rgba(30, 16, 8, 0.45)";
  ctx.lineWidth = Math.max(0.8, trunkW * 0.05);
  for (const f of [-0.26, -0.05, 0.2]) {
    ctx.beginPath();
    ctx.moveTo(cx + trunkW * f, top + h * 0.15);
    ctx.lineTo(cx + trunkW * (f + 0.04), floorY - h * 0.12);
    ctx.stroke();
  }
}

/* -------------------------------------------------------------------------- */
/*  Glossy red satin bow                                                       */
/* -------------------------------------------------------------------------- */

function drawBow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  scale: number,
  popGlow: number,
  warmSprite: HTMLCanvasElement,
) {
  if (scale <= 0.001) return;
  ctx.save();
  ctx.translate(x, y);

  // Radial glow behind the bow on pop
  if (popGlow > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = popGlow * 0.85;
    const gr = size * 2.6;
    ctx.drawImage(warmSprite, -gr, -gr, gr * 2, gr * 2);
    ctx.restore();
  }

  ctx.scale(scale, scale);

  // Drop shadow onto foliage
  ctx.save();
  ctx.translate(size * 0.02, size * 0.09);
  ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
  ctx.beginPath();
  ctx.ellipse(0, size * 0.05, size * 0.46, size * 0.24, 0, 0, TAU);
  ctx.fill();
  ctx.restore();

  // Trailing dovetail ribbon tails
  const drawTail = (dir: -1 | 1) => {
    ctx.save();
    ctx.scale(dir, 1);
    const g = ctx.createLinearGradient(0, 0, size * 0.4, size * 0.5);
    g.addColorStop(0, "#B81424");
    g.addColorStop(0.45, "#E22639");
    g.addColorStop(1, "#8F0F1D");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(size * 0.03, size * 0.03);
    ctx.bezierCurveTo(
      size * 0.12,
      size * 0.2,
      size * 0.24,
      size * 0.34,
      size * 0.33,
      size * 0.52,
    );
    ctx.lineTo(size * 0.25,
      size * 0.47,
    );
    ctx.lineTo(size * 0.21,
      size * 0.55,
    );
    ctx.bezierCurveTo(
      size * 0.14,
      size * 0.38,
      size * 0.05,
      size * 0.24,
      -size * 0.02,
      size * 0.06,
    );
    ctx.closePath();
    ctx.fill();

    // Tail satin highlight edge
    ctx.strokeStyle = "rgba(255, 175, 185, 0.38)";
    ctx.lineWidth = size * 0.018;
    ctx.beginPath();
    ctx.moveTo(size * 0.04, size * 0.08);
    ctx.quadraticCurveTo(size * 0.14, size * 0.28, size * 0.25, size * 0.48);
    ctx.stroke();
    ctx.restore();
  };
  drawTail(-1);
  drawTail(1);

  // Two rounded loops
  const drawLoop = (dir: -1 | 1, isLeft: boolean) => {
    ctx.save();
    ctx.scale(dir, 1);

    const g = ctx.createRadialGradient(
      size * 0.28,
      -size * 0.15,
      size * 0.03,
      size * 0.26,
      -size * 0.04,
      size * 0.46,
    );
    if (isLeft) {
      g.addColorStop(0, "#FF7A88");
      g.addColorStop(0.35, "#F0263B");
      g.addColorStop(0.78, "#B81424");
      g.addColorStop(1, "#7D0B18");
    } else {
      g.addColorStop(0, "#FF5C6E");
      g.addColorStop(0.38, "#DC1B2E");
      g.addColorStop(0.8, "#9C1120");
      g.addColorStop(1, "#6E0914");
    }

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(size * 0.05, -size * 0.02);
    ctx.bezierCurveTo(
      size * 0.24,
      -size * 0.4,
      size * 0.6,
      -size * 0.36,
      size * 0.56,
      -size * 0.03,
    );
    ctx.bezierCurveTo(
      size * 0.52,
      size * 0.22,
      size * 0.24,
      size * 0.26,
      size * 0.05,
      size * 0.08,
    );
    ctx.closePath();
    ctx.fill();

    // Inner fold shadow next to knot
    ctx.fillStyle = "rgba(90, 6, 18, 0.55)";
    ctx.beginPath();
    ctx.moveTo(size * 0.06, -size * 0.03);
    ctx.quadraticCurveTo(size * 0.24, -size * 0.06, size * 0.28, size * 0.06);
    ctx.quadraticCurveTo(size * 0.16, size * 0.12, size * 0.06, size * 0.08);
    ctx.closePath();
    ctx.fill();

    // Satin specular crescent on the upper lobe
    ctx.strokeStyle = isLeft ? "rgba(255, 224, 228, 0.78)" : "rgba(255, 200, 206, 0.6)";
    ctx.lineCap = "round";
    ctx.lineWidth = size * 0.032;
    ctx.beginPath();
    ctx.moveTo(size * 0.16, -size * 0.2);
    ctx.quadraticCurveTo(size * 0.36, -size * 0.31, size * 0.5, -size * 0.12);
    ctx.stroke();

    ctx.restore();
  };
  drawLoop(-1, true);
  drawLoop(1, false);

  // Center knot cushion
  const knotGrad = ctx.createLinearGradient(0, -size * 0.12, 0, size * 0.13);
  knotGrad.addColorStop(0, "#FF7D8B");
  knotGrad.addColorStop(0.35, "#EA2236");
  knotGrad.addColorStop(1, "#9A1120");
  ctx.fillStyle = knotGrad;
  ctx.beginPath();
  ctx.ellipse(0, size * 0.01, size * 0.115, size * 0.125, 0, 0, TAU);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 235, 238, 0.6)";
  ctx.beginPath();
  ctx.ellipse(-size * 0.035, -size * 0.045, size * 0.045, size * 0.022, -0.4, 0, TAU);
  ctx.fill();

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/*  ChristmasTreeCanvas                                                        */
/* -------------------------------------------------------------------------- */

export default function ChristmasTreeCanvas({
  onStatusChange,
  compact = false,
  autoPlay = true,
}: ChristmasTreeCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simTimeRef = useRef(0);
  const pausedRef = useRef(!autoPlay);
  const [paused, setPaused] = useState(!autoPlay);
  const statusCallbackRef = useRef(onStatusChange);
  statusCallbackRef.current = onStatusChange;

  const replay = useCallback(() => {
    simTimeRef.current = 0;
    pausedRef.current = false;
    setPaused(false);
    snowResetRef.current?.();
    statusCallbackRef.current?.("GROWING");
  }, []);

  const togglePause = useCallback(() => {
    const next = !pausedRef.current;
    pausedRef.current = next;
    setPaused(next);
  }, []);

  const snowResetRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Exact particle pools from the motion spec
    const stars: Star[] = Array.from({ length: 90 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.65,
      r: rand(0.4, 1.3),
      p: rand(0, TAU),
      s: rand(0.5, 2),
    }));

    let snow: Flake[] = Array.from({ length: 140 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: rand(0.6, 2.0),
      vy: rand(14, 42),
      p: rand(0, TAU),
    }));
    snowResetRef.current = () => {
      snow = Array.from({ length: 140 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: rand(0.6, 2.0),
        vy: rand(14, 42),
        p: rand(0, TAU),
      }));
    };

    // Glow sprites (pre-rendered offscreen for fast additive halos)
    const warmSprite = makeGlowSprite(
      "rgba(255, 236, 190, 0.95)",
      "rgba(255, 160, 60, 0.35)",
    );
    const whiteStarSprite = makeGlowSprite(
      "rgba(255, 252, 240, 1)",
      "rgba(255, 240, 210, 0.35)",
    );
    const haloSprites = LIGHT_COLORS.map((c) =>
      makeGlowSprite("rgba(255,255,255,0.95)", c.halo),
    );

    // Pre-generated fairy lights along 9 swags (red, gold, green, cool white)
    const lights: FairyLight[] = [];
    const swags = 9;
    for (let s = 0; s < swags; s++) {
      const uBase = 0.1 + (0.84 * s) / (swags - 1);
      const perSwag = s < 2 ? 6 : s < 4 ? 8 : 10;
      for (let i = 0; i < perSwag; i++) {
        const f = i / (perSwag - 1);
        const v = (f * 2 - 1) * 0.86;
        const u = uBase + 0.032 * Math.sin(Math.PI * f);
        const ci = (i + s * 2) % LIGHT_COLORS.length;
        lights.push({
          u,
          v,
          color: LIGHT_COLORS[ci].core,
          halo: haloSprites[ci],
          phase: rand(0, TAU),
          speed: rand(2.2, 5.2),
          r: rand(0.85, 1.2),
        });
      }
    }

    const sparks: Spark[] = Array.from({ length: 44 }, () => ({
      f: rand(-1, 1),
      yOff: rand(-1, 1),
      p: rand(0, TAU),
      s: rand(7, 15),
      size: rand(0.9, 2.1),
      gold: Math.random() < 0.55,
    }));

    // Offscreen foliage layer
    const foliageCanvas = document.createElement("canvas");

    let width = 0;
    let height = 0;
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    let geo: SceneGeometry | null = null;
    let needsRebuild = true;

    const rebuild = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      if (width < 2 || height < 2) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      geo = computeScene(width, height, dpr, compact);
      buildFoliageLayer(foliageCanvas, geo, lights);
      needsRebuild = false;
    };

    rebuild();

    const observer = new ResizeObserver(() => {
      needsRebuild = true;
    });
    observer.observe(container);

    const halfW = (u: number) => (geo ? halfWidthAt(u, geo.maxHalfW) : 0);

    const traceConeClip = (c: CanvasRenderingContext2D, yTop: number) => {
      if (!geo) return;
      const g = geo;
      // u = 0 at apex (apexY), u = 1 at cone base (coneBaseY)
      const top = Math.max(g.apexY, Math.min(g.coneBaseY, yTop));
      const bottom = g.coneBaseY + g.treeH * 0.03;
      const steps = 32;
      const halfAtY = (y: number) =>
        halfW(clamp01((y - g.apexY) / g.treeH)) + 3;
      c.beginPath();
      c.moveTo(g.cx - halfAtY(top), top);
      c.lineTo(g.cx + halfAtY(top), top);
      for (let i = 1; i <= steps; i++) {
        const y = top + ((bottom - top) * i) / steps;
        c.lineTo(g.cx + halfAtY(y), y);
      }
      for (let i = steps; i >= 0; i--) {
        const y = top + ((bottom - top) * i) / steps;
        c.lineTo(g.cx - halfAtY(y), y);
      }
      c.closePath();
    };

    // Point along the spiral ribbon helix (only front-facing arcs are stroked)
    const ribbonPoint = (theta: number, turns = 4.5) => {
      const g = geo!;
      const thetaStart = -Math.PI / 2;
      const totalSpan = turns * TAU;
      const s = (theta - thetaStart) / totalSpan;
      const u = 0.062 + (0.955 - 0.062) * s;
      const yBase = g.apexY + u * g.treeH;
      const w = halfW(u) * 0.95;
      const x = g.cx + w * Math.sin(theta);
      const frontF = (((theta - thetaStart) % Math.PI) + Math.PI) % Math.PI / Math.PI;
      const belly = g.treeH * 0.018 * Math.sin(Math.PI * frontF);
      return { x, y: yBase + belly, u };
    };

    const traceRibbonSegment = (
      c: CanvasRenderingContext2D,
      a: number,
      b: number,
    ) => {
      const steps = Math.max(8, Math.ceil(((b - a) / Math.PI) * 48));
      c.beginPath();
      for (let i = 0; i <= steps; i++) {
        const th = a + ((b - a) * i) / steps;
        const p = ribbonPoint(th);
        if (i === 0) c.moveTo(p.x, p.y);
        else c.lineTo(p.x, p.y);
      }
    };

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

      if (needsRebuild) rebuild();
      if (!geo || width < 2 || height < 2) return;

      const rawDt = (now - lastNow) / 1000;
      lastNow = now;
      const dt = Math.min(0.05, Math.max(0, rawDt)); // clamped dt <= 0.05s

      const isPaused = pausedRef.current;
      if (!isPaused) {
        simTimeRef.current += dt;
      }
      const t = simTimeRef.current;
      const g = geo;

      const revealProgress = easeOutQuad(Math.min(1, t / 6.0));
      const bowProgress = clamp01((t - 6.0) / 0.8);
      const bowScale = t < 6.0 ? 0 : easeOutBack(bowProgress);
      const ribbonP = clamp01((t - 7.0) / 6.5);

      reportStatus(
        isPaused
          ? "PAUSED"
          : t < 6.0
            ? "GROWING"
            : t < 7.0
              ? "TOPPING"
              : t < 13.5
                ? "WRAPPING"
                : "SPARKLING",
      );

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      /* 1. Night sky: #0B0A16 top -> warm #261922 plum/burgundy glow at base */
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, "#0B0A16");
      skyGrad.addColorStop(0.45, "#12101D");
      skyGrad.addColorStop(1, "#261922");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Warm plum/burgundy ambient glow behind base of tree (#261922 core)
      const glowCenterY = g.coneBaseY - g.treeH * 0.04;
      const glowRadius = Math.max(width, height) * 0.56;
      const plumGlow = ctx.createRadialGradient(
        g.cx,
        glowCenterY,
        g.treeH * 0.04,
        g.cx,
        glowCenterY,
        glowRadius,
      );
      plumGlow.addColorStop(0, "rgba(58, 31, 44, 0.95)");
      plumGlow.addColorStop(0.35, "rgba(38, 25, 34, 0.92)");
      plumGlow.addColorStop(0.72, "rgba(38, 25, 34, 0.45)");
      plumGlow.addColorStop(1, "rgba(11, 10, 22, 0)");
      ctx.fillStyle = plumGlow;
      ctx.fillRect(0, 0, width, height);

      /* 2. 90 twinkling stars across upper 65% */
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const star of stars) {
        const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * star.s + star.p));
        const sx = star.x * width;
        const sy = star.y * height;
        ctx.globalAlpha = alpha * 0.65;
        const hr = star.r * 5.5;
        ctx.drawImage(whiteStarSprite, sx - hr, sy - hr, hr * 2, hr * 2);
      }
      ctx.restore();
      for (const star of stars) {
        const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * star.s + star.p));
        const sx = star.x * width;
        const sy = star.y * height;
        ctx.fillStyle = `rgba(255, 250, 236, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, star.r, 0, TAU);
        ctx.fill();
      }

      /* 3. Soft warm floor glow (swells with tree progress) */
      ctx.save();
      const floorGlow = ctx.createRadialGradient(
        g.cx,
        g.floorY,
        0,
        g.cx,
        g.floorY,
        g.maxHalfW * (1.7 + revealProgress * 0.5),
      );
      floorGlow.addColorStop(
        0,
        `rgba(255, 178, 92, ${(0.2 + revealProgress * 0.12).toFixed(3)})`,
      );
      floorGlow.addColorStop(0.4, "rgba(180, 80, 64, 0.12)");
      floorGlow.addColorStop(1, "rgba(38, 25, 34, 0)");
      ctx.translate(g.cx, g.floorY);
      ctx.scale(1, 0.2);
      ctx.translate(-g.cx, -g.floorY);
      ctx.fillStyle = floorGlow;
      ctx.fillRect(0, g.floorY - g.maxHalfW * 2.5, width, g.maxHalfW * 5);
      ctx.restore();

      // Contact floor shadow
      ctx.fillStyle = "rgba(4, 4, 10, 0.42)";
      ctx.beginPath();
      ctx.ellipse(g.cx, g.floorY + 2, g.maxHalfW * 0.95, g.treeH * 0.024, 0, 0, TAU);
      ctx.fill();

      /* 4. Wooden trunk */
      drawTrunk(ctx, g);

      /* 5. Progressive bottom-to-top pine foliage reveal + twinkling lights */
      const uEdge = 1 - revealProgress;
      const yEdge = g.coneBaseY - revealProgress * g.treeH;

      if (revealProgress > 0.001) {
        ctx.save();
        traceConeClip(ctx, yEdge);
        ctx.clip();

        const srcY = Math.max(
          0,
          Math.min(foliageCanvas.height, (yEdge - g.originY) * g.dpr),
        );
        const srcH = foliageCanvas.height - srcY;
        if (srcH > 0.5) {
          ctx.drawImage(
            foliageCanvas,
            0,
            srcY,
            foliageCanvas.width,
            srcH,
            g.originX,
            g.originY + srcY / g.dpr,
            g.cssW,
            srcH / g.dpr,
          );
        }

        // Twinkling fairy lights with soft additive halos
        const bulbR = Math.max(1.3, g.treeH * 0.0052);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (const light of lights) {
          if (light.u < uEdge - 0.004) continue;
          const lx = g.cx + light.v * halfW(light.u);
          const ly = g.apexY + light.u * g.treeH;
          const tw = 0.58 + 0.42 * Math.sin(t * light.speed + light.phase);
          const haloR = bulbR * (6.5 + tw * 3.5) * light.r;
          ctx.globalAlpha = 0.35 + tw * 0.45;
          ctx.drawImage(light.halo, lx - haloR, ly - haloR, haloR * 2, haloR * 2);
        }
        ctx.restore();

        for (const light of lights) {
          if (light.u < uEdge - 0.004) continue;
          const lx = g.cx + light.v * halfW(light.u);
          const ly = g.apexY + light.u * g.treeH;
          const tw = 0.58 + 0.42 * Math.sin(t * light.speed + light.phase);
          const r = bulbR * light.r * (0.9 + tw * 0.25);
          ctx.fillStyle = light.color;
          ctx.globalAlpha = 0.75 + tw * 0.25;
          ctx.beginPath();
          ctx.arc(lx, ly, r, 0, TAU);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.85)";
          ctx.beginPath();
          ctx.arc(lx - r * 0.2, ly - r * 0.2, r * 0.45, 0, TAU);
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        ctx.restore();
      }

      /* 6. Spiraling red satin garland (7.0s -> 13.5s, 5 front-facing wraps) */
      if (ribbonP > 0) {
        ctx.save();
        traceConeClip(ctx, g.apexY);
        ctx.clip();

        const thetaStart = -Math.PI / 2;
        const thetaEnd = thetaStart + 4.5 * TAU;
        const thetaCur = thetaStart + ribbonP * (thetaEnd - thetaStart);
        const thick = Math.max(4.5, g.treeH * 0.03);

        // Cylindrical red satin gradient across the cone face
        const satinBody = ctx.createLinearGradient(
          g.cx - g.maxHalfW,
          0,
          g.cx + g.maxHalfW,
          0,
        );
        satinBody.addColorStop(0, "#8C0D1B");
        satinBody.addColorStop(0.24, "#D81B2E");
        satinBody.addColorStop(0.42, "#F03044");
        satinBody.addColorStop(0.62, "#D61B2E");
        satinBody.addColorStop(1, "#7E0A17");

        const satinSheen = ctx.createLinearGradient(
          g.cx - g.maxHalfW,
          0,
          g.cx + g.maxHalfW,
          0,
        );
        satinSheen.addColorStop(0, "rgba(255,140,150,0.14)");
        satinSheen.addColorStop(0.38, "rgba(255,190,198,0.72)");
        satinSheen.addColorStop(0.55, "rgba(255,160,170,0.45)");
        satinSheen.addColorStop(1, "rgba(255,120,130,0.08)");

        ctx.lineJoin = "round";

        for (let k = 0; k < 5; k++) {
          const a = thetaStart + k * TAU;
          const b = a + Math.PI; // front half only (cos(theta) >= 0)
          const segA = a;
          const segB = Math.min(b, thetaCur);
          if (segB <= segA) continue;

          // 1. Soft contact shadow on foliage beneath ribbon
          ctx.save();
          ctx.translate(0, thick * 0.36);
          traceRibbonSegment(ctx, segA, segB);
          ctx.strokeStyle = "rgba(5, 7, 12, 0.42)";
          ctx.lineWidth = thick * 1.16;
          ctx.lineCap = segB < b ? "butt" : "round";
          ctx.stroke();
          ctx.restore();

          // 2. Dark crimson rim
          traceRibbonSegment(ctx, segA, segB);
          ctx.strokeStyle = "#7F0B18";
          ctx.lineWidth = thick;
          ctx.lineCap = segB < b ? "butt" : "round";
          ctx.stroke();

          // 3. Satin red cylindrical body
          traceRibbonSegment(ctx, segA, segB);
          ctx.strokeStyle = satinBody;
          ctx.lineWidth = thick * 0.84;
          ctx.stroke();

          // 4. Satin highlight ridge offset toward top edge
          ctx.save();
          ctx.translate(0, -thick * 0.19);
          traceRibbonSegment(ctx, segA, segB);
          ctx.strokeStyle = satinSheen;
          ctx.lineWidth = thick * 0.26;
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.restore();

          // Subtle tip sheen on the active drawing end
          if (k === Math.floor((thetaCur - thetaStart) / TAU) && segB < b) {
            const tip = ribbonPoint(segB);
            ctx.fillStyle = "rgba(255, 120, 132, 0.5)";
            ctx.beginPath();
            ctx.ellipse(tip.x, tip.y - thick * 0.18, thick * 0.32, thick * 0.14, 0, 0, TAU);
            ctx.fill();
          }
        }

        ctx.restore();
      }

      /* 7. Golden-white construction band along the rising reveal edge */
      if (t < 6.45 && revealProgress > 0.0005) {
        const fadeIn = Math.min(1, t / 0.25);
        const fadeOut = revealProgress >= 1 ? Math.max(0, 1 - (t - 6.0) / 0.45) : 1;
        const bandAlpha = fadeIn * fadeOut;
        const edgeHalf = halfW(uEdge) + 4;

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        // Wide additive glow sweep centered on cutline
        const bandGlow = ctx.createLinearGradient(
          g.cx - edgeHalf,
          0,
          g.cx + edgeHalf,
          0,
        );
        bandGlow.addColorStop(0, "rgba(255, 180, 60, 0)");
        bandGlow.addColorStop(0.18, `rgba(255, 196, 84, ${(0.55 * bandAlpha).toFixed(3)})`);
        bandGlow.addColorStop(0.5, `rgba(255, 248, 220, ${(0.95 * bandAlpha).toFixed(3)})`);
        bandGlow.addColorStop(0.82, `rgba(255, 196, 84, ${(0.55 * bandAlpha).toFixed(3)})`);
        bandGlow.addColorStop(1, "rgba(255, 180, 60, 0)");

        ctx.globalAlpha = bandAlpha * 0.55;
        const grH = Math.max(18, g.treeH * 0.07);
        ctx.drawImage(
          warmSprite,
          g.cx - edgeHalf * 1.35,
          yEdge - grH,
          edgeHalf * 2.7,
          grH * 2,
        );

        ctx.globalAlpha = 1;
        ctx.fillStyle = bandGlow;
        const barH = Math.max(2, g.treeH * 0.008);
        ctx.fillRect(g.cx - edgeHalf, yEdge - barH * 0.5, edgeHalf * 2, barH);

        // Crisp bright white-gold cutline core
        ctx.fillStyle = `rgba(255, 252, 236, ${bandAlpha.toFixed(3)})`;
        ctx.fillRect(
          g.cx - edgeHalf * 0.94,
          yEdge - Math.max(0.75, barH * 0.22),
          edgeHalf * 1.88,
          Math.max(1.5, barH * 0.44),
        );

        // Sparkling gold & white highlights dancing along the band
        for (const sp of sparks) {
          if (Math.abs(sp.f) > 1) continue;
          const sx = g.cx + sp.f * edgeHalf * 0.98;
          const sy = yEdge + sp.yOff * barH * 2.2;
          const tw = Math.max(0, Math.sin(t * sp.s + sp.p));
          const sparkleA = tw * tw * bandAlpha;
          if (sparkleA < 0.05) continue;
          const sr = sp.size * (g.treeH / 520 + 0.45) * (0.6 + tw * 0.9);

          ctx.globalAlpha = sparkleA * 0.85;
          const hr = sr * 4;
          ctx.drawImage(warmSprite, sx - hr, sy - hr, hr * 2, hr * 2);

          ctx.globalAlpha = sparkleA;
          ctx.fillStyle = sp.gold ? "#FFD66B" : "#FFFFFF";
          ctx.beginPath();
          ctx.moveTo(sx, sy - sr * 2.4);
          ctx.lineTo(sx + sr * 0.5, sy - sr * 0.5);
          ctx.lineTo(sx + sr * 2.4, sy);
          ctx.lineTo(sx + sr * 0.5, sy + sr * 0.5);
          ctx.lineTo(sx, sy + sr * 2.4);
          ctx.lineTo(sx - sr * 0.5, sy + sr * 0.5);
          ctx.lineTo(sx - sr * 2.4, sy);
          ctx.lineTo(sx - sr * 0.5, sy - sr * 0.5);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      }

      /* 8. Apex bow arrival (6.0s -> 6.8s overshoot pop) */
      if (bowScale > 0) {
        const popGlow =
          t < 7.3
            ? Math.max(0, 1 - (t - 6.0) / 1.3) * Math.min(1, (t - 6.0) / 0.15)
            : 0.18 + 0.05 * Math.sin(t * 2);
        drawBow(
          ctx,
          g.cx,
          g.apexY + g.treeH * 0.028,
          Math.max(26, g.treeH * 0.17),
          bowScale,
          popGlow,
          warmSprite,
        );
      }

      /* 9. 140 softly falling snowflakes with sinusoidal horizontal drift */
      const drift = Math.min(16, width * 0.02);
      ctx.fillStyle = "#FFFFFF";
      for (const flake of snow) {
        if (!isPaused) {
          flake.y += (flake.vy / height) * dt;
          if (flake.y > 1) {
            flake.y -= 1;
            flake.x = Math.random();
          }
        }
        const x = flake.x * width + Math.sin(t * 0.9 + flake.p) * drift;
        const y = flake.y * height;
        const alpha = 0.32 + (flake.r - 0.6) * 0.32;
        ctx.globalAlpha = Math.min(0.85, alpha);
        ctx.beginPath();
        ctx.arc(x, y, flake.r, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      snowResetRef.current = null;
    };
  }, [compact]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden bg-[#0B0A16] select-none"
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-label="Animated Christmas tree with twinkling lights, red ribbon, and falling snow"
      />

      {/* Minimal floating Replay + Pause/Play controls */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#151222]/75 p-1 shadow-[0_8px_28px_rgba(0,0,0,0.45)] backdrop-blur-md ${
          compact ? "bottom-2.5" : "bottom-5"
        }`}
      >
        <button
          type="button"
          onClick={replay}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-white/90 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
        >
          <RotateCcw size={compact ? 12 : 13} />
          <span>Replay</span>
        </button>
        <span className="h-3.5 w-px bg-white/15" aria-hidden />
        <button
          type="button"
          onClick={togglePause}
          aria-label={paused ? "Play animation" : "Pause animation"}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-white/90 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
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
