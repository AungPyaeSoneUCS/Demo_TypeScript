"use client";

import type { ReactNode } from "react";

const TOKEN =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(<\/?[A-Za-z][\w.-]*)|\b(import|export|from|default|function|const|let|return|if|else|type|interface|as|new|await|async|true|false|null|undefined|typeof|void)\b|(\b\d+(?:\.\d+)?\b)|(\b[a-zA-Z][\w-]*(?==))/g;

const CLASSES = {
  comment: "italic",
  string: "",
  tag: "",
  keyword: "",
  number: "",
  attribute: "",
} as const;

function tokenStyle(kind: keyof typeof CLASSES): ReactNode[] {
  return [CLASSES[kind], `tok-${kind}`];
}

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
    const kind: (keyof typeof CLASSES) | null = comment
      ? "comment"
      : string
        ? "string"
        : tag
          ? "tag"
          : keyword
            ? "keyword"
            : number
              ? "number"
              : attribute
                ? "attribute"
                : null;
    parts.push(
      kind ? (
        <span key={match.index} className={tokenStyle(kind).join(" ")}>
          {text}
        </span>
      ) : (
        text
      ),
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
    <pre className="min-w-max font-mono text-[12px] leading-[1.7] sm:text-[12.5px]">
      <code>
        {lines.map((line, index) => (
          <div key={index} className="code-line flex hover:brightness-95">
            <span className="tok-line-no w-10 shrink-0 select-none pr-3 text-right sm:w-12 sm:pr-4">
              {index + 1}
            </span>
            <span className="whitespace-pre">{highlight(line)}</span>
          </div>
        ))}
      </code>
    </pre>
  );
}
