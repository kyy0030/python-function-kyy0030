"use client";

import React from "react";

export type AppSection = "learn" | "quiz" | "playground";

interface HeaderProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  answeredQuizCount: number;
  totalQuizCount: number;
  isGraded: boolean;
}

export default function Header({
  activeSection,
  onNavigate,
  answeredQuizCount,
  totalQuizCount,
  isGraded,
}: HeaderProps) {
  const progressPercent = Math.round((answeredQuizCount / totalQuizCount) * 100);

  return (
    <header className="sticky top-0 z-30 bg-[#0D1526] text-white shadow-sm border-b border-[#304D73]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => onNavigate("learn")}
            className="flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#304D73] flex items-center justify-center shadow-sm shrink-0 border border-[#8D9CA6]/40">
              <span className="font-mono font-bold text-xs text-white tracking-tight">
                def()
              </span>
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold tracking-tight text-white">
                파이썬 함수 교실
              </span>
              <span className="block text-[10px] tracking-widest uppercase text-[#8D9CA6]">
                PYTHON FUNCTION CLASSROOM
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="주 메뉴"
            className="hidden sm:flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10"
          >
            <button
              type="button"
              onClick={() => onNavigate("learn")}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                activeSection === "learn"
                  ? "bg-[#304D73] text-white font-bold shadow-xs"
                  : "text-neutral-300 hover:text-white hover:bg-white/10"
              }`}
            >
              개념 학습
            </button>
            <button
              type="button"
              onClick={() => onNavigate("quiz")}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                activeSection === "quiz"
                  ? "bg-[#304D73] text-white font-bold shadow-xs"
                  : "text-neutral-300 hover:text-white hover:bg-white/10"
              }`}
            >
              5문제 퀴즈
            </button>
            <button
              type="button"
              onClick={() => onNavigate("playground")}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                activeSection === "playground"
                  ? "bg-[#304D73] text-white font-bold shadow-xs"
                  : "text-neutral-300 hover:text-white hover:bg-white/10"
              }`}
            >
              실습 놀이터
            </button>
          </nav>

          {/* Quiz Progress Pill */}
          <div className="flex items-center gap-2.5 bg-white/5 px-3 py-1.5 rounded-xl border border-[#8D9CA6]/30 shrink-0">
            <div className="text-right">
              <div className="text-[10px] text-[#8D9CA6] leading-none mb-1">
                {isGraded ? "학습 완료" : "실력 확인"}
              </div>
              <div className="text-xs font-bold text-[#F2F2F2] leading-none">
                {answeredQuizCount} / {totalQuizCount} 문항
              </div>
            </div>
            <div className="w-10 sm:w-14 h-2 bg-neutral-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#304D73] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <nav
          aria-label="모바일 주 메뉴"
          className="sm:hidden grid grid-cols-3 gap-1.5 pb-2.5"
        >
          <button
            type="button"
            onClick={() => onNavigate("learn")}
            className={`py-2 px-1 rounded-lg text-xs font-semibold text-center transition-all cursor-pointer ${
              activeSection === "learn"
                ? "bg-[#304D73] text-white shadow-xs"
                : "bg-white/5 text-neutral-300 hover:bg-white/10"
            }`}
          >
            개념 학습
          </button>
          <button
            type="button"
            onClick={() => onNavigate("quiz")}
            className={`py-2 px-1 rounded-lg text-xs font-semibold text-center transition-all cursor-pointer ${
              activeSection === "quiz"
                ? "bg-[#304D73] text-white shadow-xs"
                : "bg-white/5 text-neutral-300 hover:bg-white/10"
            }`}
          >
            5문제 퀴즈
          </button>
          <button
            type="button"
            onClick={() => onNavigate("playground")}
            className={`py-2 px-1 rounded-lg text-xs font-semibold text-center transition-all cursor-pointer ${
              activeSection === "playground"
                ? "bg-[#304D73] text-white shadow-xs"
                : "bg-white/5 text-neutral-300 hover:bg-white/10"
            }`}
          >
            실습 놀이터
          </button>
        </nav>
      </div>
    </header>
  );
}
