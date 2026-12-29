"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Keyboard, Pause, Play, RotateCcw } from "lucide-react";

export type InputmodeValue =
  | "text"
  | "email"
  | "url"
  | "tel"
  | "numeric"
  | "decimal"
  | "search"
  | "none";

export type HtmlInputmodeDemoProps = {
  onStatusChange?: (status: string) => void;
  compact?: boolean;
  autoPlay?: boolean;
};

type RowSpec = {
  label: string;
  inputmode: InputmodeValue;
  placeholder: string;
  demoValue: string;
  caption: string;
};

const ROWS: RowSpec[] = [
  {
    label: "Name",
    inputmode: "text",
    placeholder: "Your name",
    demoValue: "AungPyaeSone",
    caption: "standard keyboard",
  },
  {
    label: "Email",
    inputmode: "email",
    placeholder: "you@example.com",
    demoValue: "aungpyaesone@ucsy.edu.mm",
    caption: "adds @ and .",
  },
  {
    label: "Website",
    inputmode: "url",
    placeholder: "your-site.com",
    demoValue: "example.com",
    caption: "adds / and .com",
  },
  {
    label: "Phone",
    inputmode: "tel",
    placeholder: "Your number",
    demoValue: "09674000113",
    caption: "phone pad with +*#",
  },
  {
    label: "Code",
    inputmode: "numeric",
    placeholder: "6-digit code",
    demoValue: "246810",
    caption: "digits only",
  },
  {
    label: "Price",
    inputmode: "decimal",
    placeholder: "0.00",
    demoValue: "19.99",
    caption: "digits + decimal point .",
  },
  {
    label: "Search",
    inputmode: "search",
    placeholder: "Search docs",
    demoValue: "flexbox",
    caption: "Enter becomes search",
  },
  {
    label: "Keypad",
    inputmode: "none",
    placeholder: "PIN",
    demoValue: "2580",
    caption: "no keyboard",
  },
];

// ~2.0s per row for steps 1–7, slightly longer hold on step 8 (+550ms wrap tail = ~19.0s full cycle)
const STEP_DURATIONS_MS = [2200, 2350, 2100, 2100, 1950, 1900, 2000, 3850];
const WRAP_TAIL_MS = 550;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* Subtle hexagonal lattice tile on the #F5F4FD canvas */
const HEX_PATTERN_BG = {
  backgroundColor: "#F5F4FD",
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='49' viewBox='0 0 28 49'%3E%3Cpath fill='%235B5CE6' fill-opacity='0.06' d='M13.99 9.25l13 7.5v15l-13 7.5L1 31.75v-15l12.99-7.5zM3 17.9v12.7l10.99 6.34 11-6.35V17.9l-11-6.34L3 17.9zM0 15l12.98-7.5V0h-2v6.35L0 12.69V15zm0 18.5L12.98 41v8h-2v-6.85L0 35.81v-2.31zM15 0v7.5L27.99 15H28v-2.31h-.01L17 6.35V0h-2zm0 49v-8l12.99-7.5H28v2.31h-.01L17 42.15V49h-2z'/%3E%3C/svg%3E\")",
};

type KeyKind =
  | "char"
  | "space"
  | "backspace"
  | "shift"
  | "noop"
  | "enter"
  | "search"
  | "clear"
  | "ok"
  | "ghost";

type KeyDef = {
  id: string;
  label: string;
  sub?: string;
  kind: KeyKind;
  value?: string;
  accent?: boolean;
  solid?: boolean;
  flex?: number;
};

const letterKey = (ch: string): KeyDef => ({
  id: ch,
  label: ch,
  kind: "char",
  value: ch,
});

const BACKSPACE_KEY: KeyDef = {
  id: "backspace",
  label: "⌫",
  kind: "backspace",
};

const SHIFT_KEY: KeyDef = { id: "shift", label: "⇧", kind: "shift", flex: 1.45 };
const SWITCH_KEY: KeyDef = { id: "123", label: "123", kind: "noop", flex: 1.4 };

