"use client";

import type { ReactNode } from "react";

const TOKEN =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(<\/?[A-Za-z][\w.-]*)|\b(import|export|from|default|function|const|let|return|if|else|type|interface|as|new|await|async|true|false|null|undefined|typeof|void)\b|(\b\d+(?:\.\d+)?\b)|(\b[a-zA-Z][\w-]*(?==))/g;

function highlight(line: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  TOKEN.lastIndex = 0;

  while ((match = TOKEN.exec(line)) !== null) {
    if (match.index > last) {
      parts.push(line.slice(last, match.index));
    }
    const [text, comment, string, tag, keyword, number, attribute] = match;
    const className = comment
      ? "text-slate-500 italic"
      : string
        ? "text-emerald-300/90"
        : tag
          ? "text-sky-300"
          : keyword
            ? "text-violet-300"
            : number
              ? "text-amber-300"
              : attribute
                ? "text-orange-300/85"
                : "";
    parts.push(
      <span key={match.index} className={className}>
        {text}
      </span>,
    );
    last = match.index + text.length;
  }

  if (last < line.length) {
    parts.push(line.slice(last));
  }
  return parts;
}

export default function CodeBlock({ code }: { code: string }) {
  const lines = code.replace(/\r\n/g, "\n").split("\n");

  return (
    <pre className="min-w-max font-mono text-[12.5px] leading-[1.7] text-slate-200">
      <code>
        {lines.map((line, index) => (
          <div key={index} className="flex hover:bg-white/[0.035]">
            <span className="w-12 shrink-0 select-none pr-4 text-right text-slate-600">
              {index + 1}
            </span>
            <span className="whitespace-pre">{highlight(line)}</span>
          </div>
        ))}
      </code>
    </pre>
  );
}
