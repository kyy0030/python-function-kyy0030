"use client";

import React, { useState } from "react";
import {
  ChoiceKey,
  GradedQuestionResult,
  PublicQuizQuestion,
  QuizGradeResponse,
} from "@/lib/quizTypes";
import CodeBox from "./CodeBox";

interface QuizViewProps {
  questions: PublicQuizQuestion[];
  studentName: string;
  studentId: string;
  quizStarted: boolean;
  answers: Partial<Record<PublicQuizQuestion["id"], ChoiceKey>>;
  gradeResult: QuizGradeResponse | null;
  onChangeStudentInfo: (name: string, studentId: string) => void;
  onStartQuiz: () => void;
  onSelectAnswer: (
    questionId: PublicQuizQuestion["id"],
    choice: ChoiceKey
  ) => void;
  onSubmitSuccess: (result: QuizGradeResponse) => void;
  onResetQuiz: () => void;
  onEditStudentInfo: () => void;
  onScrollToConcepts?: () => void;
}

export default function QuizView({
  questions,
  studentName,
  studentId,
  quizStarted,
  answers,
  gradeResult,
  onChangeStudentInfo,
  onStartQuiz,
  onSelectAnswer,
  onSubmitSuccess,
  onResetQuiz,
  onEditStudentInfo,
  onScrollToConcepts,
}: QuizViewProps) {
  const [infoError, setInfoError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const answeredCount = questions.filter(
    (q) => answers[q.id] !== undefined
  ).length;
  const allAnswered = answeredCount === questions.length;
  const maxScore = questions.reduce((sum, q) => sum + q.points, 0);

  const handleStartFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !studentId.trim()) {
      setInfoError("이름과 학번은 필수 입력 항목입니다. 모두 입력해 주세요.");
      return;
    }
    setInfoError(null);
    onStartQuiz();
  };

  const handleGradeSubmit = async () => {
    if (!allAnswered) {
      setSubmitError(
        `모든 문제에 답해야 제출할 수 있습니다. (현재 ${answeredCount}/${questions.length}문항 완료)`
      );
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const orderedAnswers = questions.map((q) => answers[q.id]);
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName: studentName.trim(),
          studentId: studentId.trim(),
          answers: orderedAnswers,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "채점 중 오류가 발생했습니다.");
        return;
      }

      onSubmitSuccess(data as QuizGradeResponse);
    } catch {
      setSubmitError("서버와 통신하는 중 오류가 발생했습니다. 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getResultForQuestion = (
    id: PublicQuizQuestion["id"]
  ): GradedQuestionResult | undefined => {
    return gradeResult?.results.find((r) => r.id === id);
  };

  return (
    <section id="quiz-section" className="scroll-mt-24 space-y-6">
      {/* Quiz Header Banner */}
      <div className="bg-[#142447] text-white rounded-2xl p-6 sm:p-7 shadow-md border border-[#23396B]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-block text-xs font-bold text-[#F5C451] uppercase tracking-wider mb-1.5">
              STEP 02 · 실력 확인 퀴즈
            </span>
            <h2 className="text-xl sm:text-2xl font-bold">
              파이썬 함수 5문항 평가
            </h2>
            <p className="text-sm text-slate-300 mt-1">
              문항당 20점, 총 {maxScore}점 만점입니다. 코드를 눈으로 읽고 알맞은
              답을 골라 보세요.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-[#0F1B36] px-5 py-3.5 rounded-xl border border-[#C8962E]/40">
            <div>
              <div className="text-[11px] text-slate-300">풀이 현황</div>
              <div className="text-lg sm:text-xl font-bold text-[#F5C451]">
                {answeredCount} / {questions.length}문항
              </div>
            </div>
            {gradeResult && (
              <>
                <div className="h-9 w-px bg-white/15" />
                <div>
                  <div className="text-[11px] text-slate-300">최종 점수</div>
                  <div className="text-lg sm:text-xl font-bold text-emerald-300">
                    {gradeResult.totalScore}점
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        {quizStarted && (
          <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
              <span className="px-2.5 py-1 rounded-lg bg-[#0F1B36] border border-white/15 font-semibold text-[#F5C451]">
                응시자: {studentName} ({studentId})
              </span>
              {!gradeResult && (
                <button
                  type="button"
                  onClick={onEditStudentInfo}
                  className="text-xs text-slate-300 underline hover:text-white cursor-pointer"
                >
                  정보 수정
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <span className="text-xs text-slate-300 shrink-0">
                진행률 {Math.round((answeredCount / questions.length) * 100)}%
              </span>
              <div className="flex-1 sm:w-36 h-2 bg-[#0F1B36] rounded-full overflow-hidden border border-white/10">
                <div
                  className="h-full bg-gradient-to-r from-[#C8962E] to-[#F5C451] transition-all duration-300"
                  style={{
                    width: `${(answeredCount / questions.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* [1. 학생 정보 입력] Before starting quiz */}
      {!quizStarted ? (
        <form
          onSubmit={handleStartFormSubmit}
          noValidate
          className="bg-white rounded-2xl border-2 border-[#142447]/15 p-6 sm:p-8 shadow-sm space-y-5"
        >
          <div>
            <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-full bg-[#FBF4E2] text-[#8E6514] border border-[#E7CE91] mb-2">
              학생 정보 입력 (필수)
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-[#142447]">
              퀴즈를 시작하기 전에 이름과 학번을 입력해 주세요
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              입력하신 정보는 채점 결과표에 함께 표시됩니다.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="student-name"
                className="block text-sm font-bold text-[#142447] mb-1.5"
              >
                이름 <span className="text-rose-600">*</span>
              </label>
              <input
                id="student-name"
                type="text"
                required
                value={studentName}
                onChange={(e) => {
                  onChangeStudentInfo(e.target.value, studentId);
                  if (infoError) setInfoError(null);
                }}
                placeholder="예: 김민수"
                className="w-full px-4 py-3 rounded-xl bg-[#FAF8F3] border border-[#D8D0C0] text-sm text-[#172033] placeholder:text-slate-400 focus:outline-none focus:border-[#142447] focus:ring-2 focus:ring-[#C8962E]/30"
              />
            </div>

            <div>
              <label
                htmlFor="student-id"
                className="block text-sm font-bold text-[#142447] mb-1.5"
              >
                학번 <span className="text-rose-600">*</span>
              </label>
              <input
                id="student-id"
                type="text"
                required
                value={studentId}
                onChange={(e) => {
                  onChangeStudentInfo(studentName, e.target.value);
                  if (infoError) setInfoError(null);
                }}
                placeholder="예: 20260101"
                className="w-full px-4 py-3 rounded-xl bg-[#FAF8F3] border border-[#D8D0C0] text-sm text-[#172033] placeholder:text-slate-400 focus:outline-none focus:border-[#142447] focus:ring-2 focus:ring-[#C8962E]/30"
              />
            </div>
          </div>

          {infoError && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-300 px-4 py-3 text-sm font-medium text-rose-800"
            >
              {infoError}
            </div>
          )}

          <div className="pt-1 flex justify-end">
            <button
              type="submit"
              className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#142447] text-[#F5C451] hover:bg-[#1F3566] text-sm sm:text-base font-bold transition-colors shadow-sm cursor-pointer border border-[#C8962E]/40"
            >
              퀴즈 시작하기 →
            </button>
          </div>
        </form>
      ) : (
        <>
          {/* [3. 결과 화면 디자인] Centered dignified celebratory score card */}
          {gradeResult && (
            <div className="rounded-2xl bg-white border-2 border-[#C8962E] shadow-md overflow-hidden">
              {/* Top Navy/Gold Ribbon */}
              <div className="bg-gradient-to-r from-[#142447] via-[#1C3261] to-[#142447] px-6 py-4 text-center border-b border-[#C8962E]/50">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C8962E] text-[#142447] text-xs font-bold">
                  <span aria-hidden="true">★</span>
                  <span>03 학습 완료 · 채점 결과표</span>
                </span>
                <p className="text-sm text-slate-200 mt-2">
                  <strong className="text-white">
                    {gradeResult.studentName}
                  </strong>{" "}
                  ({gradeResult.studentId}) 님의 평가 결과입니다.
                </p>
              </div>

              {/* Centered Big Score & Counts */}
              <div className="px-6 py-8 sm:py-10 text-center bg-gradient-to-b from-[#FAF8F3] to-white space-y-6">
                <div>
                  <div className="text-xs font-bold tracking-widest uppercase text-[#8E6514] mb-2">
                    TOTAL SCORE
                  </div>
                  <div className="inline-flex items-baseline justify-center gap-2">
                    <span className="text-5xl sm:text-6xl font-extrabold text-[#142447] tracking-tight">
                      {gradeResult.totalScore}점
                    </span>
                    <span className="text-lg sm:text-xl font-semibold text-slate-500">
                      / {gradeResult.maxScore}점 만점
                    </span>
                  </div>
                </div>

                {/* Correct & Wrong Counts */}
                <div className="inline-flex flex-wrap items-center justify-center gap-3">
                  <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-bold">
                    정답 {gradeResult.correctCount}개
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm font-bold">
                    오답 {gradeResult.wrongCount}개
                  </div>
                </div>

                {/* Overall Score Feedback */}
                <div className="max-w-xl mx-auto rounded-2xl bg-[#FBF4E2] border border-[#E7CE91] px-5 py-4">
                  <div className="text-[11px] font-bold text-[#8E6514] mb-1">
                    종합 피드백
                  </div>
                  <p className="text-base sm:text-lg font-bold text-[#142447] leading-relaxed">
                    {gradeResult.overallFeedback}
                  </p>
                </div>

                {/* Google Sheets Save Status */}
                {typeof gradeResult.saved === "boolean" && (
                  <div
                    role="status"
                    className={`max-w-xl mx-auto rounded-xl px-4 py-3 text-sm font-semibold border ${
                      gradeResult.saved
                        ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                        : "bg-amber-50 border-amber-300 text-amber-950"
                    }`}
                  >
                    {gradeResult.saved
                      ? "✓ 학습 결과가 저장되었습니다."
                      : "⚠ 점수는 확인했지만 구글 시트 저장에 실패했습니다."}
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  {onScrollToConcepts && (
                    <button
                      type="button"
                      onClick={onScrollToConcepts}
                      className="px-4 py-2.5 rounded-xl bg-white border border-[#D4CCB8] text-[#142447] hover:bg-[#F2EFE7] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                    >
                      ↑ 개념 설명 다시 보기
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitError(null);
                      onResetQuiz();
                    }}
                    className="px-6 py-2.5 rounded-xl bg-[#142447] text-[#F5C451] hover:bg-[#1F3566] text-sm font-bold transition-colors cursor-pointer shadow-sm border border-[#C8962E]/40"
                  >
                    다시 풀기 ↺
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* [3. 퀴즈 화면] 5 Question Cards */}
          <div className="space-y-5">
            {questions.map((q) => {
              const selectedChoice = answers[q.id];
              const qResult = getResultForQuestion(q.id);
              const isGraded = Boolean(qResult);

              const cardBorderClass = isGraded
                ? qResult?.isCorrect
                  ? "border-2 border-emerald-500 bg-emerald-50/20"
                  : "border-2 border-rose-500 bg-rose-50/20"
                : "border border-[#E5DFD2] bg-white";

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl p-5 sm:p-7 shadow-sm space-y-4 transition-colors ${cardBorderClass}`}
                >
                  {/* Question Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-md bg-[#142447] text-[#F5C451] text-xs font-bold">
                        Q{q.number}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        배점 {q.points}점
                      </span>
                    </div>

                    {isGraded && qResult ? (
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full ${
                          qResult.isCorrect
                            ? "bg-emerald-600 text-white"
                            : "bg-rose-600 text-white"
                        }`}
                      >
                        {qResult.isCorrect
                          ? `정답 (+${qResult.earnedPoints}점)`
                          : "오답 (0점)"}
                      </span>
                    ) : (
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          selectedChoice
                            ? "bg-[#FBF4E2] text-[#8E6514] border border-[#E7CE91]"
                            : "bg-[#F2EFE7] text-slate-500"
                        }`}
                      >
                        {selectedChoice ? `${selectedChoice} 선택됨` : "미응답"}
                      </span>
                    )}
                  </div>

                  {/* Question Text */}
                  <h3 className="text-base sm:text-lg font-bold text-[#142447] leading-snug">
                    {q.question}
                  </h3>

                  {/* Dark Code Box (font-mono, read-only for quiz) */}
                  {q.code && <CodeBox code={q.code} title={`Q${q.number} 코드`} />}

                  {/* A, B, C Radio Options */}
                  <fieldset
                    disabled={isGraded}
                    aria-label={`Q${q.number} 선택지`}
                    className="space-y-2.5"
                  >
                    {q.choices.map((choice) => {
                      const isSelected = selectedChoice === choice.key;
                      const isCorrectAnswer =
                        qResult && qResult.correctAnswer === choice.key;

                      let optionStyle =
                        "bg-[#FAF8F3] border-[#E0D8C8] text-[#172033] hover:border-[#142447]";

                      if (isGraded && qResult) {
                        if (qResult.isCorrect && isSelected) {
                          optionStyle =
                            "bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold";
                        } else if (!qResult.isCorrect && isSelected) {
                          optionStyle =
                            "bg-rose-50 border-rose-500 text-rose-950 font-semibold";
                        } else if (isCorrectAnswer) {
                          optionStyle =
                            "bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold";
                        } else {
                          optionStyle =
                            "bg-white/70 border-[#EAE3D5] text-slate-500";
                        }
                      } else if (isSelected) {
                        optionStyle =
                          "bg-[#FBF4E2] border-[#C8962E] text-[#142447] font-semibold shadow-xs";
                      }

                      return (
                        <label
                          key={choice.key}
                          className={`flex items-center gap-3 p-3.5 rounded-xl border text-sm sm:text-[15px] transition-all ${
                            isGraded ? "cursor-default" : "cursor-pointer"
                          } ${optionStyle}`}
                        >
                          <input
                            type="radio"
                            name={`quiz-${q.id}`}
                            value={choice.key}
                            checked={isSelected}
                            onChange={() => onSelectAnswer(q.id, choice.key)}
                            className="w-4 h-4 accent-[#142447] shrink-0"
                          />
                          <span className="w-6 h-6 rounded-full bg-white border border-[#D4CCB8] text-[#142447] text-xs font-bold flex items-center justify-center shrink-0">
                            {choice.key}
                          </span>
                          <span className="leading-snug">{choice.text}</span>
                        </label>
                      );
                    })}
                  </fieldset>

                  {/* [1. 문항별 피드백] Under each question */}
                  {isGraded && qResult && (
                    <div
                      className={`rounded-xl p-4 text-sm leading-relaxed border space-y-1.5 ${
                        qResult.isCorrect
                          ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                          : "bg-rose-50 border-rose-300 text-rose-950"
                      }`}
                    >
                      {qResult.isCorrect ? (
                        <>
                          <div className="font-bold flex items-center gap-1.5">
                            <span>✓</span>
                            <span>정답입니다! (+{qResult.earnedPoints}점)</span>
                          </div>
                          <p className="text-emerald-900">{qResult.feedback}</p>
                        </>
                      ) : (
                        <>
                          <div className="font-bold flex items-center gap-1.5">
                            <span>✕</span>
                            <span>
                              오답입니다. 정답은{" "}
                              <span className="underline">
                                {qResult.correctAnswer}
                              </span>
                              입니다.
                            </span>
                          </div>
                          <p className="font-medium text-rose-900">
                            {qResult.feedback}
                          </p>
                          {qResult.explanation && (
                            <p className="text-xs sm:text-sm text-rose-800/90 pt-1 border-t border-rose-200/80">
                              해설: {qResult.explanation}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Submit / Reset Footer */}
          <div className="bg-white rounded-2xl border border-[#E5DFD2] p-5 sm:p-6 shadow-sm space-y-4">
            {submitError && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 border border-rose-300 px-4 py-3 text-sm font-medium text-rose-800"
              >
                {submitError}
              </div>
            )}

            {!gradeResult ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm text-slate-600 text-center sm:text-left">
                  현재{" "}
                  <strong className="text-[#142447]">
                    {answeredCount} / {questions.length}문항
                  </strong>
                  을 선택했습니다.{" "}
                  {!allAnswered && (
                    <span className="text-[#8E6514] font-medium">
                      모든 문제에 답해야 제출할 수 있어요.
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  {answeredCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitError(null);
                        onResetQuiz();
                      }}
                      className="px-4 py-3 rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] text-[#142447] hover:bg-[#F2EFE7] text-sm font-semibold transition-colors cursor-pointer"
                    >
                      다시 풀기
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleGradeSubmit}
                    disabled={!allAnswered || isSubmitting}
                    className={`flex-1 sm:flex-none px-7 py-3 rounded-xl text-sm sm:text-base font-bold transition-all ${
                      allAnswered && !isSubmitting
                        ? "bg-[#142447] text-[#F5C451] hover:bg-[#1F3566] shadow-md cursor-pointer border border-[#C8962E]/40"
                        : "bg-slate-200 text-slate-500 cursor-not-allowed"
                    }`}
                  >
                    {isSubmitting ? "채점 중..." : "답안 제출 및 채점하기"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm font-medium text-[#142447]">
                  결과가 유지되고 있습니다. 다시 도전하려면{" "}
                  <strong>[다시 풀기]</strong>를 눌러 주세요.
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitError(null);
                    onResetQuiz();
                  }}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#C8962E] text-[#142447] hover:bg-[#dfb046] text-sm font-bold transition-colors cursor-pointer shadow-sm"
                >
                  다시 풀기 ↺
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
