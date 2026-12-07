"use client";

import React, { useState } from "react";
import { Lesson } from "@/lib/curriculum";
import CodeBox from "./CodeBox";

interface LessonViewProps {
  lessons: Lesson[];
  activeLessonId: string;
  completedLessons: string[];
  onSelectLesson: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onOpenInPlayground: (code: string) => void;
}

export default function LessonView({
  lessons,
  activeLessonId,
  completedLessons,
  onSelectLesson,
  onToggleComplete,
  onOpenInPlayground,
}: LessonViewProps) {
  const currentIndex = Math.max(
    0,
    lessons.findIndex((l) => l.id === activeLessonId)
  );
  const lesson = lessons[currentIndex];
  const isCompleted = completedLessons.includes(lesson.id);

  // Track mini check answer per lesson
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const selectedOption = selectedAnswers[lesson.id];

  const handleSelectOption = (idx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [lesson.id]: idx }));
  };

  const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null;

  const levelBadgeColor = (level: Lesson["level"]) => {
    if (level === "입문") return "bg-emerald-50 text-emerald-800 border-emerald-200";
    if (level === "기초") return "bg-[#FBF4E2] text-[#8E6514] border-[#E7CE91]";
    return "bg-[#EEF2FA] text-[#142447] border-[#C6D2EC]";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-6 items-start">
      {/* Sidebar Curriculum List (Desktop) & Horizontal Strip (Mobile) */}
      <aside className="lg:sticky lg:top-24 space-y-4">
        {/* Mobile Horizontal Selector */}
        <div className="lg:hidden bg-white rounded-2xl border border-[#E5DFD2] p-3 shadow-sm">
          <div className="text-xs font-bold text-[#142447] mb-2 px-1 flex items-center justify-between">
            <span>단원 선택 ({currentIndex + 1}/{lessons.length})</span>
            <span className="text-[#9E7116]">좌우로 넘겨보세요</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {lessons.map((item) => {
              const active = item.id === lesson.id;
              const done = completedLessons.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectLesson(item.id)}
                  className={`shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    active
                      ? "bg-[#142447] text-white border-[#142447] shadow-sm"
                      : "bg-[#FAF8F3] text-[#172033] border-[#E5DFD2] hover:border-[#C8962E]"
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                      done
                        ? "bg-[#C8962E] text-[#142447]"
                        : active
                          ? "bg-white/20 text-white"
                          : "bg-[#E8E2D4] text-[#142447]"
                    }`}
                  >
                    {done ? "✓" : item.number}
                  </span>
                  <span>{item.number}단원</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop Sidebar */}
        <div className="hidden lg:block bg-white rounded-2xl border border-[#E5DFD2] shadow-sm overflow-hidden">
          <div className="px-5 py-4 bg-[#142447] text-white border-b-2 border-[#C8962E]">
            <h2 className="text-sm font-bold tracking-wide flex items-center justify-between">
              <span>학습 커리큘럼</span>
              <span className="text-xs font-semibold text-[#F5C451]">
                총 {lessons.length}단원
              </span>
            </h2>
          </div>
          <div className="p-2.5 space-y-1.5">
            {lessons.map((item) => {
              const active = item.id === lesson.id;
              const done = completedLessons.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectLesson(item.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
                    active
                      ? "bg-[#FBF4E2] border-[#C8962E] shadow-xs"
                      : "bg-white border-transparent hover:bg-[#FAF8F3] hover:border-[#E5DFD2]"
                  }`}
                >
                  <span
                    className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      done
                        ? "bg-[#C8962E] text-[#142447]"
                        : active
                          ? "bg-[#142447] text-white"
                          : "bg-[#EFECE4] text-[#475569]"
                    }`}
                  >
                    {done ? "✓" : item.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-[11px] font-semibold text-[#8E6514]">
                        {item.number}단원
                      </span>
                      <span className="text-[11px] text-slate-400">·</span>
                      <span className="text-[11px] text-slate-500">
                        {item.duration}
                      </span>
                    </div>
                    <p
                      className={`text-sm font-semibold leading-snug ${
                        active ? "text-[#142447]" : "text-[#1E293B]"
                      }`}
                    >
                      {item.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Helpful Tip Card on Desktop */}
        <div className="hidden lg:block bg-[#142447] text-white rounded-2xl p-5 shadow-sm border border-[#23396B]">
          <div className="text-xs font-bold text-[#F5C451] mb-1.5">
            학습 가이드
          </div>
          <p className="text-xs text-slate-200 leading-relaxed mb-3">
            모든 예제 코드 상단의{" "}
            <span className="font-semibold text-[#F5C451]">▶ 실행하기</span>{" "}
            버튼을 누르면 브라우저에서 바로 결과를 확인할 수 있어요.
          </p>
          <button
            type="button"
            onClick={() => onOpenInPlayground(lesson.sections[0]?.example?.code ?? "")}
            className="w-full py-2 px-3 rounded-lg bg-[#C8962E] text-[#142447] text-xs font-bold hover:bg-[#d9a940] transition-colors cursor-pointer"
          >
            실습 놀이터에서 직접 고쳐보기 →
          </button>
        </div>
      </aside>

      {/* Main Lesson Content */}
      <article className="bg-white rounded-2xl border border-[#E5DFD2] shadow-sm overflow-hidden">
        {/* Lesson Header */}
        <div className="px-5 sm:px-8 py-6 sm:py-7 bg-gradient-to-br from-[#FAF8F3] to-white border-b border-[#EAE4D7]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#142447] text-white">
                {lesson.number}단원
              </span>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${levelBadgeColor(
                  lesson.level
                )}`}
              >
                {lesson.level}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                예상 학습 시간 {lesson.duration}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onToggleComplete(lesson.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                isCompleted
                  ? "bg-[#C8962E] text-[#142447] border-[#B48422] shadow-xs"
                  : "bg-white text-[#142447] border-[#CBD5E1] hover:border-[#C8962E]"
              }`}
            >
              <span>{isCompleted ? "✓ 학습 완료됨" : "○ 학습 완료 체크"}</span>
            </button>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-[#142447] mb-2">
            {lesson.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {lesson.subtitle}
          </p>

          {/* Learning Objectives */}
          <div className="mt-5 rounded-xl bg-white border border-[#E6DFD1] p-4">
            <div className="text-xs font-bold text-[#142447] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#C8962E]" />
              이번 단원 학습 목표
            </div>
            <ul className="space-y-1.5">
              {lesson.objectives.map((obj, idx) => (
                <li
                  key={idx}
                  className="text-xs sm:text-sm text-slate-700 flex items-start gap-2"
                >
                  <span className="text-[#C8962E] font-bold mt-0.5">✓</span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Body */}
        <div className="px-5 sm:px-8 py-6 sm:py-8 space-y-8">
          {/* Analogy Box */}
          <div className="rounded-xl bg-[#FBF4E2] border border-[#E8D29B] p-4 sm:p-5">
            <div className="text-xs font-bold text-[#8E6514] mb-1">
              쉬운 비유로 이해하기
            </div>
            <h3 className="text-base font-bold text-[#142447] mb-1.5">
              {lesson.analogy.title}
            </h3>
            <p className="text-sm text-[#3F3A2E] leading-relaxed">
              {lesson.analogy.description}
            </p>
          </div>

          {/* Lesson Sections */}
          {lesson.sections.map((section, sIdx) => (
            <section key={sIdx} className="space-y-4">
              <h3 className="text-lg sm:text-xl font-bold text-[#142447] border-l-4 border-[#C8962E] pl-3">
                {section.heading}
              </h3>

              <div className="space-y-3">
                {section.paragraphs.map((p, pIdx) => (
                  <p
                    key={pIdx}
                    className="text-sm sm:text-[15px] text-slate-700 leading-7"
                  >
                    {p}
                  </p>
                ))}
              </div>

              {section.bulletPoints && (
                <ul className="bg-[#FAF8F3] rounded-xl border border-[#EAE4D7] p-4 space-y-2">
                  {section.bulletPoints.map((bp, bIdx) => (
                    <li
                      key={bIdx}
                      className="text-sm text-slate-700 flex items-start gap-2.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#142447] mt-2 shrink-0" />
                      <span className="leading-relaxed">{bp}</span>
                    </li>
                  ))}
                </ul>
              )}

              {section.example && (
                <div className="pt-1">
                  <CodeBox
                    code={section.example.code}
                    title={section.example.title}
                    caption={section.example.caption}
                    expectedOutput={section.example.expectedOutput}
                    allowRunInline={true}
                    onOpenInPlayground={onOpenInPlayground}
                  />
                </div>
              )}

              {section.highlightBox && (
                <div
                  className={`rounded-xl p-4 border ${
                    section.highlightBox.tone === "warning"
                      ? "bg-amber-50/80 border-amber-300 text-amber-950"
                      : section.highlightBox.tone === "tip"
                        ? "bg-[#EEF2FA] border-[#C5D2EC] text-[#142447]"
                        : "bg-[#F7F5EF] border-[#DED6C4] text-[#172033]"
                  }`}
                >
                  <div className="text-xs font-bold mb-1 flex items-center gap-1.5">
                    <span>
                      {section.highlightBox.tone === "warning"
                        ? "⚠"
                        : section.highlightBox.tone === "tip"
                          ? "★"
                          : "ℹ"}
                    </span>
                    <span>{section.highlightBox.title}</span>
                  </div>
                  <p className="text-sm leading-relaxed">
                    {section.highlightBox.content}
                  </p>
                </div>
              )}
            </section>
          ))}

          {/* Mini Check Card */}
          <div className="rounded-2xl bg-[#FAF8F3] border-2 border-[#142447]/15 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-[#142447] text-[#F5C451]">
                단원 확인 문제
              </span>
              <span className="text-xs text-slate-500">
                방금 배운 내용을 바로 점검해 보세요
              </span>
            </div>

            <p className="text-base font-bold text-[#142447]">
              {lesson.miniCheck.question}
            </p>

            {lesson.miniCheck.code && (
              <CodeBox code={lesson.miniCheck.code} title="문제 코드" />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {lesson.miniCheck.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === lesson.miniCheck.correctIndex;
                const answered = selectedOption !== undefined;

                let btnClass =
                  "bg-white border-[#DDD5C5] text-[#172033] hover:border-[#142447]";
                if (answered) {
                  if (isCorrect) {
                    btnClass =
                      "bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold";
                  } else if (isSelected && !isCorrect) {
                    btnClass =
                      "bg-rose-50 border-rose-400 text-rose-900";
                  } else {
                    btnClass = "bg-white/70 border-[#E6E0D4] text-slate-400";
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`text-left p-3.5 rounded-xl border text-sm transition-all cursor-pointer flex items-start gap-2.5 ${btnClass}`}
                  >
                    <span className="w-5 h-5 rounded-full bg-[#EFECE4] text-[#142447] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="whitespace-pre-line">{opt}</span>
                  </button>
                );
              })}
            </div>

            {selectedOption !== undefined && (
              <div
                className={`rounded-xl p-4 text-sm leading-relaxed border ${
                  selectedOption === lesson.miniCheck.correctIndex
                    ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                    : "bg-amber-50 border-amber-200 text-amber-950"
                }`}
              >
                <div className="font-bold mb-1">
                  {selectedOption === lesson.miniCheck.correctIndex
                    ? "정답입니다! 훌륭해요."
                    : "아쉬워요! 해설을 확인해 보세요."}
                </div>
                <p>{lesson.miniCheck.explanation}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="px-5 sm:px-8 py-5 bg-[#FAF8F3] border-t border-[#EAE4D7] flex flex-wrap items-center justify-between gap-3">
          <div>
            {prevLesson && (
              <button
                type="button"
                onClick={() => onSelectLesson(prevLesson.id)}
                className="px-4 py-2.5 rounded-xl border border-[#D4CCB8] bg-white text-sm font-semibold text-[#142447] hover:bg-[#F2EFE7] transition-colors cursor-pointer"
              >
                ← {prevLesson.number}단원: {prevLesson.title.split("(")[0].trim()}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {!isCompleted && (
              <button
                type="button"
                onClick={() => onToggleComplete(lesson.id)}
                className="px-4 py-2.5 rounded-xl bg-[#C8962E] text-[#142447] text-sm font-bold hover:bg-[#d9a940] transition-colors cursor-pointer shadow-xs"
              >
                이 단원 완료하기 ✓
              </button>
            )}
            {nextLesson && (
              <button
                type="button"
                onClick={() => {
                  if (!isCompleted) onToggleComplete(lesson.id);
                  onSelectLesson(nextLesson.id);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#142447] text-white text-sm font-bold hover:bg-[#1F3566] transition-colors cursor-pointer shadow-xs"
              >
                다음: {nextLesson.number}단원 →
              </button>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