function buildQWERTY(mode: InputmodeValue): KeyDef[][] {
  const row1 = "qwertyuiop".split("").map(letterKey);
  const row2 = "asdfghjkl".split("").map(letterKey);
  const row3: KeyDef[] = [
    SHIFT_KEY,
    ..."zxcvbnm".split("").map(letterKey),
    { ...BACKSPACE_KEY, flex: 1.45 },
  ];

  let row4: KeyDef[];
  if (mode === "email") {
    row4 = [
      { ...SWITCH_KEY, flex: 1.2 },
      { id: "@", label: "@", kind: "char", value: "@", accent: true, flex: 1.1 },
      { id: "space", label: "space", kind: "space", flex: 3.5 },
      { id: ".", label: ".", kind: "char", value: ".", accent: true, flex: 1.1 },
      { id: "enter", label: "↵", kind: "enter", flex: 1.2 },
    ];
  } else if (mode === "url") {
    row4 = [
      { ...SWITCH_KEY, flex: 1.2 },
      { id: ".", label: ".", kind: "char", value: ".", flex: 1 },
      { id: "/", label: "/", kind: "char", value: "/", accent: true, flex: 1.25 },
      {
        id: ".com",
        label: ".com",
        kind: "char",
        value: ".com",
        accent: true,
        flex: 1.8,
      },
      { id: "enter", label: "↵", kind: "enter", flex: 1.2 },
    ];
  } else if (mode === "search") {
    row4 = [
      SWITCH_KEY,
      { id: "space", label: "space", kind: "space", flex: 4.2 },
      {
        id: "search",
        label: "search",
        kind: "search",
        accent: true,
        flex: 2.2,
      },
    ];
  } else {
    row4 = [
      SWITCH_KEY,
      { id: "space", label: "space", kind: "space", flex: 5 },
      { id: "enter", label: "↵", kind: "enter", flex: 1.4 },
    ];
  }

  return [row1, row2, row3, row4];
}

const PHONE_SUBS: Record<string, string> = {
  "1": "",
  "2": "ABC",
  "3": "DEF",
  "4": "GHI",
  "5": "JKL",
  "6": "MNO",
  "7": "PQRS",
  "8": "TUV",
  "9": "WXYZ",
  "0": "+",
};

function buildPadRows(mode: "tel" | "numeric" | "decimal"): KeyDef[][] {
  const digit = (d: string): KeyDef => ({
    id: d,
    label: d,
    sub: mode === "tel" ? PHONE_SUBS[d] || undefined : undefined,
    kind: "char",
    value: d,
  });
  const rows: KeyDef[][] = [
    [digit("1"), digit("2"), digit("3")],
    [digit("4"), digit("5"), digit("6")],
    [digit("7"), digit("8"), digit("9")],
  ];
  const bottomLeft: KeyDef =
    mode === "tel"
      ? {
          id: "+*#",
          label: "+*#",
          kind: "char",
          value: "+",
          accent: true,
        }
      : mode === "decimal"
        ? { id: ".", label: ".", kind: "char", value: ".", accent: true }
        : { id: "ghost", label: "", kind: "ghost" };
  return [...rows, [bottomLeft, digit("0"), { ...BACKSPACE_KEY, flex: 1 }]];
}

function buildNonePadKeys(): KeyDef[] {
  const keys: KeyDef[] = [];
  for (let d = 1; d <= 9; d++) {
    keys.push({ id: String(d), label: String(d), kind: "char", value: String(d) });
  }
  keys.push({ id: "clear", label: "C", kind: "clear" });
  keys.push({ id: "0", label: "0", kind: "char", value: "0" });
  keys.push({ id: "ok", label: "OK", kind: "ok", solid: true });
  return keys;
}

function keyIdForTypedChar(ch: string): string {
  if (ch === " ") return "space";
  if (ch === "+") return "+*#";
  return ch.toLowerCase();
}

type VirtualKeyProps = {
  def: KeyDef;
  pressed: boolean;
  onTrigger: (def: KeyDef) => void;
  letterUppercase?: boolean;
  pillShape?: boolean;
};

