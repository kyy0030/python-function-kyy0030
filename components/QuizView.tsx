"use client";

import React, { useState } from "react";
import {
  ChoiceKey,
  GradedQuestionResult,
  PublicQuizQuestion,
  QuizGradeResponse,
} from "@/lib/quizTypes";
import CodeBox from "./CodeBox";

const MAX_STUDENT_INFO_LENGTH = 50;
const MAX_COMMENT_LENGTH = 500;

interface QuizViewProps {
  questions: PublicQuizQuestion[];
  studentName: string;
  studentId: string;
  studentDepartment: string;
  quizStarted: boolean;
  answers: Partial<Record<PublicQuizQuestion["id"], ChoiceKey>>;
  evaluationComment1: string;
  evaluationComment2: string;
  gradeResult: QuizGradeResponse | null;
  onChangeStudentInfo: (
    name: string,
    studentId: string,
    studentDepartment: string
  ) => void;
  onStartQuiz: () => void;
  onSelectAnswer: (
    questionId: PublicQuizQuestion["id"],
    choice: ChoiceKey
  ) => void;
  onChangeEvaluationComments: (comment1: string, comment2: string) => void;
  onSubmitSuccess: (result: QuizGradeResponse) => void;
  onResetQuiz: () => void;
  onEditStudentInfo: () => void;
  onScrollToConcepts?: () => void;
}

