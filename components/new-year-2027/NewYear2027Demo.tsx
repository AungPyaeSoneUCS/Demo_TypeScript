"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  MousePointerClick,
  PartyPopper,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";

export type NewYear2027DemoProps = {
  onStatusChange?: (status: string) => void;
  compact?: boolean;
  autoPlay?: boolean;
};

type Phase = "countdown" | "final-seconds" | "flipping" | "celebrated";
type Mode = "live" | "demo5s" | "launch";

const TAU = Math.PI * 2;
const EASE_TICK = [0.22, 1, 0.36, 1] as const;
const EASE_FLIP_EXIT = [0.4, 0, 0.2, 1] as const;
const EASE_SHOCKWAVE = [0.16, 1, 0.3, 1] as const;

const FIREWORK_HEX = [
  "#FACC15", // gold
  "#FB923C", // warm amber
  "#A78BFA", // violet-indigo
  "#38BDF8", // sky cyan
  "#F472B6", // rose-pink
];

const CONFETTI_HEX = [
  "#FACC15",
  "#FEF08A",
  "#E2E8F0",
  "#C4B5FD",
  "#F472B6",
  "#38BDF8",
  "#FB923C",
];

const STATUS_BY_PHASE: Record<Phase, string> = {
  countdown: "COUNTDOWN",
  "final-seconds": "FINAL 5S",
  flipping: "FLIPPING",
  celebrated: "HAPPY 2027",
};

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* Seamless flat-top hexagonal lattice on Demo_TypeScript lavender-white #F5F4FD */
const HEX_PATTERN_BG: CSSProperties = (() => {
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
    `<defs><clipPath id="hexclip-ny2027"><rect width="${w}" height="${h}"/></clipPath></defs>` +
    `<g clip-path="url(#hexclip-ny2027)" fill="none" stroke="#605dff" stroke-opacity="0.075" stroke-width="1">` +
    polygons +
    `</g></svg>`;

  return {
    backgroundColor: "#F5F4FD",
    backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
  };
})();

const SKY_GRADIENT =
  "linear-gradient(165deg, #070814 0%, #11132A 55%, #1F1233 100%)";

const METALLIC_LAVENDER_STYLE: CSSProperties = {
  backgroundImage: "linear-gradient(180deg, #FFFFFF 12%, #EDE9FE 58%, #C4B5FD 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  WebkitTextFillColor: "transparent",
};

const SHIMMER_TEXT_STYLE: CSSProperties = {
  backgroundImage:
    "linear-gradient(90deg, #FEF08A 0%, #FFFFFF 38%, #C4B5FD 72%, #FEF08A 100%)",
  backgroundSize: "200% auto",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  WebkitTextFillColor: "transparent",
};

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const FIREWORK_RGB = FIREWORK_HEX.map(hexToRgb);
const CONFETTI_RGB = CONFETTI_HEX.map(hexToRgb);

const rand = (min: number, max: number) => min + Math.random() * (max - min);

function pad2(n: number): string {
  return String(Math.max(0, n)).padStart(2, "0");
}

type CountdownParts = { days: number; hrs: number; min: number; sec: number };

function computeLiveParts(diffMs: number): CountdownParts {
  const clamped = Math.max(0, diffMs);
  return {
    days: Math.floor(clamped / 86_400_000),
    hrs: Math.floor(clamped / 3_600_000) % 24,
    min: Math.floor(clamped / 60_000) % 60,
    sec: Math.floor(clamped / 1_000) % 60,
  };
}

/* ------------------------------ Canvas types ------------------------------ */

type Star = {
  fx: number;
  fy: number;
  r: number;
  phase: number;
  speed: number;
  tint: string;
  glint: boolean;
};

type Rocket = {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  x: number;
  y: number;
  elapsed: number;
  flightSec: number;
  colorIdx: number;
  kind: "chrysanthemum" | "willow";
  trail: { x: number; y: number }[];
};

type BurstParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  gravity: number;
  drag: number;
  size: number;
  colorIdx: number;
  phase: number;
  kind: "chrysanthemum" | "willow";
};

type Flash = {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  radius: number;
  colorIdx: number;
};

type RisingSpark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
};

type ConfettiRibbon = {
  fx: number;
  fy: number;
  w: number;
  h: number;
  colorIdx: number;
  phase: number;
  freq: number;
  fallSpeed: number;
  swayAmp: number;
  rotOffset: number;
  rotSpeed: number;
  tilt: number;
};

type EngineApi = {
  launchRocket: (targetX?: number, targetY?: number) => void;
  burstAt: (x: number, y: number) => void;
  volley: (count: number) => void;
};

function makeGlowSprite(r: number, g: number, b: number): HTMLCanvasElement {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,0.95)");
    grad.addColorStop(0.2, `rgba(${r},${g},${b},0.85)`);
    grad.addColorStop(0.5, `rgba(${r},${g},${b},0.26)`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return c;
}