function VirtualKey({
  def,
  pressed,
  onTrigger,
  letterUppercase = false,
  pillShape = false,
}: VirtualKeyProps) {
  if (def.kind === "ghost") {
    return (
      <div
        aria-hidden="true"
        className={`h-full w-full border border-dashed border-slate-300/90 bg-slate-100/50 ${pillShape ? "rounded-full" : "rounded-xl"}`}
      />
    );
  }

  const displayLabel =
    letterUppercase && def.kind === "char" && def.label.length === 1
      ? def.label.toUpperCase()
      : def.label;

  const restBg = def.solid ? "#5B5CE6" : def.accent ? "#EAE9FF" : "#FFFFFF";
  const restColor = def.solid ? "#FFFFFF" : def.accent ? "#4F46E5" : "#1E293B";
  const restBorder = def.solid
    ? "#5B5CE6"
    : def.accent
      ? "#D6D5FF"
      : "#E2E8F0";

  return (
    <div
      className="h-full min-w-0"
      style={{ flex: def.flex !== undefined ? `${def.flex} 1 0%` : "1 1 0%" }}
    >
      <motion.div
        className="h-full w-full"
        initial={def.accent ? { scale: 0.94 } : false}
        animate={def.accent ? { scale: [0.94, 1.04, 1] } : { scale: 1 }}
        transition={{ type: "spring", stiffness: 460, damping: 28 }}
      >
        <motion.button
          type="button"
          data-key={def.id}
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => onTrigger(def)}
          animate={{
            backgroundColor: pressed ? "#5B5CE6" : restBg,
            color: pressed ? "#FFFFFF" : restColor,
            borderColor: pressed ? "#5B5CE6" : restBorder,
            scale: pressed ? 0.94 : 1,
          }}
          transition={
            pressed
              ? { duration: 0.05, ease: "easeOut" }
              : { duration: 0.24, ease: "easeOut" }
          }
          className={`flex h-full w-full cursor-pointer flex-col items-center justify-center border font-semibold select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60 ${pillShape ? "rounded-full" : "rounded-xl"} ${
            !pressed ? "shadow-[0_1.5px_0_rgba(15,23,42,0.06)]" : "shadow-none"
          }`}
          style={{ touchAction: "manipulation" }}
          aria-label={
            def.kind === "backspace"
              ? "Backspace"
              : def.kind === "shift"
                ? "Shift"
                : undefined
          }
        >
          <span
            className={`leading-none ${pillShape || def.label.length > 2 ? "text-[11px] sm:text-xs" : "text-xs sm:text-[13px]"}`}
          >
            {displayLabel}
          </span>
          {def.sub ? (
            <span className="mt-0.5 text-[8px] leading-none opacity-60">
              {def.sub}
            </span>
          ) : null}
        </motion.button>
      </motion.div>
    </div>
  );
}

