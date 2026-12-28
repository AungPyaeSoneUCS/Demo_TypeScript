"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

const TYPE_DELAY = 75;
const DELETE_DELAY = 38;
const HOLD_DELAY = 1500;

export default function TypingEffect({ words }: { words: string[] }) {
  const reduced = useReducedMotion();
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reduced || words.length === 0) return;
    const target = words[wordIndex % words.length];

    if (!deleting && text === target) {
      const timer = setTimeout(() => setDeleting(true), HOLD_DELAY);
      return () => clearTimeout(timer);
    }

    if (deleting && text === "") {
      setDeleting(false);
      setWordIndex((index) => (index + 1) % words.length);
      return;
    }

    const timer = setTimeout(
      () => {
        setText((current) =>
          deleting ? current.slice(0, -1) : target.slice(0, current.length + 1),
        );
      },
      deleting ? DELETE_DELAY : TYPE_DELAY,
    );
    return () => clearTimeout(timer);
  }, [deleting, reduced, text, wordIndex, words]);

  const display = reduced ? words[0] ?? "" : text;

  return (
    <span className="inline-flex items-center font-mono text-sm font-medium text-orange-500 dark:text-orange-300 sm:text-base">
      <span className="sr-only">{words.join(", ")}</span>
      <span aria-hidden="true">{display}</span>
      <span
        aria-hidden="true"
        className="ml-0.5 inline-block h-[1.1em] w-[2px] animate-pulse bg-current"
      />
    </span>
  );
}