export default function QuizView({
  questions,
  studentName,
  studentId,
  studentDepartment,
  quizStarted,
  answers,
  evaluationComment1,
  evaluationComment2,
  gradeResult,
  onChangeStudentInfo,
  onStartQuiz,
  onSelectAnswer,
  onChangeEvaluationComments,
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
  const trimmedComment1 = evaluationComment1.trim();
  const trimmedComment2 = evaluationComment2.trim();
  const commentsLengthValid =
    trimmedComment1.length <= MAX_COMMENT_LENGTH &&
    trimmedComment2.length <= MAX_COMMENT_LENGTH;
  const canSubmit = allAnswered && commentsLengthValid;
  const maxScore = questions.reduce((sum, q) => sum + q.points, 0);

  const handleStartFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tName = studentName.trim();
    const tId = studentId.trim();
    const tDept = studentDepartment.trim();

    if (!tName || !tId || !tDept) {
      setInfoError(
        "이름, 학번, 학과는 모두 필수 입력 항목입니다. 모두 입력해 주세요."
      );
      return;
    }
    if (
      tName.length > MAX_STUDENT_INFO_LENGTH ||
      tId.length > MAX_STUDENT_INFO_LENGTH ||
      tDept.length > MAX_STUDENT_INFO_LENGTH
    ) {
      setInfoError("이름, 학번, 학과는 각각 50자 이하로 입력해 주세요.");
      return;
    }
    setInfoError(null);
    onStartQuiz();
  };

  const handleGradeSubmit = async () => {
    const tName = studentName.trim();
    const tId = studentId.trim();
    const tDept = studentDepartment.trim();

    if (!tName || !tId || !tDept) {
      setSubmitError("이름, 학번, 학과를 모두 입력해 주세요.");
      return;
    }

    if (!allAnswered) {
      setSubmitError(
        `모든 문제에 답해야 제출할 수 있습니다. (현재 ${answeredCount}/${questions.length}문항 완료)`
      );
      return;
    }

    if (
      trimmedComment1.length > MAX_COMMENT_LENGTH ||
      trimmedComment2.length > MAX_COMMENT_LENGTH
    ) {
      setSubmitError("웹앱 학습 후기는 각 500자 이하로 작성해 주세요.");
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
          studentName: tName,
          studentId: tId,
          studentDepartment: tDept,
          answers: orderedAnswers,
          evaluationComment1: trimmedComment1,
          evaluationComment2: trimmedComment2,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "채점 중 오류가 발생했습니다.");
        return;
      }

      onSubmitSuccess(data as QuizGradeResponse);
    } catch {
      setSubmitError(
        "서버와 통신하는 중 오류가 발생했습니다. 다시 시도해 주세요."
      );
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
      <div className="bg-[#0D1526] text-white rounded-2xl p-6 sm:p-7 shadow-sm border border-neutral-800">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-block text-xs font-bold text-[#8D9CA6] uppercase tracking-wider mb-1.5">
              STEP 02 · 실력 확인 퀴즈
            </span>
            <h2 className="text-xl sm:text-2xl font-bold">
              파이썬 함수 5문항 평가
            </h2>
            <p className="text-sm text-neutral-300 mt-1">
              문항당 20점, 총 {maxScore}점 만점입니다. 코드를 눈으로 읽고 알맞은
              답을 골라 보세요.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-white/5 px-5 py-3.5 rounded-xl border border-[#8D9CA6]/30">
            <div>
              <div className="text-[11px] text-[#8D9CA6]">풀이 현황</div>
              <div className="text-lg sm:text-xl font-bold text-white">
                {answeredCount} / {questions.length}문항
              </div>
            </div>
            {gradeResult && (
              <>
                <div className="h-9 w-px bg-white/15" />
                <div>
                  <div className="text-[11px] text-[#8D9CA6]">최종 점수</div>
                  <div className="text-lg sm:text-xl font-bold text-[#F2F2F2]">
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
            <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-200">
              <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 font-semibold text-white">
                응시자: {studentName} ({studentId}
                {studentDepartment ? ` · ${studentDepartment}` : ""})
              </span>
              {!gradeResult && (
                <button
                  type="button"
                  onClick={onEditStudentInfo}
                  className="text-xs text-[#8D9CA6] underline hover:text-white cursor-pointer"
                >
                  정보 수정
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <span className="text-xs text-[#8D9CA6] shrink-0">
                진행률 {Math.round((answeredCount / questions.length) * 100)}%
              </span>
              <div className="flex-1 sm:w-36 h-2 bg-neutral-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#304D73] transition-all duration-300"
                  style={{
                    width: `${(answeredCount / questions.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* [학생 정보 입력] Before starting quiz */}
      {!quizStarted ? (
        <form
          onSubmit={handleStartFormSubmit}
          noValidate
          className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-xs space-y-5"
        >
          <div>
            <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-full bg-[#304D73]/10 text-[#304D73] border border-[#8D9CA6]/40 mb-2">
              학생 정보 입력 (필수)
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-[#0D1526]">
              퀴즈를 시작하기 전에 이름, 학번, 학과를 입력해 주세요
            </h3>
            <p className="text-sm text-neutral-600 mt-1">
              입력하신 정보는 채점 결과표에 함께 표시됩니다.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="student-name"
                className="block text-sm font-bold text-[#0D1526] mb-1.5"
              >
                이름 <span className="text-[#304D73]">*</span>
              </label>
              <input
                id="student-name"
                type="text"
                required
                maxLength={MAX_STUDENT_INFO_LENGTH}
                value={studentName}
                onChange={(e) => {
                  onChangeStudentInfo(
                    e.target.value,
                    studentId,
                    studentDepartment
                  );
                  if (infoError) setInfoError(null);
                }}
                placeholder="예: 김민수"
                className="w-full px-4 py-3 rounded-xl bg-neutral-50 border border-neutral-300 text-sm text-[#1A1A1A] placeholder:text-neutral-400 focus:outline-none focus:border-[#304D73] focus:ring-2 focus:ring-[#304D73]/20"
              />
            </div>

            <div>
              <label
                htmlFor="student-id"
                className="block text-sm font-bold text-[#0D1526] mb-1.5"
              >
                학번 <span className="text-[#304D73]">*</span>
              </label>
              <input
                id="student-id"
                type="text"
                required
                maxLength={MAX_STUDENT_INFO_LENGTH}
                value={studentId}
                onChange={(e) => {
                  onChangeStudentInfo(
                    studentName,
                    e.target.value,
                    studentDepartment
                  );
                  if (infoError) setInfoError(null);
                }}
                placeholder="예: 20260101"
                className="w-full px-4 py-3 rounded-xl bg-neutral-50 border border-neutral-300 text-sm text-[#1A1A1A] placeholder:text-neutral-400 focus:outline-none focus:border-[#304D73] focus:ring-2 focus:ring-[#304D73]/20"
              />
            </div>

            <div>
              <label
                htmlFor="student-department"
                className="block text-sm font-bold text-[#0D1526] mb-1.5"
              >
                학과 <span className="text-[#304D73]">*</span>
              </label>
              <input
                id="student-department"
                type="text"
                required
                maxLength={MAX_STUDENT_INFO_LENGTH}
                value={studentDepartment}
                onChange={(e) => {
                  onChangeStudentInfo(studentName, studentId, e.target.value);
                  if (infoError) setInfoError(null);
                }}
                placeholder="예: 건축학과"
                className="w-full px-4 py-3 rounded-xl bg-neutral-50 border border-neutral-300 text-sm text-[#1A1A1A] placeholder:text-neutral-400 focus:outline-none focus:border-[#304D73] focus:ring-2 focus:ring-[#304D73]/20"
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
              className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#304D73] text-white hover:bg-[#0D1526] text-sm sm:text-base font-bold transition-colors shadow-xs cursor-pointer"
            >
              퀴즈 시작하기 →
            </button>
          </div>
        </form>
      ) : (
        <>
          {/* [결과 화면] Calm Monochrome + Point Accent Result Card */}
          {gradeResult && (
            <div className="rounded-2xl bg-white border-2 border-[#304D73] shadow-sm overflow-hidden">
              {/* Top Ink Ribbon */}
              <div className="bg-[#0D1526] px-6 py-4 text-center border-b border-[#304D73]">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#304D73] text-white text-xs font-bold">
                  <span aria-hidden="true">✓</span>
                  <span>03 학습 완료 · 채점 결과표</span>
                </span>
                <p className="text-sm text-neutral-300 mt-2">
                  <strong className="text-white">
                    {gradeResult.studentName}
                  </strong>{" "}
                  ({gradeResult.studentId}
                  {gradeResult.studentDepartment
                    ? ` · ${gradeResult.studentDepartment}`
                    : ""}
                  ) 님의 평가 결과입니다.
                </p>
              </div>

              {/* Centered Big Score & Counts */}
              <div className="px-6 py-8 sm:py-10 text-center bg-gradient-to-b from-neutral-50 to-white space-y-6">
                <div>
                  <div className="text-xs font-bold tracking-widest uppercase text-[#304D73] mb-2">
                    TOTAL SCORE
                  </div>
                  <div className="inline-flex items-baseline justify-center gap-2">
                    <span className="text-5xl sm:text-6xl font-extrabold text-[#0D1526] tracking-tight">
                      {gradeResult.totalScore}점
                    </span>
                    <span className="text-lg sm:text-xl font-semibold text-neutral-500">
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
                <div className="max-w-xl mx-auto rounded-2xl bg-[#304D73]/5 border border-[#8D9CA6]/50 px-5 py-4">
                  <div className="text-[11px] font-bold text-[#304D73] mb-1">
                    종합 피드백
                  </div>
                  <p className="text-base sm:text-lg font-bold text-[#0D1526] leading-relaxed">
                    {gradeResult.overallFeedback}
                  </p>
                </div>

                {/* Google Sheets Save Status */}
                {typeof gradeResult.saved === "boolean" && (
                  <div
                    role="status"
                    className={`max-w-xl mx-auto rounded-xl px-4 py-3 text-sm font-semibold border ${
                      gradeResult.saved
                        ? "bg-neutral-100 border-[#8D9CA6] text-[#0D1526]"
                        : "bg-rose-50 border-rose-300 text-rose-900"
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
                      className="px-4 py-2.5 rounded-xl bg-white border border-neutral-300 text-[#0D1526] hover:bg-neutral-100 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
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
                    className="px-6 py-2.5 rounded-xl bg-[#304D73] text-white hover:bg-[#0D1526] text-sm font-bold transition-colors cursor-pointer shadow-xs"
                  >
                    다시 풀기 ↺
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* [퀴즈 화면] 5 Question Cards */}
          <div className="space-y-5">
            {questions.map((q) => {
              const selectedChoice = answers[q.id];
              const qResult = getResultForQuestion(q.id);
              const isGraded = Boolean(qResult);

              const cardBorderClass = isGraded
                ? qResult?.isCorrect
                  ? "border-2 border-emerald-500 bg-emerald-50/15"
                  : "border-2 border-rose-500 bg-rose-50/15"
                : "border border-neutral-200 bg-white";

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl p-5 sm:p-7 shadow-xs space-y-4 transition-colors ${cardBorderClass}`}
                >
                  {/* Question Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-md bg-[#0D1526] text-white text-xs font-bold">
                        Q{q.number}
                      </span>
                      <span className="text-xs font-semibold text-neutral-500">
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
                            ? "bg-[#304D73]/10 text-[#304D73] border border-[#8D9CA6]/50"
                            : "bg-neutral-100 text-neutral-500"
                        }`}
                      >
                        {selectedChoice ? `${selectedChoice} 선택됨` : "미응답"}
                      </span>
                    )}
                  </div>

                  {/* Question Text */}
                  <h3 className="text-base sm:text-lg font-bold text-[#0D1526] leading-snug">
                    {q.question}
                  </h3>

                  {/* Dark Code Box */}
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
                        "bg-neutral-50 border-neutral-200 text-[#1A1A1A] hover:border-[#304D73]";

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
                            "bg-white border-neutral-200 text-neutral-400";
                        }
                      } else if (isSelected) {
                        optionStyle =
                          "bg-[#304D73]/8 border-[#304D73] text-[#0D1526] font-semibold shadow-xs";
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
                            className="w-4 h-4 accent-[#304D73] shrink-0"
                          />
                          <span className="w-6 h-6 rounded-full bg-white border border-neutral-300 text-[#0D1526] text-xs font-bold flex items-center justify-center shrink-0">
                            {choice.key}
                          </span>
                          <span className="leading-snug">{choice.text}</span>
                        </label>
                      );
                    })}
                  </fieldset>

                  {/* [문항별 자동 칭찬/응원 피드백] */}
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

          {/* [웹앱 학습 후기] Below 5 MCQs, above submit button */}
          <div className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-7 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-4">
              <div>
                <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-full bg-[#304D73]/10 text-[#304D73] border border-[#8D9CA6]/40 mb-1.5">
                  응시자 의견 (선택)
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-[#0D1526]">
                  웹앱 학습 후기
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 mt-0.5">
                  작성하지 않아도 답안 제출이 가능하며, 남겨 주시면 수업 개선에
                  참고합니다.
                </p>
              </div>
              {gradeResult && (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-neutral-100 text-[#304D73] border border-[#8D9CA6]/50">
                  제출 완료된 후기
                </span>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="evaluation-comment-1"
                    className="text-sm font-bold text-[#0D1526]"
                  >
                    학습 콘텐츠에 대한 평가{" "}
                    <span className="text-xs font-normal text-neutral-500">
                      (선택)
                    </span>
                  </label>
                  <span className="text-xs text-neutral-500 font-mono">
                    {evaluationComment1.length} / {MAX_COMMENT_LENGTH}자
                  </span>
                </div>
                <textarea
                  id="evaluation-comment-1"
                  rows={3}
                  disabled={Boolean(gradeResult)}
                  maxLength={MAX_COMMENT_LENGTH}
                  value={evaluationComment1}
                  onChange={(e) => {
                    onChangeEvaluationComments(
                      e.target.value,
                      evaluationComment2
                    );
                    if (submitError) setSubmitError(null);
                  }}
                  placeholder="함수 개념 설명, 시각화, 예제 등에서 좋았던 점을 작성해 주세요."
                  className="w-full px-4 py-3 rounded-xl bg-neutral-50 border border-neutral-300 text-sm text-[#1A1A1A] placeholder:text-neutral-400 focus:outline-none focus:border-[#304D73] focus:ring-2 focus:ring-[#304D73]/20 disabled:opacity-75 disabled:cursor-default resize-y"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="evaluation-comment-2"
                    className="text-sm font-bold text-[#0D1526]"
                  >
                    디자인 및 사용성에 대한 평가{" "}
                    <span className="text-xs font-normal text-neutral-500">
                      (선택)
                    </span>
                  </label>
                  <span className="text-xs text-neutral-500 font-mono">
                    {evaluationComment2.length} / {MAX_COMMENT_LENGTH}자
                  </span>
                </div>
                <textarea
                  id="evaluation-comment-2"
                  rows={3}
                  disabled={Boolean(gradeResult)}
                  maxLength={MAX_COMMENT_LENGTH}
                  value={evaluationComment2}
                  onChange={(e) => {
                    onChangeEvaluationComments(
                      evaluationComment1,
                      e.target.value
                    );
                    if (submitError) setSubmitError(null);
                  }}
                  placeholder="웹앱의 디자인, 화면 구성, 사용 편의성 등에서 좋았던 점을 작성해 주세요."
                  className="w-full px-4 py-3 rounded-xl bg-neutral-50 border border-neutral-300 text-sm text-[#1A1A1A] placeholder:text-neutral-400 focus:outline-none focus:border-[#304D73] focus:ring-2 focus:ring-[#304D73]/20 disabled:opacity-75 disabled:cursor-default resize-y"
                />
              </div>
            </div>
          </div>

          {/* Submit / Reset Footer */}
          <div className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 shadow-xs space-y-4">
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
                <div className="text-sm text-neutral-600 text-center sm:text-left">
                  현재{" "}
                  <strong className="text-[#0D1526]">
                    {answeredCount} / {questions.length}문항
                  </strong>
                  을 선택했습니다.{" "}
                  {!allAnswered ? (
                    <span className="text-[#304D73] font-medium">
                      모든 문제에 답해야 제출할 수 있어요.
                    </span>
                  ) : !commentsLengthValid ? (
                    <span className="text-rose-700 font-medium">
                      웹앱 학습 후기는 각 500자 이하로 작성해 주세요.
                    </span>
                  ) : (
                    <span className="text-[#304D73] font-semibold">
                      제출할 준비가 완료되었습니다!
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  {(answeredCount > 0 ||
                    evaluationComment1.length > 0 ||
                    evaluationComment2.length > 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitError(null);
                        onResetQuiz();
                      }}
                      className="px-4 py-3 rounded-xl border border-neutral-300 bg-neutral-50 text-[#0D1526] hover:bg-neutral-100 text-sm font-semibold transition-colors cursor-pointer"
                    >
                      다시 풀기
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleGradeSubmit}
                    disabled={!canSubmit || isSubmitting}
                    className={`flex-1 sm:flex-none px-7 py-3 rounded-xl text-sm sm:text-base font-bold transition-all ${
                      canSubmit && !isSubmitting
                        ? "bg-[#304D73] text-white hover:bg-[#0D1526] shadow-sm cursor-pointer"
                        : "bg-neutral-200 text-neutral-500 cursor-not-allowed"
                    }`}
                  >
                    {isSubmitting ? "채점 중..." : "답안 제출 및 채점하기"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm font-medium text-[#0D1526]">
                  결과가 유지되고 있습니다. 다시 도전하려면{" "}
                  <strong>[다시 풀기]</strong>를 눌러 주세요.
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitError(null);
                    onResetQuiz();
                  }}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#304D73] text-white hover:bg-[#0D1526] text-sm font-bold transition-colors cursor-pointer shadow-xs"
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