export default function HtmlInputmodeDemo({
  onStatusChange,
  compact = false,
  autoPlay = true,
}: HtmlInputmodeDemoProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [values, setValues] = useState<string[]>(() => ROWS.map(() => ""));
  const valuesRef = useRef<string[]>(values);
  const lastVirtualEditRef = useRef<{ value: string; caret: number } | null>(null);
  const pendingCaretRef = useRef<number | null>(null);
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;
  const shiftRef = useRef(false);
  const [tourState, setTourState] = useState<"auto" | "paused" | "manual">(
    autoPlay ? "auto" : "paused",
  );
  const [runId, setRunId] = useState(0);
  const [shift, setShift] = useState(false);
  const [presses, setPresses] = useState<{ id: number; keyId: string }[]>([]);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const pressSeqRef = useRef(0);
  const flashTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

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
  }, [tourState, onStatusChange]);

  useEffect(() => {
    const timers = flashTimersRef.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
    };
  }, []);

  const commitValues = useCallback((next: string[]) => {
    valuesRef.current = next;
    setValues(next);
  }, []);

  // Keep DOM caret synced once after each virtual-key edit commits to the controlled input
  useEffect(() => {
    const input = inputRefs.current[activeIndex];
    if (
      input &&
      document.activeElement === input &&
      pendingCaretRef.current !== null &&
      input.value === values[activeIndex]
    ) {
      const pos = Math.min(pendingCaretRef.current, input.value.length);
      pendingCaretRef.current = null;
      try {
        input.setSelectionRange(pos, pos);
      } catch {
        // ignore unsupported selection types
      }
    }
  }, [values, activeIndex]);

  const flashKey = useCallback((keyId: string) => {
    const id = ++pressSeqRef.current;
    setPresses((prev) => [...prev, { id, keyId }]);
    const timer = setTimeout(() => {
      setPresses((prev) => prev.filter((p) => p.id !== id));
      flashTimersRef.current.delete(timer);
    }, 210);
    flashTimersRef.current.add(timer);
  }, []);

  const pressedSet = useMemo(
    () => new Set(presses.map((p) => p.keyId)),
    [presses],
  );

  const autoTypeChar = useCallback(
    (ch: string, rowIndex: number) => {
      flashKey(keyIdForTypedChar(ch));
      const next = [...valuesRef.current];
      next[rowIndex] = (next[rowIndex] ?? "") + ch;
      commitValues(next);
      if (rowIndex === activeIndexRef.current) {
        pendingCaretRef.current = next[rowIndex].length;
      }
    },
    [flashKey, commitValues],
  );

  /* Auto-tour choreography (~19s loop; cancelled immediately on manual interaction) */
  useEffect(() => {
    if (tourState !== "auto") return;

    const row = ROWS[activeIndex];
    const target = row.demoValue;
    const duration = STEP_DURATIONS_MS[activeIndex];
    const startDelay = 250;
    const reserveTail =
      row.inputmode === "search"
        ? 720
        : activeIndex === 7
          ? 2100
          : 420;
    const typeWindow = Math.max(450, duration - startDelay - reserveTail);
    const interval =
      target.length > 1 ? Math.min(105, typeWindow / (target.length - 1)) : 0;

    const timers: ReturnType<typeof setTimeout>[] = [];

      // Start this row's segment from an empty input so typing is visible
    if (valuesRef.current[activeIndex] !== "") {
      const next = [...valuesRef.current];
      next[activeIndex] = "";
      commitValues(next);
    }
    pendingCaretRef.current = 0;
    lastVirtualEditRef.current = null;
    shiftRef.current = false;
    setShift(false);

    target.split("").forEach((ch, idx) => {
      timers.push(
        setTimeout(
          () => autoTypeChar(ch, activeIndex),
          startDelay + idx * interval,
        ),
      );
    });

    if (row.inputmode === "search") {
      timers.push(
        setTimeout(() => {
          flashKey("search");
        }, startDelay + (target.length - 1) * interval + 360),
      );
    }

    if (row.inputmode === "none") {
      timers.push(
        setTimeout(() => {
          flashKey("ok");
        }, 1650),
      );
    }

    const advanceDelay =
      duration + (activeIndex === ROWS.length - 1 ? WRAP_TAIL_MS : 0);
    timers.push(
      setTimeout(() => {
        setActiveIndex((i) => (i + 1) % ROWS.length);
      }, advanceDelay),
    );

    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [activeIndex, tourState, runId, autoTypeChar, flashKey, commitValues]);

  const selectManualRow = (index: number, focusInput: boolean) => {
    setTourState("manual");
    activeIndexRef.current = index;
    setActiveIndex(index);
    if (focusInput) {
      const input = inputRefs.current[index];
      if (input) {
        input.focus({ preventScroll: true });
        const endPos = (valuesRef.current[index] ?? "").length;
        pendingCaretRef.current = endPos;
        lastVirtualEditRef.current = null;
        try {
          input.setSelectionRange(endPos, endPos);
        } catch {
          // ignore
        }
      }
    }
  };

  const handleVirtualKey = (def: KeyDef) => {
    if (tourState === "auto") setTourState("manual");
    flashKey(def.id);

    if (def.kind === "shift") {
      const nextShift = !shiftRef.current;
      shiftRef.current = nextShift;
      setShift(nextShift);
      return;
    }
    if (
      def.kind === "noop" ||
      def.kind === "enter" ||
      def.kind === "search" ||
      def.kind === "ok"
    ) {
      return;
    }

    const rowIndex = activeIndexRef.current;
    const input = inputRefs.current[rowIndex];
    const current = valuesRef.current[rowIndex] ?? "";
    const focused = input && document.activeElement === input;
    let start = current.length;
    if (focused) {
      if (input.value !== current && lastVirtualEditRef.current) {
        start = Math.min(lastVirtualEditRef.current.caret, current.length);
      } else if (input.selectionStart !== null) {
        start = Math.min(input.selectionStart, current.length);
      }
    }
    start = Math.min(Math.max(0, start), current.length);
    const end = start;

    const commitEdit = (nextValue: string, nextCaret: number) => {
      const next = [...valuesRef.current];
      next[rowIndex] = nextValue;
      lastVirtualEditRef.current = { value: nextValue, caret: nextCaret };
      pendingCaretRef.current = nextCaret;
      commitValues(next);
    };

    if (def.kind === "backspace") {
      if (start === 0 && current.length === 0) return;
      const next = current.slice(0, start - 1) + current.slice(end);
      commitEdit(next, start - 1);
      return;
    }

    if (def.kind === "clear") {
      commitEdit("", 0);
      return;
    }

    const rawInsert =
      def.kind === "space"
        ? " "
        : def.value !== undefined
          ? def.value
          : def.label;
    const insert =
      shiftRef.current && rawInsert.length === 1 && /[a-z]/i.test(rawInsert)
        ? rawInsert.toUpperCase()
        : rawInsert;
    if (shiftRef.current) {
      shiftRef.current = false;
      setShift(false);
    }

    const next = current.slice(0, start) + insert + current.slice(end);
    commitEdit(next, start + insert.length);
  };

  const replayTour = () => {
    commitValues(ROWS.map(() => ""));
    pendingCaretRef.current = 0;
    lastVirtualEditRef.current = null;
    activeIndexRef.current = 0;
    setActiveIndex(0);
    shiftRef.current = false;
    setShift(false);
    setTourState("auto");
    setRunId((r) => r + 1);
  };

  const toggleAutoPlay = () => {
    if (tourState === "auto") {
      setTourState("paused");
    } else {
      setTourState("auto");
      setRunId((r) => r + 1);
    }
  };

  const activeRow = ROWS[activeIndex];
  const pressedFor = (id: string) => pressedSet.has(id);

  /* ---------------------------------- Card --------------------------------- */

  const cardBody = (
    <div
      className={`w-full rounded-3xl border border-indigo-100/80 bg-white text-slate-900 ${
        compact ? "" : "max-w-[700px]"
      }`}
      style={{
        boxShadow:
          "0 24px 64px -20px rgba(91, 92, 230, 0.22), 0 8px 24px -12px rgba(91, 92, 230, 0.12), 0 1px 2px rgba(91, 92, 230, 0.05)",
        colorScheme: "light",
      }}
    >
      {/* 1. Top status bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5 sm:px-5 sm:py-3">
        <div className="flex min-w-0 items-center rounded-xl border border-indigo-100 bg-[#F3F2FD] px-2.5 py-1.5 font-mono text-[11px] sm:px-3 sm:text-[13px]">
          <span className="whitespace-nowrap">
            <span className="text-slate-400">{"<"}</span>
            <span className="font-semibold text-purple-600">input</span>
            <span>{" "}</span>
            <span className="text-indigo-600">inputmode</span>
            <span className="text-slate-400">=</span>
            <span className="text-purple-500">&quot;</span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={activeRow.inputmode}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="inline-block font-semibold text-[#5B5CE6]"
              >
                {activeRow.inputmode}
              </motion.span>
            </AnimatePresence>
            <span className="text-purple-500">&quot;</span>
            <span className="text-slate-400">{">"}</span>
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={replayTour}
            aria-label="Replay auto tour"
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-indigo-100 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition-colors hover:border-indigo-200 hover:text-[#5B5CE6] sm:text-xs"
          >
            <RotateCcw size={12} />
            <span className="hidden sm:inline">Replay</span>
          </button>

          <button
            type="button"
            onClick={toggleAutoPlay}
            aria-label={tourState === "auto" ? "Pause auto-play" : "Start auto-play"}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition-colors sm:text-xs ${
              tourState === "auto"
                ? "border-indigo-200 bg-indigo-50 text-[#5B5CE6]"
                : "border-indigo-100 bg-white text-slate-600 hover:border-indigo-200 hover:text-[#5B5CE6]"
            }`}
          >
            {tourState === "auto" ? (
              <Pause size={12} />
            ) : (
              <Play size={12} className="fill-current" />
            )}
            <span>{tourState === "auto" ? "Pause" : "Auto-play"}</span>
          </button>

          <div className="min-w-[58px] rounded-full bg-[#5B5CE6] px-3 py-1.5 text-center font-mono text-[11px] font-bold text-white shadow-[0_4px_12px_rgba(91,92,230,0.3)] sm:text-xs">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={activeIndex}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="block"
              >
                {activeIndex + 1} / {ROWS.length}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* 2. 8 interactive form rows */}
      <div className="space-y-1.5 px-3 py-3 sm:space-y-2 sm:px-5">
        {ROWS.map((row, i) => {
          const isActive = i === activeIndex;
          return (
            <div
              key={row.inputmode}
              onClick={() => selectManualRow(i, true)}
              className="grid cursor-text grid-cols-[58px_minmax(0,1fr)_128px] items-center gap-1.5 sm:grid-cols-[88px_minmax(0,1fr)_166px] sm:gap-3"
            >
              <label
                htmlFor={`im-row-${row.inputmode}`}
                className={`truncate text-xs font-bold sm:text-[13px] ${
                  isActive ? "text-slate-900" : "text-slate-700"
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  selectManualRow(i, true);
                }}
              >
                {row.label}
              </label>

              <motion.div
                animate={{
                  borderColor: isActive ? "#5B5CE6" : "#E2E8F0",
                  boxShadow: isActive
                    ? "0 0 0 3px rgba(91, 92, 230, 0.14)"
                    : "0 0 0 0px rgba(91, 92, 230, 0)",
                  backgroundColor: isActive ? "#FCFCFF" : "#FFFFFF",
                }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="flex h-[38px] items-center rounded-xl border px-2.5 sm:px-3"
              >
                <input
                  ref={(el) => {
                    inputRefs.current[i] = el;
                  }}
                  id={`im-row-${row.inputmode}`}
                  type="text"
                  inputMode={row.inputmode}
                  value={values[i]}
                  placeholder={row.placeholder}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  onFocus={() => selectManualRow(i, false)}
                  onChange={(e) => {
                    setTourState("manual");
                    pendingCaretRef.current = null;
                    lastVirtualEditRef.current = null;
                    const next = [...valuesRef.current];
                    next[i] = e.target.value;
                    commitValues(next);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace") flashKey("backspace");
                    else if (e.key === "Enter")
                      flashKey(row.inputmode === "search" ? "search" : "enter");
                    else if (e.key.length === 1)
                      flashKey(keyIdForTypedChar(e.key));
                  }}
                  className="w-full min-w-0 bg-transparent text-xs font-medium text-slate-800 outline-none placeholder:text-slate-400 sm:text-[13px]"
                  style={{ caretColor: "#5B5CE6" }}
                />
              </motion.div>

              <motion.span
                animate={{
                  backgroundColor: isActive ? "#ECEBFF" : "#F8FAFC",
                  borderColor: isActive ? "#C7C9FF" : "#E2E8F0",
                  color: isActive ? "#4338CA" : "#64748B",
                }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="truncate rounded-lg border px-1.5 py-1.5 text-center font-mono text-[9.5px] font-semibold sm:px-2 sm:text-[11px]"
              >
                inputmode=&quot;{row.inputmode}&quot;
              </motion.span>
            </div>
          );
        })}
      </div>

      {/* 3. Virtual keyboard tray with floating caption pill */}
      <div className="px-3 pt-1 pb-3.5 sm:px-5 sm:pb-4">
        <div className="mb-2 flex justify-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-[#F3F2FD] px-3 py-1 text-[11px] font-semibold text-[#4F46E5] shadow-[0_2px_6px_rgba(91,92,230,0.06)]">
            <Keyboard size={12} className="text-[#5B5CE6]" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={activeRow.caption}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="inline-block"
              >
                {activeRow.caption}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        <div className="h-[176px] rounded-2xl border border-indigo-100/80 bg-[#F1F0FA] p-2 sm:p-2.5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeRow.inputmode}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="h-full w-full"
            >
              {activeRow.inputmode === "tel" ||
              activeRow.inputmode === "numeric" ||
              activeRow.inputmode === "decimal" ? (
                <div className="mx-auto grid h-full w-full max-w-[290px] grid-cols-3 grid-rows-4 gap-1.5 sm:gap-2">
                  {buildPadRows(activeRow.inputmode)
                    .flat()
                    .map((def) => (
                      <VirtualKey
                        key={def.id}
                        def={def}
                        pressed={pressedFor(def.id)}
                        onTrigger={handleVirtualKey}
                      />
                    ))}
                </div>
              ) : activeRow.inputmode === "none" ? (
                <div className="flex h-full w-full items-stretch gap-2.5 sm:gap-4">
                  <div className="flex min-w-0 flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 px-2 text-center">
                    <p className="text-[11px] font-bold text-slate-800 sm:text-xs">
                      No system keyboard.
                    </p>
                    <p className="mt-1 text-[10px] leading-snug text-slate-500 sm:text-[11px]">
                      The page draws its own keypad.
                    </p>
                  </div>
                  <div className="grid h-full w-[44%] max-w-[210px] min-w-[132px] grid-cols-3 grid-rows-4 gap-1.5 sm:gap-2">
                    {buildNonePadKeys().map((def) => (
                      <VirtualKey
                        key={def.id}
                        def={def}
                        pressed={pressedFor(def.id)}
                        onTrigger={handleVirtualKey}
                        pillShape
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex h-full w-full flex-col justify-between gap-1.5 sm:gap-2">
                  {buildQWERTY(activeRow.inputmode).map((rowKeys, rIdx) => (
                    <div
                      key={rIdx}
                      className="flex min-h-0 flex-1 items-stretch gap-1 sm:gap-1.5"
                    >
                      {rowKeys.map((def) => (
                        <VirtualKey
                          key={def.id}
                          def={def}
                          pressed={pressedFor(def.id)}
                          onTrigger={handleVirtualKey}
                          letterUppercase={shift}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );

  /* ---------------------- Compact gallery preview stage -------------------- */

  const stageRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ cw: 420, ch: 380 });
  const [naturalHeight, setNaturalHeight] = useState(660);

  useIsomorphicLayoutEffect(() => {
    if (!compact) return;
    const stage = stageRef.current;
    if (!stage) return;

    const read = () => {
      const rect = stage.getBoundingClientRect();
      setStageSize({
        cw: rect.width || 420,
        ch: rect.height || 380,
      });
      if (measureRef.current) {
        setNaturalHeight(measureRef.current.offsetHeight || 660);
      }
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(stage);
    if (measureRef.current) observer.observe(measureRef.current);
    return () => observer.disconnect();
  }, [compact]);

  if (compact) {
    const baseWidth = 680;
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
            {cardBody}
          </div>
        </div>
      </div>
    );
  }

  /* ---------------------- Standalone Segment 14 route ---------------------- */

  return (
    <div
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-3 py-14 sm:px-6 sm:py-10"
      style={{ ...HEX_PATTERN_BG, colorScheme: "light" }}
    >
      <div className="relative z-10 mb-5 text-center sm:mb-6">
        <p className="text-[10px] font-bold tracking-[0.28em] text-slate-500 sm:text-[11px]">
          HTML · FORMS
        </p>
        <h1 className="mt-1.5 text-[28px] font-extrabold tracking-tight text-[#5B5CE6] sm:text-4xl">
          HTML inputmode
        </h1>
      </div>
      <div className="relative z-10 flex w-full justify-center">{cardBody}</div>
    </div>
  );
}
