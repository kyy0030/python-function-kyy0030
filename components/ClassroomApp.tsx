"use client";

import React, { useState, useSyncExternalStore } from "react";
import { CONCEPT_CARDS, PLAYGROUND_PRESETS } from "@/lib/curriculum";
import {
  ChoiceKey,
  PUBLIC_QUIZ_QUESTIONS,
  PublicQuizQuestion,
  QuizGradeResponse,
} from "@/lib/quizTypes";
import Header, { AppSection } from "./Header";
import ConceptCards from "./ConceptCards";
import QuizView from "./QuizView";
import PlaygroundView from "./PlaygroundView";

interface QuizSessionState {
  studentName: string;
  studentId: string;
  studentDepartment: string;
  quizStarted: boolean;
  answers: Partial<Record<PublicQuizQuestion["id"], ChoiceKey>>;
  evaluationComment1: string;
  evaluationComment2: string;
  gradeResult: QuizGradeResponse | null;
}

const STORAGE_KEY_SESSION = "python-func-classroom:quiz-session-v2";
const STORAGE_EVENT = "python-func-classroom:session-event";

const EMPTY_SESSION: QuizSessionState = {
  studentName: "",
  studentId: "",
  studentDepartment: "",
  quizStarted: false,
  answers: {},
  evaluationComment1: "",
  evaluationComment2: "",
  gradeResult: null,
};

let cachedRaw: string | null = null;
let cachedSession: QuizSessionState = EMPTY_SESSION;

function subscribeSession(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function getSessionSnapshot(): QuizSessionState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SESSION);
    if (raw === cachedRaw) return cachedSession;
    cachedRaw = raw;
    if (!raw) {
      cachedSession = EMPTY_SESSION;
      return cachedSession;
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      const studentDepartment =
        typeof parsed.studentDepartment === "string"
          ? parsed.studentDepartment
          : "";
      const gradeResult =
        parsed.gradeResult && typeof parsed.gradeResult === "object"
          ? (parsed.gradeResult as QuizGradeResponse)
          : null;
      const quizStarted =
        Boolean(parsed.quizStarted) &&
        (studentDepartment.trim().length > 0 || gradeResult !== null);

      cachedSession = {
        studentName:
          typeof parsed.studentName === "string" ? parsed.studentName : "",
        studentId: typeof parsed.studentId === "string" ? parsed.studentId : "",
        studentDepartment,
        quizStarted,
        answers:
          parsed.answers && typeof parsed.answers === "object"
            ? parsed.answers
            : {},
        evaluationComment1:
          typeof parsed.evaluationComment1 === "string"
            ? parsed.evaluationComment1
            : "",
        evaluationComment2:
          typeof parsed.evaluationComment2 === "string"
            ? parsed.evaluationComment2
            : "",
        gradeResult,
      };
      return cachedSession;
    }
    cachedSession = EMPTY_SESSION;
    return cachedSession;
  } catch {
    return EMPTY_SESSION;
  }
}

function writeSession(next: QuizSessionState) {
  try {
    localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_EVENT));
  } catch {
    // Ignore storage write errors
  }
}