export default function NewYear2027Demo({
  onStatusChange,
  compact = false,
  autoPlay = false,
}: NewYear2027DemoProps) {
  const [phase, setPhase] = useState<Phase>("countdown");
  const [mode, setMode] = useState<Mode>("live");
  const [hydrated, setHydrated] = useState(false);
  const [parts, setParts] = useState<CountdownParts>({
    days: 0,
    hrs: 0,
    min: 0,
    sec: 0,
  });
  const [demoSec, setDemoSec] = useState(5);
  const [secTickId, setSecTickId] = useState(0);
  const [flippingDigit, setFlippingDigit] = useState<"6" | "7">("6");
  const [shimmerOn, setShimmerOn] = useState(false);
  const [shockwaves, setShockwaves] = useState<number[]>([]);
  const [soundOn, setSoundOn] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const phaseRef = useRef<Phase>("countdown");
  const modeRef = useRef<Mode>("live");
  const soundOnRef = useRef(false);
  const reducedMotionRef = useRef(false);

  const seqTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const runIdRef = useRef(0);
  const liveMidnightFiredRef = useRef(false);
  const lastLiveSecRef = useRef(-1);
  const lastPopAtRef = useRef(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const engineRef = useRef<EngineApi | null>(null);
  const burstCountRef = useRef(0);
  const liveWelcomeVolleyDoneRef = useRef(false);
  const digitRollReadyRef = useRef(false);

  const statusCallbackRef = useRef(onStatusChange);
  statusCallbackRef.current = onStatusChange;

  const commitPhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const commitMode = useCallback((next: Mode) => {
    modeRef.current = next;
    setMode(next);
  }, []);

  useEffect(() => {
    statusCallbackRef.current?.(STATUS_BY_PHASE[phase]);
  }, [phase]);

  /* --------------------------- Timers & scheduling -------------------------- */

  const clearSeqTimers = useCallback(() => {
    seqTimersRef.current.forEach((t) => clearTimeout(t));
    seqTimersRef.current = [];
  }, []);

  const scheduleSeq = useCallback(
    (fn: () => void, delayMs: number, expectedRunId: number) => {
      const id = setTimeout(() => {
        seqTimersRef.current = seqTimersRef.current.filter((t) => t !== id);
        if (runIdRef.current !== expectedRunId) return;
        fn();
      }, delayMs);
      seqTimersRef.current.push(id);
    },
    [],
  );

  /* --------------------------- Web Audio (opt-in) --------------------------- */

  const ensureAudioCtx = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") void ctx.resume();
      return ctx;
    } catch {
      return null;
    }
  }, []);

  const playTone = useCallback(
    (
      freqStart: number,
      freqEnd: number,
      durationSec: number,
      gainPeak: number,
      offsetSec = 0,
      type: OscillatorType = "sine",
    ) => {
      if (!soundOnRef.current) return;
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime + offsetSec;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(20, freqStart), now);
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(20, freqEnd),
          now + durationSec,
        );
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + durationSec + 0.03);
      } catch {
        // Sound is optional; never interrupt visuals on audio errors.
      }
    },
    [ensureAudioCtx],
  );

  const playTickSound = useCallback(
    (sec: number) => {
      const freq = sec === 1 ? 1318.5 : sec === 2 ? 987.77 : 880;
      playTone(freq, freq, 0.13, 0.055, 0, "triangle");
    },
    [playTone],
  );

  const playChimeSound = useCallback(() => {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, i) => {
      playTone(n, n, 0.85 - i * 0.06, 0.05, i * 0.095, "sine");
      playTone(n * 2, n * 2, 0.35, 0.012, i * 0.095, "triangle");
    });
  }, [playTone]);

  const playPopSound = useCallback(() => {
    const nowMs = performance.now();
    if (nowMs - lastPopAtRef.current < 110) return;
    lastPopAtRef.current = nowMs;
    playTone(175, 48, 0.2, 0.05, 0, "sine");
    playTone(1450, 760, 0.07, 0.014, 0.015, "triangle");
  }, [playTone]);

  const toggleSound = useCallback(() => {
    const next = !soundOnRef.current;
    soundOnRef.current = next;
    setSoundOn(next);
    if (next) {
      const ctx = ensureAudioCtx();
      if (ctx && ctx.state === "suspended") void ctx.resume();
      playTone(880, 880, 0.12, 0.045, 0, "sine");
      playTone(1318.5, 1318.5, 0.2, 0.04, 0.08, "sine");
    } else if (audioCtxRef.current && audioCtxRef.current.state === "running") {
      void audioCtxRef.current.suspend();
    }
  }, [ensureAudioCtx, playTone]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  /* ------------------------- Sequence choreography -------------------------- */

  const runFlipSequence = useCallback(
    (explicitLaunch: boolean) => {
      clearSeqTimers();
      const runId = ++runIdRef.current;
      liveMidnightFiredRef.current = true;
      if (explicitLaunch) commitMode("launch");
      setShimmerOn(false);
      setShockwaves([]);

      if (reducedMotionRef.current) {
        commitPhase("celebrated");
        setShimmerOn(true);
        return;
      }

      commitPhase("flipping");
      setFlippingDigit("6");

      scheduleSeq(
        () => {
          setFlippingDigit("7");
          playTone(320, 640, 0.1, 0.035, 0, "triangle");
        },
        110,
        runId,
      );

      scheduleSeq(
        () => {
          setShimmerOn(true);
          const waveId = Date.now() + Math.random();
          setShockwaves((prev) => [...prev, waveId]);
          scheduleSeq(
            () => setShockwaves((prev) => prev.filter((id) => id !== waveId)),
            1050,
            runId,
          );
          playChimeSound();
          engineRef.current?.volley(8);
        },
        690,
        runId,
      );

      scheduleSeq(
        () => {
          commitPhase("celebrated");
          setShimmerOn(true);
        },
        1800,
        runId,
      );
    },
    [
      clearSeqTimers,
      commitMode,
      commitPhase,
      playChimeSound,
      playTone,
      scheduleSeq,
    ],
  );

  // Stable ref so timer callbacks always invoke the latest sequence runner
  const triggerFlipRef = useRef(runFlipSequence);
  triggerFlipRef.current = runFlipSequence;

  const startLiveTimer = useCallback(() => {
    clearSeqTimers();
    runIdRef.current += 1;
    liveMidnightFiredRef.current = false;
    lastLiveSecRef.current = -1;
    setShimmerOn(false);
    setShockwaves([]);
    commitMode("live");

    const diff = new Date(2027, 0, 1, 0, 0, 0).getTime() - Date.now();
    if (diff <= 0) {
      if (reducedMotionRef.current) {
        liveMidnightFiredRef.current = true;
        commitPhase("celebrated");
        setShimmerOn(true);
      } else {
        liveMidnightFiredRef.current = true;
        triggerFlipRef.current(false);
      }
      return;
    }
    if (diff <= 5000) {
      const s = Math.min(5, Math.max(1, Math.ceil(diff / 1000)));
      lastLiveSecRef.current = s;
      setDemoSec(s);
      setSecTickId((k) => k + 1);
      commitPhase("final-seconds");
      return;
    }
    setParts(computeLiveParts(diff));
    commitPhase("countdown");
  }, [clearSeqTimers, commitMode, commitPhase]);

  const startDemo5s = useCallback(() => {
    clearSeqTimers();
    const runId = ++runIdRef.current;
    liveMidnightFiredRef.current = true;
    commitMode("demo5s");
    setShimmerOn(false);
    setShockwaves([]);

    commitPhase("final-seconds");
    setDemoSec(5);
    setSecTickId((k) => k + 1);
    playTickSound(5);

    for (let s = 4; s >= 1; s--) {
      const delayMs = (5 - s) * 1000;
      scheduleSeq(
        () => {
          setDemoSec(s);
          setSecTickId((k) => k + 1);
          playTickSound(s);
        },
        delayMs,
        runId,
      );
    }

    scheduleSeq(
      () => {
        triggerFlipRef.current(false);
      },
      5000,
      runId,
    );
  }, [clearSeqTimers, commitMode, commitPhase, playTickSound, scheduleSeq]);

  const handleReplay = useCallback(() => {
    // Reset and run the transition sequence again from the top
    startDemo5s();
  }, [startDemo5s]);

  const handleLaunch2027 = useCallback(() => {
    runFlipSequence(true);
  }, [runFlipSequence]);

  /* -------------------- Mount sync, media query, live clock ----------------- */

  useIsomorphicLayoutEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rm = mq.matches;
    reducedMotionRef.current = rm;
    setReducedMotion(rm);

    const onMqChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
      setReducedMotion(e.matches);
      if (e.matches) {
        clearSeqTimers();
        runIdRef.current += 1;
        setShockwaves([]);
        if (phaseRef.current === "flipping") {
          commitPhase("celebrated");
          setShimmerOn(true);
        }
      }
    };
    mq.addEventListener("change", onMqChange);

    // Initial sync before first paint (SSR renders placeholders -> zero hydration mismatch)
    const targetMs = new Date(2027, 0, 1, 0, 0, 0).getTime();
    const diff = targetMs - Date.now();
    if (diff <= 0) {
      commitPhase("celebrated");
      setShimmerOn(true);
      liveMidnightFiredRef.current = true;
    } else if (diff <= 5000) {
      const s = Math.min(5, Math.max(1, Math.ceil(diff / 1000)));
      setDemoSec(s);
      lastLiveSecRef.current = s;
      commitPhase("final-seconds");
    } else {
      setParts(computeLiveParts(diff));
      commitPhase("countdown");
    }
    digitRollReadyRef.current = false;
    setHydrated(true);

    const tickLive = () => {
      if (modeRef.current !== "live") return;
      const nowDiff = new Date(2027, 0, 1, 0, 0, 0).getTime() - Date.now();
      if (nowDiff <= 0) {
        if (!liveMidnightFiredRef.current) {
          liveMidnightFiredRef.current = true;
          if (reducedMotionRef.current) {
            commitPhase("celebrated");
            setShimmerOn(true);
          } else {
            triggerFlipRef.current(false);
          }
        }
        return;
      }
      if (nowDiff <= 5000) {
        const s = Math.min(5, Math.max(1, Math.ceil(nowDiff / 1000)));
        if (phaseRef.current !== "final-seconds") {
          commitPhase("final-seconds");
          lastLiveSecRef.current = -1;
        }
        if (lastLiveSecRef.current !== s) {
          lastLiveSecRef.current = s;
          setDemoSec(s);
          setSecTickId((k) => k + 1);
          playTickSound(s);
        }
        return;
      }
      if (phaseRef.current !== "countdown") {
        commitPhase("countdown");
      }
      const nextParts = computeLiveParts(nowDiff);
      setParts((prev) =>
        prev.days === nextParts.days &&
        prev.hrs === nextParts.hrs &&
        prev.min === nextParts.min &&
        prev.sec === nextParts.sec
          ? prev
          : nextParts,
      );
    };

    const intervalId = setInterval(tickLive, 100);

    return () => {
      clearInterval(intervalId);
      mq.removeEventListener("change", onMqChange);
    };
  }, [clearSeqTimers, commitPhase, playTickSound]);

  // Enable split-flap roll transitions only after the first client value is in place
  useEffect(() => {
    if (hydrated) digitRollReadyRef.current = true;
  }, [hydrated]);

  // Optional autoPlay prop: loop 5s demo for embedded showcases when requested
  useEffect(() => {
    if (!autoPlay) return;
    startDemo5s();
    const loop = setInterval(() => {
      if (modeRef.current === "demo5s") startDemo5s();
    }, 13000);
    return () => clearInterval(loop);
  }, [autoPlay, startDemo5s]);

  // Welcome volley if component mounts directly into celebrated (past 2027) with motion allowed
  useEffect(() => {
    if (phase === "celebrated" && !reducedMotion && mode === "live") {
      if (!liveWelcomeVolleyDoneRef.current) {
        liveWelcomeVolleyDoneRef.current = true;
        engineRef.current?.volley(5);
      }
    }
  }, [phase, reducedMotion, mode]);

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      clearSeqTimers();
      runIdRef.current += 1;
    };
  }, [clearSeqTimers]);

  /* --------------------------- Canvas particle engine ----------------------- */

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const glowSprites = FIREWORK_RGB.map(([r, g, b]) => makeGlowSprite(r, g, b));

    const stars: Star[] = Array.from({ length: 85 }, (_, i) => ({
      fx: Math.random(),
      fy: Math.random() * 0.74,
      r: rand(0.5, 1.55),
      phase: rand(0, TAU),
      speed: rand(0.8, 2.4),
      tint:
        i % 7 === 0
          ? "253, 230, 138"
          : i % 3 === 0
            ? "196, 181, 253"
            : "237, 233, 254",
      glint: i % 9 === 0,
    }));

    let width = 1;
    let height = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width || stage.clientWidth || 1;
      const h = rect.height || stage.clientHeight || 1;
      width = w;
      height = h;
      const dpr = Math.min(2.5, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);

    const rockets: Rocket[] = [];
    const particles: BurstParticle[] = [];
    const flashes: Flash[] = [];
    const risingSparks: RisingSpark[] = [];

    const confetti: ConfettiRibbon[] = Array.from({ length: 55 }, (_, i) => ({
      fx: Math.random(),
      fy: Math.random() * 1.2 - 0.2,
      w: rand(4.2, 6.8),
      h: rand(8, 13),
      colorIdx: i % CONFETTI_HEX.length,
      phase: rand(0, TAU),
      freq: rand(1.4, 2.9),
      fallSpeed: rand(26, 56),
      swayAmp: rand(12, 30),
      rotOffset: rand(0, TAU),
      rotSpeed: rand(1.6, 3.6),
      tilt: rand(-0.6, 0.6),
    }));

    const updateBurstAttr = () => {
      stage.setAttribute("data-firework-bursts", String(burstCountRef.current));
    };
    updateBurstAttr();

    const spawnBurst = (
      x: number,
      y: number,
      kind: "chrysanthemum" | "willow",
      forcedColorIdx?: number,
    ) => {
      burstCountRef.current += 1;
      updateBurstAttr();
      const stageRect = stage.getBoundingClientRect();
      const canvasRect = canvas.getBoundingClientRect();
      stage.setAttribute("data-last-burst-x", String(Math.round(x + (canvasRect.left - stageRect.left))));
      stage.setAttribute("data-last-burst-y", String(Math.round(y + (canvasRect.top - stageRect.top))));

      const baseColorIdx =
        forcedColorIdx !== undefined
          ? forcedColorIdx
          : kind === "willow"
            ? Math.random() < 0.6
              ? 0
              : 1
            : Math.floor(Math.random() * FIREWORK_HEX.length);
      const accentColorIdx = (baseColorIdx + 2) % FIREWORK_HEX.length;
      const count = 48 + Math.floor(Math.random() * 28); // 48..75 sparks

      flashes.push({
        x,
        y,
        life: 0,
        maxLife: 0.34,
        radius: kind === "willow" ? 95 : 80,
        colorIdx: baseColorIdx,
      });

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * TAU + rand(-0.045, 0.045);
        let speed: number;
        if (kind === "chrysanthemum") {
          speed = i % 3 === 0 ? rand(60, 130) : rand(130, 240);
        } else {
          speed = rand(60, 215);
        }
        const colorIdx =
          kind === "willow"
            ? Math.random() < 0.85
              ? baseColorIdx
              : 0
            : Math.random() < 0.8
              ? baseColorIdx
              : accentColorIdx;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: kind === "willow" ? rand(1.35, 1.8) : rand(1.1, 1.65),
          gravity: kind === "willow" ? 212 : 180,
          drag: rand(0.96, 0.985),
          size: kind === "willow" ? rand(2.2, 3.2) : rand(1.8, 2.9),
          colorIdx,
          phase: rand(0, TAU),
          kind,
        });
      }

      if (reducedMotionRef.current) return;
      playPopSound();
    };

    const spawnRocket = (targetX?: number, targetY?: number) => {
      if (width < 2 || height < 2) return;
      const tx = targetX ?? width * rand(0.14, 0.86);
      const ty =
        targetY !== undefined
          ? Math.max(18, Math.min(height * 0.68, targetY))
          : height * rand(0.2, 0.52);
      const startX = Math.max(8, Math.min(width - 8, tx + rand(-55, 55)));
      rockets.push({
        startX,
        startY: height + 6,
        targetX: tx,
        targetY: ty,
        x: startX,
        y: height + 6,
        elapsed: 0,
        flightSec: rand(0.58, 0.88),
        colorIdx: Math.floor(Math.random() * FIREWORK_HEX.length),
        kind: Math.random() < 0.66 ? "chrysanthemum" : "willow",
        trail: [],
      });
      stage.setAttribute(
        "data-rockets-launched",
        String(Number(stage.getAttribute("data-rockets-launched") || "0") + 1),
      );
    };

    engineRef.current = {
      launchRocket: (tx, ty) => {
        if (!reducedMotionRef.current) spawnRocket(tx, ty);
      },
      burstAt: (x, y) => {
        if (reducedMotionRef.current) return;
        spawnBurst(
          x,
          y,
          Math.random() < 0.65 ? "chrysanthemum" : "willow",
        );
      },
      volley: (count: number) => {
        if (reducedMotionRef.current) return;
        for (let i = 0; i < count; i++) {
          const id = setTimeout(() => {
            if (!reducedMotionRef.current) spawnRocket();
          }, i * 105 + Math.random() * 60);
          seqTimersRef.current.push(id);
        }
      },
    };

    let rafId = 0;
    let lastNow = performance.now();
    let simT = 0;
    let autoLaunchTimer = 0.25;
    let risingSpawnAcc = 0;

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      const rawDt = (now - lastNow) / 1000;
      lastNow = now;
      const dt = Math.max(0.001, Math.min(0.05, rawDt)); // clamp dt <= 0.05s
      simT += dt;

      ctx.clearRect(0, 0, width, height);

      const isReduced = reducedMotionRef.current;
      const currentPhase = phaseRef.current;

      // 1) Twinkling background stars (~85, upper sky, continuous in all states)
      for (const s of stars) {
        const tw = Math.sin(simT * s.speed + s.phase);
        const alpha = isReduced
          ? 0.42 + 0.14 * tw
          : 0.22 + 0.62 * (0.5 + 0.5 * tw);
        const px = s.fx * width;
        const py = s.fy * height;
        ctx.fillStyle = `rgba(${s.tint},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, TAU);
        ctx.fill();
        if (s.glint) {
          ctx.strokeStyle = `rgba(${s.tint},${(alpha * 0.45).toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(px - s.r * 3.2, py);
          ctx.lineTo(px + s.r * 3.2, py);
          ctx.moveTo(px, py - s.r * 3.2);
          ctx.lineTo(px, py + s.r * 3.2);
          ctx.stroke();
        }
      }

      // Ambient warm-violet glow wash during celebration
      if (currentPhase === "celebrated" && !isReduced) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const amb = ctx.createRadialGradient(
          width * 0.5,
          height * 0.42,
          0,
          width * 0.5,
          height * 0.42,
          Math.max(width, height) * 0.55,
        );
        const pulse = 0.045 + 0.02 * Math.sin(simT * 1.8);
        amb.addColorStop(0, `rgba(167, 139, 250, ${pulse})`);
        amb.addColorStop(1, "rgba(167, 139, 250, 0)");
        ctx.fillStyle = amb;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      if (isReduced) {
        if (rockets.length || particles.length || flashes.length || risingSparks.length) {
          rockets.length = 0;
          particles.length = 0;
          flashes.length = 0;
          risingSparks.length = 0;
        }
        return;
      }

      // 2) Golden rising launch sparks along bottom edge during final 5 seconds
      if (currentPhase === "final-seconds") {
        risingSpawnAcc += dt * 46;
        while (risingSpawnAcc >= 1) {
          risingSpawnAcc -= 1;
          risingSparks.push({
            x: rand(0, width),
            y: height - rand(0, 6),
            vx: rand(-12, 12),
            vy: -rand(65, 165),
            life: 0,
            maxLife: rand(0.9, 1.6),
            size: rand(1.2, 2.4),
          });
        }
      }

      // 3) Auto-launching fireworks during celebrated
      if (currentPhase === "celebrated") {
        autoLaunchTimer -= dt;
        if (autoLaunchTimer <= 0 && rockets.length < 12 && particles.length < 1500) {
          spawnRocket();
          if (Math.random() < 0.22) spawnRocket();
          autoLaunchTimer = rand(0.38, 0.76);
        }
      }

      // 4) Update & draw rising golden sparks
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = risingSparks.length - 1; i >= 0; i--) {
        const p = risingSparks[i];
        p.life += dt;
        if (p.life >= p.maxLife || p.y < -10) {
          risingSparks.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt + Math.sin(simT * 3 + i) * 12 * dt;
        p.y += p.vy * dt;
        const a = Math.pow(1 - p.life / p.maxLife, 1.1);
        const gs = p.size * 5;
        ctx.globalAlpha = a * 0.8;
        ctx.drawImage(glowSprites[0], p.x - gs, p.y - gs, gs * 2, gs * 2);
        ctx.globalAlpha = a;
        ctx.fillStyle = `rgba(254, 240, 138, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // 5) Rockets (6-point fading tail)
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.elapsed += dt;
        const u = Math.min(1, r.elapsed / r.flightSec);
        r.x = r.startX + (r.targetX - r.startX) * u;
        r.y = r.startY + (r.targetY - r.startY) * (1 - Math.pow(1 - u, 1.85));
        r.trail.push({ x: r.x, y: r.y });
        while (r.trail.length > 6) r.trail.shift();

        const [cr, cg, cb] = FIREWORK_RGB[r.colorIdx];
        for (let k = 1; k < r.trail.length; k++) {
          const p0 = r.trail[k - 1];
          const p1 = r.trail[k];
          const frac = k / r.trail.length;
          ctx.strokeStyle = `rgba(${cr},${cg},${cb},${(frac * 0.7).toFixed(3)})`;
          ctx.lineWidth = 1 + frac * 2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        const hs = 6;
        ctx.drawImage(glowSprites[r.colorIdx], r.x - hs, r.y - hs, hs * 2, hs * 2);
        ctx.fillStyle = "rgba(255,255,240,0.95)";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 1.8, 0, TAU);
        ctx.fill();

        if (u >= 1) {
          rockets.splice(i, 1);
          spawnBurst(r.targetX, r.targetY, r.kind, r.colorIdx);
        }
      }
      ctx.restore();

      // 6) Flash halos + burst particles (additive bloom)
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.life += dt;
        if (f.life >= f.maxLife) {
          flashes.splice(i, 1);
          continue;
        }
        const k = 1 - f.life / f.maxLife;
        const [cr, cg, cb] = FIREWORK_RGB[f.colorIdx];
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
        grad.addColorStop(0, `rgba(255,255,255,${(0.32 * k).toFixed(3)})`);
        grad.addColorStop(0.3, `rgba(${cr},${cg},${cb},${(0.22 * k).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, TAU);
        ctx.fill();
      }

      ctx.lineCap = "round";
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        const damp = Math.pow(p.drag, dt * 60);
        p.vx *= damp;
        p.vy = p.vy * damp + p.gravity * dt;
        const prevX = p.x;
        const prevY = p.y;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const lifeRatio = 1 - p.life / p.maxLife;
        let alpha = Math.pow(lifeRatio, 0.8);
        if (p.kind === "chrysanthemum" && lifeRatio < 0.38) {
          alpha *= 0.55 + 0.45 * Math.sin(simT * 46 + p.phase);
        }

        const [cr, cg, cb] = FIREWORK_RGB[p.colorIdx];
        const gs = p.size * (p.kind === "willow" ? 3.6 : 3.1);
        ctx.globalAlpha = alpha * 0.75;
        ctx.drawImage(glowSprites[p.colorIdx], p.x - gs, p.y - gs, gs * 2, gs * 2);

        // Draw streak tail aligned with velocity for crisp motion streaks
        ctx.globalAlpha = 1;
        const tailX = p.x - p.vx * 0.03;
        const tailY = p.y - p.vy * 0.03;
        ctx.strokeStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(prevX * 0.35 + tailX * 0.65, prevY * 0.35 + tailY * 0.65);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        // Hot white-gold core
        ctx.fillStyle = `rgba(255,250,235,${(alpha * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.45, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // 7) Confetti ribbons (~55 fluttering metallic strips) during celebrated
      if (currentPhase === "celebrated") {
        ctx.save();
        ctx.globalCompositeOperation = "source-over";
        for (const c of confetti) {
          c.fy += (c.fallSpeed * dt) / Math.max(1, height);
          if (c.fy > 1.08) {
            c.fy = -0.08;
            c.fx = Math.random();
          }
          const swayX = Math.sin(simT * c.freq + c.phase) * c.swayAmp;
          const px = c.fx * width + swayX;
          const py = c.fy * height;
          const flip = Math.cos(c.rotOffset + simT * c.rotSpeed);
          const [cr, cg, cb] = CONFETTI_RGB[c.colorIdx];
          const shade = 0.72 + 0.28 * Math.abs(flip);
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(c.tilt + Math.sin(simT * 1.2 + c.phase) * 0.45);
          ctx.scale(flip, 1);
          ctx.fillStyle = `rgba(${Math.round(cr * shade)},${Math.round(cg * shade)},${Math.round(cb * shade)},0.9)`;
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
          ctx.restore();
        }
        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      engineRef.current = null;
    };
  }, [playPopSound]);

  /* ------------------------- Pointer fireworks on stage --------------------- */

  const handleStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest("button")) return;
    if (reducedMotionRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    engineRef.current?.burstAt(x, y);
  };

  /* ------------------------------- Rendering -------------------------------- */

  const isFinal = phase === "final-seconds";
  const isFlipOrAfter = phase === "flipping" || phase === "celebrated";
  const statusLabel =
    phase === "countdown"
      ? "Counting down to 2027"
      : phase === "final-seconds"
        ? "Final countdown"
        : "Welcome 2027";

  const statusDotColor =
    phase === "countdown"
      ? "#8B5CF6"
      : phase === "final-seconds"
        ? "#FACC15"
        : "#34D399";

  const statusDotDuration =
    phase === "countdown" ? 1.5 : phase === "final-seconds" ? 0.36 : 1.8;

  const tileDefs: { key: keyof CountdownParts; label: string; value: string }[] = [
    { key: "days", label: "DAYS", value: pad2(parts.days) },
    { key: "hrs", label: "HRS", value: pad2(parts.hrs) },
    { key: "min", label: "MIN", value: pad2(parts.min) },
    { key: "sec", label: "SEC", value: isFinal ? String(demoSec) : pad2(parts.sec) },
  ];

  const secCircumference = 2 * Math.PI * 44;

  const renderSecTileInner = () => {
    const secValue = isFinal ? String(demoSec) : pad2(parts.sec);
    return (
      <div className="relative flex items-center justify-center">
        {isFinal && (
          <svg
            viewBox="0 0 100 100"
            aria-hidden="true"
            data-testid="ny-sec-ring-svg"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[74px] w-[74px] -translate-x-1/2 -translate-y-1/2 overflow-visible sm:h-[86px] sm:w-[86px]"
          >
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="3"
            />
            <g transform="rotate(-90 50 50)">
              <motion.circle
                key={secTickId}
                data-testid="ny-sec-ring"
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="#FDE047"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={secCircumference}
                initial={{
                  strokeDashoffset: reducedMotion ? secCircumference : 0,
                }}
                animate={{
                  strokeDashoffset: secCircumference,
                }}
                transition={{
                  duration: reducedMotion ? 0 : 1,
                  ease: "linear",
                }}
                style={{ filter: "drop-shadow(0 0 6px rgba(250,204,21,0.65))" }}
              />
            </g>
          </svg>
        )}
        <motion.div
          key={isFinal ? `hb-${secTickId}` : "steady-sec"}
          data-testid="ny-sec-heartbeat"
          initial={{ scale: 1 }}
          animate={
            isFinal && !reducedMotion ? { scale: [1, 1.12, 1] } : { scale: 1 }
          }
          transition={{ duration: 0.38, ease: "easeOut" }}
          className={`relative z-10 flex items-center justify-center overflow-hidden tabular-nums font-bold ${
            isFinal
              ? "h-9 text-3xl sm:h-11 sm:text-[40px]"
              : "h-8 text-2xl sm:h-11 sm:text-4xl"
          }`}
          style={
            isFinal
              ? {
                  color: "#FDE047",
                  textShadow: "0 0 22px rgba(250, 204, 21, 0.55)",
                }
              : { color: "#FFFFFF" }
          }
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={digitRollReadyRef.current ? secValue : "init-digit"}
              initial={{ y: reducedMotion ? 0 : 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: reducedMotion ? 0 : -14, opacity: 0 }}
              transition={{ duration: reducedMotion ? 0.12 : 0.26, ease: EASE_TICK }}
              className="inline-block"
            >
              {hydrated ? secValue : "--"}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      </div>
    );
  };

  const renderCountdownGrid = () => (
    <div
      data-testid="ny-countdown-grid"
      className={`grid w-full grid-cols-4 ${
        compact ? "max-w-[430px] gap-2" : "max-w-[460px] gap-2 sm:gap-3.5"
      }`}
    >
      {tileDefs.map((tile) => {
        const isSec = tile.key === "sec";
        const dimThis = isFinal && !isSec;
        const textVal = isSec ? "" : hydrated ? tile.value : "--";
        return (
          <motion.div
            key={tile.key}
            data-tile={tile.label}
            data-dimmed={dimThis ? "true" : "false"}
            animate={{
              opacity: dimThis ? 0.34 : 1,
              scale: isFinal ? (isSec ? 1.18 : 0.94) : 1,
            }}
            transition={{ duration: 0.32, ease: EASE_TICK }}
            className={`relative z-0 flex flex-col items-center overflow-visible rounded-2xl border backdrop-blur-xl ${
              isFinal && isSec
                ? "z-20 border-amber-300/80 bg-white/10"
                : "border-white/15 bg-white/8"
            } ${compact ? "px-1 py-2.5" : "px-1.5 py-3 sm:px-2 sm:py-4"}`}
            style={
              isFinal && isSec
                ? {
                    boxShadow:
                      "0 0 0 1.5px rgba(251, 146, 60, 0.35), 0 0 28px rgba(250, 204, 21, 0.38), 0 0 62px rgba(139, 92, 246, 0.36)",
                  }
                : {
                    backgroundImage:
                      "linear-gradient(180deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 100%)",
                    boxShadow: "0 10px 26px -14px rgba(0,0,0,0.65)",
                  }
            }
          >
            {/* Mechanical split-flap horizontal center crease */}
            <span
              aria-hidden="true"
              data-crease="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/45 shadow-[0_1px_0_rgba(255,255,255,0.08)]"
            />
            <div className="relative flex h-9 w-full items-center justify-center sm:h-11">
              {isSec ? (
                renderSecTileInner()
              ) : (
                <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-lg tabular-nums text-2xl font-bold text-white sm:text-4xl">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={digitRollReadyRef.current ? textVal : "init-digit"}
                      initial={{ y: reducedMotion ? 0 : 14, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: reducedMotion ? 0 : -14, opacity: 0 }}
                      transition={{
                        duration: reducedMotion ? 0.12 : 0.26,
                        ease: EASE_TICK,
                      }}
                      className="inline-block"
                    >
                      {textVal}
                    </motion.span>
                  </AnimatePresence>
                </div>
              )}
            </div>
            <span className="mt-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-slate-300/75 sm:text-[11px]">
              {tile.label}
            </span>
          </motion.div>
        );
      })}
    </div>
  );

  const yearBadge = (dimmed: boolean) => (
    <div
      data-testid="ny-year-badge"
      className={`flex items-center gap-3 sm:gap-4 ${dimmed ? "opacity-60" : "opacity-100"} transition-opacity duration-300`}
    >
      <span className="text-xl font-bold tracking-tight text-slate-300/70 sm:text-2xl">
        2026
      </span>
      <svg
        width="52"
        height="16"
        viewBox="0 0 52 16"
        fill="none"
        aria-hidden="true"
        data-testid="ny-dashed-arrow"
      >
        <line
          x1="2"
          y1="8"
          x2="45"
          y2="8"
          stroke="rgba(196,181,253,0.55)"
          strokeWidth="1.6"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        <path
          d="M41 3.2L47 8L41 12.8"
          stroke="rgba(196,181,253,0.75)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className="text-xl font-extrabold tracking-tight sm:text-2xl"
        style={{
          backgroundImage: "linear-gradient(90deg, #C4B5FD, #FEF08A, #FACC15)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          filter:
            "drop-shadow(0 0 14px rgba(250, 204, 21, 0.35)) drop-shadow(0 0 26px rgba(139, 92, 246, 0.28))",
        }}
      >
        2027
      </span>
    </div>
  );

  const shockwaveRings = shockwaves.map((id) => (
    <motion.div
      key={id}
      data-testid="ny-shockwave"
      aria-hidden="true"
      initial={{ scale: 0.2, opacity: 0.9 }}
      animate={{ scale: 3.4, opacity: 0 }}
      transition={{ duration: 0.9, ease: EASE_SHOCKWAVE }}
      className="pointer-events-none absolute top-1/2 left-1/2 -mt-[110px] -ml-[110px] h-[220px] w-[220px] rounded-full border-2 border-amber-300/70"
      style={{
        boxShadow:
          "0 0 40px rgba(253, 224, 71, 0.35), inset 0 0 30px rgba(196, 181, 253, 0.25)",
      }}
    />
  ));

  const yearFontStyle: CSSProperties = {
    fontSize: "clamp(4.5rem, 13vw, 8.5rem)",
    lineHeight: 1.05,
  };

  const shimmerKeyframes = (
    <style>{`
      @keyframes ny2027-shimmer {
        from { background-position: -200% center; }
        to { background-position: 200% center; }
      }
      .ny2027-shimmer {
        animation: ny2027-shimmer 3.6s linear infinite;
      }
      @media (prefers-reduced-motion: reduce) {
        .ny2027-shimmer { animation: none !important; background-position: 50% center; }
      }
    `}</style>
  );

  /* ------------------------------ Stage content ----------------------------- */

  const wordmarkStyle: CSSProperties = shimmerOn
    ? {
        ...SHIMMER_TEXT_STYLE,
        backgroundSize: "200% 100%",
        animation: reducedMotion
          ? "none"
          : "ny2027-shimmer 3.6s linear infinite",
      }
    : METALLIC_LAVENDER_STYLE;

  const stageContent = (
    <div className="pointer-events-none relative z-10 flex min-h-[460px] flex-1 flex-col items-center justify-center px-3.5 pt-16 pb-12 sm:px-6">
      {(phase === "countdown" || phase === "final-seconds") && (
        <motion.div
          key="phase-countdown-block"
          initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_TICK }}
          data-testid={
            phase === "final-seconds" ? "ny-final-seconds-state" : undefined
          }
          className="flex w-full flex-col items-center"
        >
          <div className="mb-6 sm:mb-7">{yearBadge(isFinal)}</div>
          {renderCountdownGrid()}
          <div className="mt-5 flex h-5 items-center justify-center">
            {isFinal && (
              <p
                data-testid="ny-final-caption"
                className="font-mono text-[11px] font-semibold tracking-[0.24em] text-amber-200/85 uppercase sm:text-xs"
              >
                Midnight in {demoSec}
              </p>
            )}
          </div>
        </motion.div>
      )}

      {isFlipOrAfter && (
        <div
          data-testid={
            phase === "celebrated" ? "ny-celebrated-state" : "ny-flipping-state"
          }
          className="relative flex w-full flex-col items-center text-center"
        >
          <div className="relative flex items-center justify-center">
            {/* Shockwaves radiate from the exact center of 2027 */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              {shockwaveRings}
            </div>
            {shimmerOn && !reducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-40 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/15 blur-3xl"
              />
            )}

            {/* Persistent 2027 stage: never unmounts between flip and celebrated */}
            <div
              data-testid="ny-flip-wordmark"
              data-shimmering={shimmerOn ? "true" : "false"}
              className="relative z-10 font-extrabold tracking-tight select-none tabular-nums"
              style={{
                ...yearFontStyle,
                filter: shimmerOn
                  ? "drop-shadow(0 6px 30px rgba(250, 204, 21, 0.26)) drop-shadow(0 0 52px rgba(167, 139, 250, 0.22))"
                  : "drop-shadow(0 0 26px rgba(196, 181, 253, 0.18))",
              }}
            >
              {/* Invisible sizer keeps exact 2027 box metrics at all times */}
              <span aria-hidden="true" className="invisible block">
                2027
              </span>

              {shimmerOn ? (
                <span
                  data-testid="ny-shimmer-year"
                  className={`absolute inset-0 flex items-center justify-center ${
                    reducedMotion ? "" : "ny2027-shimmer"
                  }`}
                  style={wordmarkStyle}
                >
                  2027
                </span>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span
                    className="inline-block"
                    style={METALLIC_LAVENDER_STYLE}
                  >
                    202
                  </span>
                  <span
                    className="relative inline-block text-center"
                    style={{
                      perspective: "700px",
                      transformStyle: "preserve-3d",
                    }}
                    data-testid="ny-flip-digit-slot"
                  >
                    {/* Tabular-nums sizing ghost matches 6 and 7 advance width exactly */}
                    <span
                      aria-hidden="true"
                      className="invisible inline-block"
                      style={METALLIC_LAVENDER_STYLE}
                    >
                      7
                    </span>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={flippingDigit}
                        data-flip-digit={flippingDigit}
                        initial={
                          flippingDigit === "7"
                            ? {
                                y: 78,
                                rotateX: -65,
                                scale: 0.88,
                                opacity: 0,
                                filter: "blur(0px)",
                              }
                            : { y: 0, rotateX: 0, opacity: 1 }
                        }
                        animate={{
                          y: 0,
                          rotateX: 0,
                          scale: 1,
                          opacity: 1,
                          filter: "blur(0px)",
                        }}
                        exit={{
                          y: -72,
                          rotateX: 65,
                          opacity: 0,
                          filter: "blur(4px)",
                        }}
                        transition={
                          flippingDigit === "7"
                            ? { type: "spring", stiffness: 280, damping: 18 }
                            : { duration: 0.45, ease: EASE_FLIP_EXIT }
                        }
                        className="absolute inset-0 flex items-center justify-center"
                        style={{
                          ...METALLIC_LAVENDER_STYLE,
                          transformStyle: "preserve-3d",
                        }}
                      >
                        {flippingDigit}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Below-wordmark slot: flip caption crossfades into frosted greeting card */}
          <div className="relative mt-3 flex min-h-[108px] w-full items-start justify-center">
            {phase === "flipping" && (
              <p className="mt-4 font-mono text-xs tracking-[0.24em] text-indigo-200/65 uppercase">
                2026 → 2027
              </p>
            )}
            {phase === "celebrated" && (
              <motion.div
                initial={
                  reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.5,
                  delay: reducedMotion ? 0 : 0.05,
                  ease: EASE_TICK,
                }}
                className="relative z-10 rounded-3xl border border-white/12 bg-white/[0.07] px-5 py-3.5 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.7)] backdrop-blur-md sm:px-8 sm:py-4"
              >
                <p
                  data-testid="ny-greeting"
                  className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
                  style={{
                    textShadow: "0 2px 24px rgba(167, 139, 250, 0.35)",
                  }}
                >
                  Happy New Year
                </p>
                <p
                  data-testid="ny-greeting-subtitle"
                  className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed font-medium text-slate-300/80 sm:text-[13px]"
                >
                  Wishing you bold builds, clean deploys, and bright moments ahead.
                </p>
              </motion.div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  /* ------------------------------ Stage window ------------------------------ */

  const stageCard = (
    <div
      ref={stageRef}
      data-testid="ny-stage"
      data-phase={phase}
      data-mode={mode}
      data-sec={isFinal ? demoSec : undefined}
      data-reduced-motion={reducedMotion ? "true" : "false"}
      onPointerDown={handleStagePointerDown}
      className="relative flex min-h-[460px] w-full cursor-crosshair flex-col overflow-hidden rounded-3xl border border-white/15"
      style={{
        background: SKY_GRADIENT,
        boxShadow:
          "0 28px 70px -24px rgba(67, 56, 202, 0.38), 0 12px 32px -16px rgba(30, 27, 75, 0.28), 0 1px 2px rgba(255,255,255,0.12) inset",
        colorScheme: "dark",
      }}
    >
      <canvas
        ref={canvasRef}
        data-testid="ny-canvas"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Top frosted status pill */}
      <div className="pointer-events-none absolute inset-x-0 top-4 z-20 flex justify-center sm:top-5">
        <div
          data-testid="ny-status-pill"
          data-status-label={statusLabel}
          className="flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur-md sm:text-[13px]"
        >
          <span className="relative flex h-2.5 w-2.5 items-center justify-center">
            <motion.span
              aria-hidden="true"
              data-status-dot={statusLabel}
              animate={
                reducedMotion
                  ? { scale: 1, opacity: 0.85 }
                  : { scale: [1, 1.5, 1], opacity: [1, 0.55, 1] }
              }
              transition={{
                duration: statusDotDuration,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute inset-0 rounded-full"
              style={{
                backgroundColor: statusDotColor,
                boxShadow:
                  phase === "final-seconds"
                    ? "0 0 12px 2px rgba(250, 204, 21, 0.65)"
                    : phase === "countdown"
                      ? "0 0 10px 2px rgba(139, 92, 246, 0.65)"
                      : "0 0 10px 2px rgba(52, 211, 153, 0.55), 0 0 0 2px rgba(250, 204, 21, 0.25)",
              }}
            />
            <span
              aria-hidden="true"
              className="relative h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: statusDotColor }}
            />
          </span>
          {isFlipOrAfter && (
            <Sparkles
              size={12}
              aria-hidden="true"
              className="text-amber-300 drop-shadow-[0_0_6px_rgba(250,204,21,0.7)]"
            />
          )}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={statusLabel}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="block whitespace-nowrap"
            >
              {statusLabel}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      {stageContent}

      {/* Bottom-left interactive hint & bottom-right target meta */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3.5 z-20 flex items-end justify-between px-4 sm:px-5">
        <div
          data-testid="ny-sky-hint"
          className="flex items-center gap-1.5 text-[11px] font-medium text-white/50"
        >
          <MousePointerClick size={12} className="text-amber-300/70" aria-hidden="true" />
          <span>Click anywhere in the sky to launch fireworks</span>
        </div>
        <span className="hidden font-mono text-[10px] tracking-wider text-white/35 sm:block">
          JAN 1, 2027 · 00:00
        </span>
      </div>
    </div>
  );

  /* --------------------------- Frosted control dock ------------------------- */

  const controlBtnBase = compact
    ? "px-3 py-1.5 text-xs"
    : "px-3.5 py-2 text-xs sm:px-4 sm:text-[13px]";

  const controlDock = (
    <div
      data-testid="ny-control-dock"
      className={`relative z-20 mx-auto flex flex-wrap items-center justify-center gap-1.5 rounded-[26px] border border-white/80 bg-white/75 shadow-[0_14px_34px_-14px_rgba(96,93,255,0.28),0_2px_8px_rgba(15,23,42,0.05)] backdrop-blur-xl sm:rounded-full ${
        compact ? "mt-3 gap-1 p-1.5" : "mt-4 p-1.5 sm:mt-5 sm:gap-2 sm:p-2"
      }`}
    >
      <button
        type="button"
        onClick={startLiveTimer}
        aria-pressed={mode === "live"}
        data-control="live"
        data-active={mode === "live" ? "true" : "false"}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full font-semibold transition-all ${controlBtnBase} ${
          mode === "live"
            ? "bg-[#6D28D9] text-white shadow-[0_4px_14px_rgba(109,40,217,0.35)]"
            : "text-slate-700 hover:bg-violet-50 hover:text-[#6D28D9]"
        }`}
      >
        <Clock size={13} aria-hidden="true" />
        Live timer
      </button>

      <button
        type="button"
        onClick={startDemo5s}
        aria-pressed={mode === "demo5s"}
        data-control="demo5s"
        data-active={mode === "demo5s" ? "true" : "false"}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full font-semibold transition-all ${controlBtnBase} ${
          mode === "demo5s"
            ? "bg-[#6D28D9] text-white shadow-[0_4px_14px_rgba(109,40,217,0.35)]"
            : "text-slate-700 hover:bg-violet-50 hover:text-[#6D28D9]"
        }`}
      >
        <Sparkles size={13} aria-hidden="true" />
        5s demo
      </button>

      <button
        type="button"
        onClick={handleLaunch2027}
        aria-pressed={mode === "launch" && isFlipOrAfter}
        data-control="launch"
        data-active={mode === "launch" && isFlipOrAfter ? "true" : "false"}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full font-semibold text-white transition-all ${controlBtnBase} ${
          mode === "launch" && isFlipOrAfter
            ? "bg-gradient-to-r from-[#7C3AED] via-[#9333EA] to-[#D97706] shadow-[0_6px_20px_rgba(217,119,6,0.4)] ring-2 ring-amber-300/60"
            : "bg-gradient-to-r from-[#7C3AED] via-[#9333EA] to-[#D97706] shadow-[0_4px_14px_rgba(124,58,237,0.3)] hover:brightness-105"
        }`}
      >
        <PartyPopper size={13} aria-hidden="true" />
        Launch 2027
      </button>

      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={soundOn}
        title={soundOn ? "Sound on" : "Sound muted"}
        data-control="sound"
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full font-semibold transition-all ${controlBtnBase} ${
          soundOn
            ? "bg-amber-100 text-amber-800 ring-1 ring-amber-300/70"
            : "text-slate-700 hover:bg-violet-50 hover:text-[#6D28D9]"
        }`}
      >
        {soundOn ? (
          <Volume2 size={13} aria-hidden="true" />
        ) : (
          <VolumeX size={13} aria-hidden="true" />
        )}
        Sound
      </button>

      <button
        type="button"
        onClick={handleReplay}
        data-control="replay"
        aria-label="Replay"
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full font-semibold text-slate-700 transition-all ${controlBtnBase} hover:bg-violet-50 hover:text-[#6D28D9]`}
      >
        <RotateCcw size={13} aria-hidden="true" />
        Replay
      </button>
    </div>
  );

  /* ------------------------ Compact (gallery card frame) -------------------- */

  const compactOuterRef = useRef<HTMLDivElement>(null);
  const compactInnerRef = useRef<HTMLDivElement>(null);
  const [compactMetrics, setCompactMetrics] = useState({
    cw: 480,
    ch: 360,
    natH: 590,
  });

  useIsomorphicLayoutEffect(() => {
    if (!compact) return;
    const outer = compactOuterRef.current;
    const inner = compactInnerRef.current;
    if (!outer || !inner) return;
    const read = () => {
      const rect = outer.getBoundingClientRect();
      setCompactMetrics({
        cw: rect.width || 480,
        ch: rect.height || 360,
        natH: inner.offsetHeight || 590,
      });
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(outer);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [compact]);

  if (compact) {
    const baseWidth = 600;
    const naturalHeight = compactMetrics.natH || 590;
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
        ref={compactOuterRef}
        data-testid="ny-compact-root"
        data-phase={phase}
        data-mode={mode}
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
      >
        {shimmerKeyframes}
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
            {stageCard}
            {controlDock}
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------ Standalone -------------------------------- */

  return (
    <div
      data-testid="ny-demo-root"
      data-phase={phase}
      data-mode={mode}
      data-reduced-motion={reducedMotion ? "true" : "false"}
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-3 py-14 sm:px-6 sm:py-12"
      style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
    >
      {shimmerKeyframes}

      <div className="relative z-10 mb-6 w-full text-center sm:mb-7">
        <p
          data-testid="ny-eyebrow"
          className="text-[10px] font-bold tracking-[0.3em] text-[#6D28D9] uppercase sm:text-[11px]"
        >
          SEASONAL · CELEBRATION
        </p>
        <h1
          data-testid="ny-title"
          className="mt-2 bg-clip-text text-[32px] leading-tight font-extrabold tracking-tight text-transparent sm:text-5xl"
          style={{
            backgroundImage:
              "linear-gradient(90deg, #6D28D9 0%, #9333EA 32%, #D97706 72%, #F59E0B 100%)",
            WebkitBackgroundClip: "text",
          }}
        >
          New Year 2027
        </h1>
        <p
          data-testid="ny-subtitle"
          className="mt-2.5 text-[11px] whitespace-nowrap text-slate-600 min-[380px]:text-xs sm:text-[15px]"
        >
          From 2026 to 2027 with live countdown, digit flip, and fireworks.
        </p>
      </div>

      <div className="relative z-10 w-full max-w-[720px]">
        {stageCard}
        {controlDock}
      </div>
    </div>
  );
}
