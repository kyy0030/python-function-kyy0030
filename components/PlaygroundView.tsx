"use client";

import React, { useState } from "react";
import { PLAYGROUND_PRESETS } from "@/lib/curriculum";
import { runPythonCode, PythonRunResult } from "@/lib/pythonRunner";

interface PlaygroundViewProps {
  code: string;
  onChangeCode: (code: string) => void;
}

export default function PlaygroundView({
  code,
  onChangeCode,
}: PlaygroundViewProps) {
  const [result, setResult] = useState<PythonRunResult>(() => runPythonCode(code));

  const handleRun = () => {
    setResult(runPythonCode(code));
  };

  const handleSelectPreset = (presetCode: string) => {
    onChangeCode(presetCode);
    setResult(runPythonCode(presetCode));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      handleRun();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.slice(0, start) + "    " + code.slice(end);
      onChangeCode(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  const lineCount = code.split("\n").length;

  return (
    <div className="space-y-6">
      {/* Intro & Presets */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#304D73]/10 text-[#304D73] text-xs font-bold mb-2 border border-[#8D9CA6]/40">
              브라우저 내장 실행기 · 외부 API 없음
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0D1526]">
              파이썬 함수 실습 놀이터
            </h2>
            <p className="text-sm text-neutral-600 mt-1">
              코드를 수정하고 실행 버튼을 눌러 결과와 함수 호출 흐름을 확인해 보세요. (단축키:{" "}
              <kbd className="px-1.5 py-0.5 text-xs bg-neutral-100 border border-neutral-300 rounded font-mono">
                Ctrl + Enter
              </kbd>
              )
            </p>
          </div>
        </div>

        {/* Preset Chips */}
        <div>
          <div className="text-xs font-bold text-[#0D1526] mb-2">
            추천 연습 예제 불러오기
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {PLAYGROUND_PRESETS.map((preset) => {
              const isSelected = code.trim() === preset.code.trim();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.code)}
                  className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#304D73]/8 border-[#304D73] shadow-xs"
                      : "bg-neutral-50 border-neutral-200 hover:border-[#8D9CA6]"
                  }`}
                >
                  <div className="text-xs font-bold text-[#0D1526] mb-0.5">
                    {preset.title}
                  </div>
                  <div className="text-[11px] text-neutral-600 line-clamp-1">
                    {preset.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Editor & Output Split Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* Dark Code Editor */}
        <div className="rounded-2xl overflow-hidden bg-[#14161A] border border-neutral-800 shadow-sm flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#1C1F26] border-b border-neutral-800">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-neutral-600" />
                <span className="w-2.5 h-2.5 rounded-full bg-neutral-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#304D73]" />
              </div>
              <span className="text-xs font-mono text-neutral-300 ml-1">
                main.py ({lineCount}줄)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSelectPreset(PLAYGROUND_PRESETS[0].code)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-neutral-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                초기화
              </button>
              <button
                type="button"
                onClick={handleRun}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#304D73] text-white text-xs sm:text-sm font-bold hover:bg-[#3B5E8C] transition-colors cursor-pointer shadow-xs"
              >
                <span>▶</span>
                <span>코드 실행하기</span>
              </button>
            </div>
          </div>

          <div className="flex flex-1 min-h-[300px] sm:min-h-[360px]">
            {/* Line Number Gutter */}
            <div
              aria-hidden="true"
              className="select-none py-4 px-3 text-right font-mono text-xs leading-6 text-neutral-600 bg-[#0F1115] border-r border-neutral-800"
            >
              {Array.from({ length: Math.max(lineCount, 12) }).map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>

            <textarea
              value={code}
              onChange={(e) => onChangeCode(e.target.value)}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              aria-label="파이썬 코드 입력창"
              placeholder="여기에 파이썬 함수 코드를 작성해 보세요..."
              className="flex-1 w-full bg-[#14161A] text-neutral-100 font-mono text-[13px] sm:text-sm leading-6 p-4 resize-none focus:outline-none code-scroll"
            />
          </div>
        </div>

        {/* Execution Output & Call Trace */}
        <div className="flex flex-col gap-5">
          {/* Output Console */}
          <div className="rounded-2xl overflow-hidden bg-[#14161A] border border-neutral-800 shadow-sm flex-1 flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 bg-[#1C1F26] border-b border-neutral-800">
              <span className="text-xs font-bold text-[#8D9CA6] tracking-wide">
                실행 결과 (출력 콘솔)
              </span>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                  result.success
                    ? "bg-[#304D73]/40 text-white border border-[#8D9CA6]/40"
                    : "bg-rose-500/20 text-rose-300"
                }`}
              >
                {result.success ? "실행 성공" : "오류 확인"}
              </span>
            </div>

            <div className="p-4 font-mono text-[13px] sm:text-sm leading-6 flex-1 min-h-[160px] code-scroll overflow-auto">
              {result.output.length > 0 && (
                <pre className="text-[#F2F2F2] whitespace-pre-wrap">
                  {result.output.join("\n")}
                </pre>
              )}

              {!result.success && result.error && (
                <div className="mt-2 rounded-xl bg-rose-950/60 border border-rose-500/40 p-3.5 text-rose-200">
                  <div className="font-bold text-rose-300 text-xs mb-1">
                    {result.error.type}
                    {result.error.line ? ` (${result.error.line}번째 줄)` : ""}
                  </div>
                  <p className="text-xs sm:text-sm font-sans leading-relaxed">
                    {result.error.message}
                  </p>
                </div>
              )}

              {result.success && result.output.length === 0 && (
                <p className="text-neutral-400 text-xs sm:text-sm font-sans">
                  실행이 완료되었어요. 화면에 표시하려면{" "}
                  <code className="text-[#8FB0D9] font-mono">print()</code>를
                  사용해 보세요.
                </p>
              )}
            </div>
          </div>

          {/* Function Call Trace */}
          <div className="rounded-2xl bg-white border border-neutral-200 shadow-xs overflow-hidden">
            <div className="px-4 py-3 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between">
              <span className="text-xs font-bold text-[#0D1526]">
                함수 호출 흐름 (Call Trace)
              </span>
              <span className="text-[11px] text-neutral-500">
                총 {result.callTrace.length}회 호출
              </span>
            </div>

            <div className="p-4 max-h-52 overflow-y-auto space-y-2">
              {result.callTrace.length === 0 ? (
                <p className="text-xs text-neutral-500">
                  def로 정의한 함수를 호출하면 인자 전달과 return 값을 한눈에 볼 수
                  있어요.
                </p>
              ) : (
                result.callTrace.map((trace) => (
                  <div
                    key={trace.id}
                    style={{ marginLeft: `${Math.min(trace.depth, 4) * 14}px` }}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-xs font-mono"
                  >
                    <div className="text-[#0D1526] font-semibold">
                      <span className="text-[#304D73] mr-1">→</span>
                      {trace.name}({trace.argsText})
                    </div>
                    <div className="text-[#304D73] font-semibold">
                      return {trace.returnText}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
