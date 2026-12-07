"use client";

import React from "react";
import { ConceptCard } from "@/lib/curriculum";
import CodeBox from "./CodeBox";

interface ConceptCardsProps {
  cards: ConceptCard[];
  onOpenInPlayground: (code: string) => void;
}

export default function ConceptCards({
  cards,
  onOpenInPlayground,
}: ConceptCardsProps) {
  return (
    <section id="concepts-section" className="scroll-mt-24 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-block text-xs font-bold tracking-wider text-[#8E6514] bg-[#FBF4E2] border border-[#E7CE91] px-2.5 py-1 rounded-full mb-2">
            STEP 01 · 개념 학습
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#142447]">
            파이썬 함수, 5단계로 차근차근 익히기
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-600">
          카드 ①부터 ⑤까지 순서대로 읽어 보세요.
        </p>
      </div>

      <div className="space-y-5">
        {cards.map((card) => (
          <article
            key={card.id}
            className="bg-white rounded-2xl border border-[#E5DFD2] shadow-sm overflow-hidden transition-shadow hover:shadow-md"
          >
            {/* Card Header */}
            <div className="px-5 sm:px-7 py-4 bg-gradient-to-r from-[#FAF8F3] to-white border-b border-[#EAE4D7] flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#142447] text-[#F5C451] font-bold text-base flex items-center justify-center shrink-0 shadow-xs">
                {card.badge}
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-[#142447]">
                {card.title}
              </h3>
            </div>

            {/* Card Body */}
            <div className="p-5 sm:p-7 space-y-5">
              <p className="text-sm sm:text-base text-slate-700 leading-7">
                {card.summary}
              </p>

              {/* Analogy Box (Card ①) */}
              {card.analogyBox && (
                <div className="rounded-xl bg-[#FBF4E2] border border-[#E8D29B] p-4 sm:p-5">
                  <div className="text-xs font-bold text-[#8E6514] mb-1">
                    쉬운 비유
                  </div>
                  <div className="text-sm sm:text-base font-bold text-[#142447] mb-1">
                    {card.analogyBox.title}
                  </div>
                  <p className="text-sm text-[#3F3A2E] leading-relaxed">
                    {card.analogyBox.description}
                  </p>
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
                    className="rounded-xl bg-[#FAF8F3] border border-[#E6DFD1] p-4"
                  >
                    <div className="inline-block text-xs font-bold px-2 py-0.5 rounded bg-[#142447] text-[#F5C451] mb-1.5 font-mono">
                      {item.label}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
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
