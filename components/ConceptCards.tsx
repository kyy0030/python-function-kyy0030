"use client";

import React from "react";
import { ConceptCard, ConceptFlowStep } from "@/lib/curriculum";
import CodeBox from "./CodeBox";

interface ConceptCardsProps {
  cards: ConceptCard[];
  onOpenInPlayground: (code: string) => void;
}

function getFlowStepStyle(tone: ConceptFlowStep["tone"]): string {
  switch (tone) {
    case "navy":
      return "bg-[#0D1526] text-white border-[#0D1526]";
    case "gold":
      return "bg-[#304D73] text-white border-[#304D73]";
    case "emerald":
      return "bg-neutral-900 text-white border-[#304D73]";
    default:
      return "bg-white text-[#1A1A1A] border-neutral-300";
  }
}

function getFlowCaptionStyle(tone: ConceptFlowStep["tone"]): string {
  return tone === "navy" || tone === "gold" || tone === "emerald"
    ? "text-[#D4DCE2]"
    : "text-neutral-500";
}

export default function ConceptCards({
  cards,
  onOpenInPlayground,
}: ConceptCardsProps) {
  return (
    <section id="concepts-section" className="scroll-mt-24 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-block text-xs font-bold tracking-wider text-[#304D73] bg-[#304D73]/10 border border-[#8D9CA6]/40 px-2.5 py-1 rounded-full mb-2">
            STEP 01 · 개념 학습
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0D1526]">
            파이썬 함수, {cards.length}단계로 차근차근 익히기
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-neutral-600">
          카드 ①부터 ⑦까지 순서대로 읽어 보세요.
        </p>
      </div>

      <div className="space-y-5">
        {cards.map((card) => (
          <article
            key={card.id}
            className="bg-white rounded-2xl border border-neutral-200 shadow-xs overflow-hidden transition-shadow hover:shadow-md"
          >
            {/* Card Header */}
            <div className="px-5 sm:px-7 py-4 bg-neutral-50 border-b border-neutral-200 flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#0D1526] text-white font-bold text-base flex items-center justify-center shrink-0">
                {card.badge}
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-[#0D1526]">
                {card.title}
              </h3>
            </div>

            {/* Card Body */}
            <div className="p-5 sm:p-7 space-y-5">
              <p className="text-sm sm:text-base text-neutral-700 leading-7">
                {card.summary}
              </p>

              {/* Analogy Box */}
              {card.analogyBox && (
                <div className="rounded-xl bg-neutral-100 border-l-4 border-[#304D73] p-4 sm:p-5">
                  <div className="text-xs font-bold text-[#304D73] mb-1">
                    쉬운 비유
                  </div>
                  <div className="text-sm sm:text-base font-bold text-[#0D1526] mb-1">
                    {card.analogyBox.title}
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed">
                    {card.analogyBox.description}
                  </p>
                </div>
              )}

              {/* Key-Value Structure Diagram (for Dictionary) */}
              {card.structureDiagram && (
                <div className="rounded-xl bg-neutral-50 border border-neutral-200 p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0D1526]">
                      {card.structureDiagram.title}
                    </span>
                    <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-md bg-[#304D73] text-white">
                      {card.structureDiagram.variableName}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {card.structureDiagram.entries.map((entry, idx) => (
                      <div
                        key={idx}
                        className={`rounded-xl p-3.5 border transition-colors ${
                          entry.highlighted
                            ? "bg-[#304D73]/5 border-[#304D73] shadow-xs"
                            : "bg-white border-neutral-200"
                        }`}
                      >
                        <div className="flex items-center gap-2 font-mono text-xs sm:text-sm">
                          <span className="px-2 py-1 rounded-md bg-[#0D1526] text-white font-bold">
                            Key: {entry.key}
                          </span>
                          <span className="text-[#304D73] font-bold">→</span>
                          <span className="px-2 py-1 rounded-md bg-white border border-neutral-300 text-[#0D1526] font-bold">
                            Value: {entry.value}
                          </span>
                        </div>
                        {entry.note && (
                          <p className="text-xs text-neutral-600 mt-2">
                            {entry.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Value Flow Diagram (List & Dictionary) */}
              {card.flowDiagram && (
                <div className="rounded-xl bg-neutral-50 border border-neutral-200 p-4 sm:p-5 space-y-3">
                  <div className="text-xs font-bold text-[#304D73]">
                    {card.flowDiagram.title}
                  </div>
                  <div className="flex flex-col md:flex-row md:items-stretch gap-2">
                    {card.flowDiagram.steps.map((step, idx) => (
                      <React.Fragment key={idx}>
                        <div
                          className={`flex-1 rounded-xl border px-3 py-2.5 text-center flex flex-col justify-center ${getFlowStepStyle(
                            step.tone
                          )}`}
                        >
                          <div className="font-mono text-xs sm:text-[13px] font-bold break-keep">
                            {step.label}
                          </div>
                          <div
                            className={`text-[11px] mt-0.5 ${getFlowCaptionStyle(
                              step.tone
                            )}`}
                          >
                            {step.caption}
                          </div>
                        </div>
                        {idx < card.flowDiagram!.steps.length - 1 && (
                          <div
                            aria-hidden="true"
                            className="flex items-center justify-center text-[#304D73] font-bold text-base shrink-0 py-0.5 md:py-0"
                          >
                            <span className="md:hidden">↓</span>
                            <span className="hidden md:inline">→</span>
                          </div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}

              {/* Dark Background Code Box */}
              {card.code && (
                <CodeBox
                  code={card.code}
                  title={`${card.title} 예제`}
                  expectedOutput={card.expectedOutput}
                  allowRunInline={Boolean(card.runnable)}
                  onOpenInPlayground={
                    card.runnable ? onOpenInPlayground : undefined
                  }
                />
              )}

              {/* Key Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {card.highlights.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-neutral-50 border border-neutral-200 p-4"
                  >
                    <div className="inline-block text-xs font-bold px-2.5 py-0.5 rounded bg-[#304D73] text-white mb-1.5 font-mono">
                      {item.label}
                    </div>
                    <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