export default function ClassroomApp() {
  const [activeView, setActiveView] = useState<AppSection>("learn");
  const [playgroundCode, setPlaygroundCode] = useState<string>(
    PLAYGROUND_PRESETS[0].code
  );

  const session = useSyncExternalStore(
    subscribeSession,
    getSessionSnapshot,
    () => EMPTY_SESSION
  );

  const {
    studentName,
    studentId,
    studentDepartment,
    quizStarted,
    answers,
    evaluationComment1,
    evaluationComment2,
    gradeResult,
  } = session;

  const answeredCount = PUBLIC_QUIZ_QUESTIONS.filter(
    (q) => answers[q.id] !== undefined
  ).length;
  const isGraded = gradeResult !== null;

  const currentStep: 1 | 2 | 3 = isGraded
    ? 3
    : quizStarted || answeredCount > 0 || activeView === "quiz"
      ? 2
      : 1;

  const scrollToElement = (id: string) => {
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  };

  const handleNavigate = (section: AppSection) => {
    if (section === "playground") {
      setActiveView("playground");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setActiveView(section);
    if (section === "learn") {
      scrollToElement("concepts-section");
    } else if (section === "quiz") {
      scrollToElement("quiz-section");
    }
  };

  const handleChallengeQuiz = () => {
    setActiveView("quiz");
    scrollToElement("quiz-section");
  };

  const handleOpenInPlayground = (code: string) => {
    if (code.trim()) {
      setPlaygroundCode(code);
    }
    setActiveView("playground");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectAnswer = (
    questionId: PublicQuizQuestion["id"],
    choice: ChoiceKey
  ) => {
    if (gradeResult) return;
    writeSession({
      ...session,
      answers: { ...answers, [questionId]: choice },
    });
  };

  const handleResetQuiz = () => {
    writeSession({
      ...session,
      answers: {},
      evaluationComment1: "",
      evaluationComment2: "",
      gradeResult: null,
    });
    scrollToElement("quiz-section");
  };

  const steps: { num: string; label: string; stepId: 1 | 2 | 3 }[] = [
    { num: "01", label: "개념 학습", stepId: 1 },
    { num: "02", label: "실력 확인", stepId: 2 },
    { num: "03", label: "학습 완료", stepId: 3 },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F2F2] text-[#1A1A1A]">
      <Header
        activeSection={activeView}
        onNavigate={handleNavigate}
        answeredQuizCount={answeredCount}
        totalQuizCount={PUBLIC_QUIZ_QUESTIONS.length}
        isGraded={isGraded}
      />

      {activeView === "playground" ? (
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setActiveView("learn");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="px-4 py-2 rounded-xl bg-white border border-neutral-300 text-xs sm:text-sm font-semibold text-[#0D1526] hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              ← 파이썬 함수 교실로 돌아가기
            </button>
          </div>
          <PlaygroundView
            code={playgroundCode}
            onChangeCode={setPlaygroundCode}
          />
        </main>
      ) : (
        <>
          {/* Hero Section (Monochrome dark ink base + #304D73 / #8D9CA6 point accents) */}
          <section className="bg-[#0D1526] text-white border-b-2 border-[#304D73]">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 text-center space-y-5">
              <p className="text-[11px] sm:text-xs font-bold tracking-[0.26em] uppercase text-[#8D9CA6]">
                PYTHON FUNCTION CLASSROOM
              </p>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
                파이썬 함수 교실
              </h1>

              <p className="text-base sm:text-lg text-neutral-300 max-w-xl mx-auto leading-relaxed">
                함수의 개념부터 호출과 반환까지 쉽게 배워 봅시다.
              </p>

              {/* 3-Step Learning Progress */}
              <div className="pt-4 max-w-2xl mx-auto">
                <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                  {steps.map((step) => {
                    const isActive = currentStep === step.stepId;
                    const isDone =
                      currentStep > step.stepId ||
                      (step.stepId === 3 && isGraded);

                    return (
                      <button
                        key={step.num}
                        type="button"
                        onClick={() => {
                          if (step.stepId === 1) handleNavigate("learn");
                          else handleChallengeQuiz();
                        }}
                        className={`rounded-2xl p-3 sm:p-4 border text-left transition-all cursor-pointer ${
                          isActive
                            ? "bg-[#304D73] text-white border-[#8D9CA6] shadow-md"
                            : isDone
                              ? "bg-white/10 text-white border-[#8D9CA6]/60"
                              : "bg-white/[0.04] text-neutral-300 border-white/10 hover:border-[#8D9CA6]/50"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span
                            className={`font-mono text-xs sm:text-sm font-bold ${
                              isActive ? "text-[#F2F2F2]" : "text-[#8D9CA6]"
                            }`}
                          >
                            {step.num}
                          </span>
                          {isDone && (
                            <span className="text-xs font-bold text-[#F2F2F2]">
                              ✓
                            </span>
                          )}
                        </div>
                        <div className="text-xs sm:text-base font-bold">
                          {step.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Main Single-Page Learning Flow */}
          <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
            {/* 7 Concept Cards */}
            <ConceptCards
              cards={CONCEPT_CARDS}
              onOpenInPlayground={handleOpenInPlayground}
            />

            {/* Wrap-up & 5문제 도전하기 CTA */}
            <section className="bg-white rounded-2xl border border-neutral-300 p-6 sm:p-9 shadow-sm text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#304D73]/10 border border-[#8D9CA6]/40 text-[#304D73] text-xs font-bold">
                학습 마무리
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0D1526]">
                이제 배운 내용을 확인해 볼까요?
              </h2>
              <p className="text-sm sm:text-base text-neutral-600 max-w-lg mx-auto">
                일곱 가지 핵심 개념을 잘 이해했는지 바로 아래 퀴즈에서 점검해
                보세요.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleChallengeQuiz}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#304D73] text-white hover:bg-[#0D1526] text-sm sm:text-base font-bold shadow-sm transition-colors cursor-pointer"
                >
                  <span>5문제 도전하기</span>
                  <span aria-hidden="true">↓</span>
                </button>
              </div>
            </section>

            {/* Same-Page 5-Question Quiz Area (Server-side Graded + Persisted) */}
            <QuizView
              questions={PUBLIC_QUIZ_QUESTIONS}
              studentName={studentName}
              studentId={studentId}
              studentDepartment={studentDepartment}
              quizStarted={quizStarted}
              answers={answers}
              evaluationComment1={evaluationComment1}
              evaluationComment2={evaluationComment2}
              gradeResult={gradeResult}
              onChangeStudentInfo={(name, id, department) => {
                writeSession({
                  ...session,
                  studentName: name,
                  studentId: id,
                  studentDepartment: department,
                });
              }}
              onStartQuiz={() => {
                writeSession({
                  ...session,
                  quizStarted: true,
                });
                setActiveView("quiz");
              }}
              onSelectAnswer={handleSelectAnswer}
              onChangeEvaluationComments={(comment1, comment2) => {
                if (gradeResult) return;
                writeSession({
                  ...session,
                  evaluationComment1: comment1,
                  evaluationComment2: comment2,
                });
              }}
              onSubmitSuccess={(result) => {
                writeSession({
                  ...session,
                  gradeResult: result,
                });
              }}
              onResetQuiz={handleResetQuiz}
              onEditStudentInfo={() => {
                writeSession({
                  ...session,
                  quizStarted: false,
                });
              }}
              onScrollToConcepts={() => scrollToElement("concepts-section")}
            />
          </main>
        </>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-neutral-200 py-6 mt-4">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-600">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#0D1526]">파이썬 함수 교실</span>
            <span className="text-neutral-300">|</span>
            <span>초보자를 위한 무료 교육 플랫폼</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleNavigate("playground")}
              className="hover:text-[#304D73] font-medium cursor-pointer"
            >
              코드 실습 놀이터
            </button>
            <span className="text-neutral-300">·</span>
            <button
              type="button"
              onClick={handleResetQuiz}
              className="hover:text-[#0D1526] font-medium cursor-pointer"
            >
              퀴즈 초기화
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
