"use client";

import React, { useState } from "react";
import { runPythonCode, PythonRunResult } from "@/lib/pythonRunner";

interface CodeBoxProps {
  code: string;
  title?: string;
  caption?: string;
  expectedOutput?: string;
  allowRunInline?: boolean;
  onOpenInPlayground?: (code: string) => void;
  variant?: "default" | "bad" | "good";
}

const KEYWORDS = new Set([
  "def",
  "return",
  "if",
  "elif",
  "else",
  "for",
  "while",
  "in",
  "not",
  "and",
  "or",
  "is",
  "break",
  "continue",
  "pass",
  "global",
  "True",
  "False",
  "None",
]);

const BUILTINS = new Set([
  "print",
  "len",
  "range",
  "sum",
  "max",
  "min",
  "abs",
  "round",
  "int",
  "float",
  "str",
  "bool",
  "type",
  "list",
  "sorted",
  "enumerate",
]);

function highlightPythonLine(line: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < line.length) {
    // Comment
    if (line[i] === "#") {
      nodes.push(
        <span key={key++} className="text-neutral-500 italic">
          {line.slice(i)}
        </span>
      );
      break;
    }

    // f-string or regular string
    if (
      (line[i] === "f" || line[i] === "F") &&
      (line[i + 1] === '"' || line[i + 1] === "'")
    ) {
      const quote = line[i + 1];
      let j = i + 2;
      while (j < line.length) {
        if (line[j] === "\\") {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      nodes.push(
        <span key={key++} className="text-[#B6C7D6]">
          {line.slice(i, j)}
        </span>
      );
      i = j;
      continue;
    }

    if (line[i] === '"' || line[i] === "'") {
      const quote = line[i];
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === "\\") {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      nodes.push(
        <span key={key++} className="text-[#B6C7D6]">
          {line.slice(i, j)}
        </span>
      );
      i = j;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[0-9._]/.test(line[j])) j++;
      nodes.push(
        <span key={key++} className="text-neutral-200 font-semibold">
          {line.slice(i, j)}
        </span>
      );
      i = j;
      continue;
    }

    // Identifiers & keywords
    if (/[a-zA-Z_]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[a-zA-Z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      const isCall = line[j] === "(";
      const prevText = line.slice(0, i);
      const isDefName = /\bdef\s+$/.test(prevText);

      if (KEYWORDS.has(word)) {
        nodes.push(
          <span key={key++} className="text-[#8FB0D9] font-semibold">
            {word}
          </span>
        );
      } else if (isDefName) {
        nodes.push(
          <span key={key++} className="text-white font-semibold underline decoration-[#304D73] underline-offset-4">
            {word}
          </span>
        );
      } else if (BUILTINS.has(word) && isCall) {
        nodes.push(
          <span key={key++} className="text-[#9DB2C4]">
            {word}
          </span>
        );
      } else if (isCall) {
        nodes.push(
          <span key={key++} className="text-neutral-100">
            {word}
          </span>
        );
      } else {
        nodes.push(
          <span key={key++} className="text-neutral-200">
            {word}
          </span>
        );
      }
      i = j;
      continue;
    }

    // Operators / punctuation
    let j = i + 1;
    while (
      j < line.length &&
      !"#'\"0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_".includes(
        line[j]
      )
    ) {
      j++;
    }
    nodes.push(
      <span key={key++} className="text-neutral-400">
        {line.slice(i, j)}
      </span>
    );
    i = j;
  }

  return nodes.length > 0 ? nodes : [<span key={0}>&nbsp;</span>];
}

export default function CodeBox({
  code,
  title,
  caption,
  expectedOutput,
  allowRunInline = false,
  onOpenInPlayground,
  variant = "default",
}: CodeBoxProps) {
  const [copied, setCopied] = useState(false);
  const [liveResult, setLiveResult] = useState<PythonRunResult | null>(null);

  const lines = code.split("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure in restricted contexts
    }
  };

  const handleRunInline = () => {
    const res = runPythonCode(code);
    setLiveResult(res);
  };

  const borderTone =
    variant === "bad"
      ? "border-rose-500/40"
      : variant === "good"
        ? "border-emerald-500/40"
        : "border-neutral-800";

  const badgeText =
    variant === "bad"
      ? "오류 예시"
      : variant === "good"
        ? "올바른 코드"
        : "Python";

  const badgeStyle =
    variant === "bad"
      ? "bg-rose-500/20 text-rose-300 border-rose-400/30"
      : variant === "good"
        ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/30"
        : "bg-[#304D73]/40 text-[#F2F2F2] border-[#8D9CA6]/40";

  return (
    <div
      className={`rounded-xl overflow-hidden bg-[#14161A] border ${borderTone} shadow-sm`}
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#1C1F26] border-b border-neutral-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-neutral-600" />
            <span className="w-2.5 h-2.5 rounded-full bg-neutral-500" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#304D73]" />
          </div>
          <span
            className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${badgeStyle}`}
          >
            {badgeText}
          </span>
          {title && (
            <span className="text-xs sm:text-sm font-medium text-neutral-200 truncate">
              {title}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {allowRunInline && (
            <button
              type="button"
              onClick={handleRunInline}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#304D73] text-white hover:bg-[#3B5E8C] transition-colors cursor-pointer"
            >
              <span>▶</span>
              <span>실행하기</span>
            </button>
          )}
          {onOpenInPlayground && (
            <button
              type="button"
              onClick={() => onOpenInPlayground(code)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-white/10 text-neutral-100 hover:bg-white/20 border border-white/15 transition-colors cursor-pointer"
            >
              <span>실습실로 열기</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="px-2.5 py-1 rounded-md text-xs font-medium text-neutral-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {copied ? "복사됨 ✓" : "복사"}
          </button>
        </div>
      </div>

      {/* Code Lines */}
      <div className="code-scroll overflow-x-auto px-4 py-3.5 text-[13px] sm:text-sm leading-6 font-mono">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx}>
                <td className="select-none pr-4 text-right text-neutral-600 text-xs w-7 align-top">
                  {idx + 1}
                </td>
                <td className="whitespace-pre text-neutral-100">
                  {highlightPythonLine(line)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Caption or Live / Expected Output */}
      {(caption || liveResult || expectedOutput) && (
        <div className="border-t border-neutral-800 bg-[#0F1115] px-4 py-3 text-xs sm:text-[13px]">
          {caption && (
            <p className="text-neutral-300 mb-2 leading-relaxed">{caption}</p>
          )}

          {liveResult ? (
            <div className="rounded-lg bg-[#090B0E] border border-[#304D73]/60 p-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8D9CA6]">
                  실시간 실행 결과
                </span>
                <button
                  type="button"
                  onClick={() => setLiveResult(null)}
                  className="text-[11px] text-neutral-400 hover:text-neutral-200 cursor-pointer"
                >
                  닫기
                </button>
              </div>
              {liveResult.output.length > 0 && (
                <pre className="font-mono text-[#F2F2F2] whitespace-pre-wrap leading-relaxed">
                  {liveResult.output.join("\n")}
                </pre>
              )}
              {!liveResult.success && liveResult.error && (
                <p className="font-mono text-rose-300 mt-1">
                  [{liveResult.error.type}] {liveResult.error.message}
                </p>
              )}
              {liveResult.success && liveResult.output.length === 0 && (
                <p className="font-mono text-neutral-400">
                  (출력된 내용이 없습니다)
                </p>
              )}
            </div>
          ) : (
            expectedOutput && (
              <div className="rounded-lg bg-[#0B0D11] border border-neutral-800 p-3">
                <span className="block text-[11px] font-semibold text-[#8D9CA6] mb-1">
                  예상 출력 결과
                </span>
                <pre className="font-mono text-neutral-200 whitespace-pre-wrap leading-relaxed">
                  {expectedOutput}
                </pre>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
