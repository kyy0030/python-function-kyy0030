import { PUBLIC_QUIZ_QUESTIONS } from "@/lib/quizTypes";

// Server-only answer key, explanations, and per-question feedback pools
const ANSWER_KEY = [
  {
    id: "q1",
    answer: "A",
    explanation:
      'hello()로 함수를 호출하면 함수 안의 print("안녕")이 실행되어 "안녕"이 출력됩니다.',
    correctFeedbacks: [
      "함수를 정의한 뒤 hello()로 호출하면 안의 코드가 실행된다는 점을 정확하게 이해했어요!",
      "자판기 버튼을 누르듯 hello() 호출로 '안녕'이 출력되는 과정을 멋지게 예측했어요!",
    ],
    wrongFeedbacks: [
      "괜찮아요! 코드 마지막 줄에 hello()로 함수를 호출하고 있다는 점을 다시 살펴보세요.",
      "거의 다 왔어요! 함수를 정의하는 것뿐만 아니라 아래에서 hello()를 불러 실행해야 출력된다는 점을 기억해 보세요.",
    ],
  },
  {
    id: "q2",
    answer: "B",
    explanation:
      "파이썬에서 함수를 새로 정의할 때는 define의 약자인 def 명령어를 사용합니다.",
    correctFeedbacks: [
      "함수를 정의할 때 define의 줄임말인 def 키워드를 사용한다는 핵심 문법을 잘 기억하고 있어요!",
      "return, print와 헷갈리지 않고 함수를 만드는 명령어 def를 정확하게 골라냈어요!",
    ],
    wrongFeedbacks: [
      "괜찮아요! return이나 print는 함수 안에서 쓰이고, 함수를 처음 만들 때는 '정의하다(define)'의 줄임말을 쓴다는 점을 떠올려 보세요.",
      "조금만 더 생각해 볼까요? 새로운 함수의 시작을 알릴 때 def를 적는다는 개념을 다시 확인해 보세요.",
    ],
  },
  {
    id: "q3",
    answer: "B",
    explanation:
      'greet("민수")를 호출하면 매개변수 name에 "민수"가 전달되어 "안녕 민수"가 출력됩니다.',
    correctFeedbacks: [
      "매개변수 name에 전달값 '민수'가 들어가서 '안녕 민수'가 되는 흐름을 정확히 파악했어요!",
      "매개변수의 이름 대신 실제로 건네준 값이 출력된다는 원리를 아주 잘 이해하고 있어요!",
    ],
    wrongFeedbacks: [
      '괜찮아요! 출력할 때 매개변수 이름(name)이 그대로 나오는 게 아니라 전달한 값("민수")이 들어간다는 점을 기억해 보세요.',
      '거의 다 왔어요! print("안녕", name)에서 "안녕"이 먼저, name에 담긴 "민수"가 그다음에 나온다는 순서를 확인해 보세요.',
    ],
  },
  {
    id: "q4",
    answer: "C",
    explanation:
      "return은 함수가 계산한 결과값을 함수를 호출한 곳으로 돌려주는 역할을 합니다.",
    correctFeedbacks: [
      "return이 함수의 계산 결과를 호출한 곳으로 돌려주는 핵심 역할을 정확히 짚어냈어요!",
      "화면에 보여 주는 print와 값을 되돌려주는 return의 차이를 완벽하게 구분했어요!",
    ],
    wrongFeedbacks: [
      "괜찮아요! 화면에 글자를 출력하는 것은 print()이고, return은 값을 밖으로 돌려주는 역할이라는 점을 떠올려 보세요.",
      "조금만 더 생각해 볼까요? return은 함수를 반복시키는 명령어가 아니라 계산 결과를 되돌려주는 키워드예요.",
    ],
  },
  {
    id: "q5",
    answer: "A",
    explanation:
      "add(2, 3)이 2 + 3의 계산 결과인 5를 돌려주고, print(5)가 실행되어 5가 출력됩니다.",
    correctFeedbacks: [
      "add(2, 3)이 돌려준 반환값 5를 print()가 받아 출력하는 두 단계의 흐름을 완벽히 읽었어요!",
      "문자열을 이어 붙이는 게 아니라 숫자 2와 3이 더해져 5가 반환된다는 계산 과정을 정확하게 맞혔어요!",
    ],
    wrongFeedbacks: [
      "괜찮아요! 숫자 2와 3을 나란히 이어 붙이는(23) 게 아니라, a + b로 실제 덧셈을 계산해 돌려준다는 점을 확인해 보세요.",
      "거의 다 왔어요! add(2, 3) 자리가 return a + b의 계산 결과로 바뀐 뒤 print()가 실행된다는 점을 다시 생각해 보세요.",
    ],
  },
];

const POINTS_PER_QUESTION = 20;
const MAX_FIELD_LENGTH = 50;
const MAX_COMMENT_LENGTH = 500;

function isValidChoice(value) {
  return value === "A" || value === "B" || value === "C";
}

function getOverallFeedback(score) {
  if (score === 100) {
    return "완벽합니다! 함수의 핵심 개념을 모두 이해했어요!";
  }
  if (score >= 80) {
    return "훌륭해요! 함수의 기본 원리를 잘 이해하고 있습니다.";
  }
  if (score >= 60) {
    return "좋은 출발이에요! 틀린 문제를 다시 살펴보면 더 잘할 수 있어요.";
  }
  if (score === 0) {
    return "끝까지 5문제를 모두 풀어 완주한 노력이 정말 멋져요! 개념 설명을 천천히 다시 읽고 도전해 보세요.";
  }
  return "도전한 것만으로도 좋아요! 개념 설명을 다시 읽고 도전해 보세요.";
}

function pickOne(options) {
  return options[Math.floor(Math.random() * options.length)];
}

async function sendToGoogleSheet({
  studentName,
  studentId,
  studentDepartment,
  questionResults,
  correctCount,
  score,
  evaluationComment1,
  evaluationComment2,
}) {
  const sheetUrl = process.env.SHEET_URL;
  const sheetToken = process.env.SHEET_TOKEN;

  if (!sheetUrl || !sheetToken) {
    return false;
  }

  try {
    const parsedUrl = new URL(sheetUrl);
    if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
      return false;
    }
  } catch {
    return false;
  }

  try {
    const sheetRes = await fetch(sheetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        studentName,
        studentId,
        studentDepartment,
        questionResults,
        correctCount,
        score,
        evaluationComment1,
        evaluationComment2,
        token: sheetToken,
      }),
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });

    if (!sheetRes.ok) {
      return false;
    }

    const sheetJson = await sheetRes.json().catch(() => null);
    return Boolean(sheetJson && sheetJson.ok === true);
  } catch {
    return false;
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "요청 형식이 올바르지 않습니다." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json(
      { error: "잘못된 요청 데이터입니다." },
      { status: 400 }
    );
  }

  const trimmedName =
    typeof body.studentName === "string" ? body.studentName.trim() : "";
  const trimmedId =
    typeof body.studentId === "string" ? body.studentId.trim() : "";
  const trimmedDepartment =
    typeof body.studentDepartment === "string"
      ? body.studentDepartment.trim()
      : "";

  if (!trimmedName || !trimmedId || !trimmedDepartment) {
    return Response.json(
      { error: "이름, 학번, 학과를 모두 입력해 주세요." },
      { status: 400 }
    );
  }

  if (
    trimmedName.length > MAX_FIELD_LENGTH ||
    trimmedId.length > MAX_FIELD_LENGTH ||
    trimmedDepartment.length > MAX_FIELD_LENGTH
  ) {
    return Response.json(
      { error: "이름, 학번, 학과는 각각 50자 이하로 입력해 주세요." },
      { status: 400 }
    );
  }

  const submittedAnswers = body.answers;
  if (
    !Array.isArray(submittedAnswers) ||
    submittedAnswers.length !== PUBLIC_QUIZ_QUESTIONS.length
  ) {
    return Response.json(
      { error: "5개 문항의 답안을 모두 선택해 주세요." },
      { status: 400 }
    );
  }

  for (let i = 0; i < submittedAnswers.length; i++) {
    if (!isValidChoice(submittedAnswers[i])) {
      return Response.json(
        { error: `Q${i + 1} 문항의 답안이 올바르지 않습니다.` },
        { status: 400 }
      );
    }
  }

  const trimmedComment1 =
    typeof body.evaluationComment1 === "string"
      ? body.evaluationComment1.trim()
      : "";
  const trimmedComment2 =
    typeof body.evaluationComment2 === "string"
      ? body.evaluationComment2.trim()
      : "";

  if (
    trimmedComment1.length > MAX_COMMENT_LENGTH ||
    trimmedComment2.length > MAX_COMMENT_LENGTH
  ) {
    return Response.json(
      { error: "웹앱 학습 후기는 각 500자 이하로 작성해 주세요." },
      { status: 400 }
    );
  }

  // Always calculate questionResults, correctCount, and score exclusively on the server
  const results = [];
  const questionResults = [];
  let correctCount = 0;

  for (let i = 0; i < ANSWER_KEY.length; i++) {
    const entry = ANSWER_KEY[i];
    const selected = submittedAnswers[i];
    const isCorrect = selected === entry.answer;
    const earnedPoints = isCorrect ? POINTS_PER_QUESTION : 0;

    if (isCorrect) {
      correctCount += 1;
      questionResults.push("O");
    } else {
      questionResults.push("X");
    }

    const feedback = isCorrect
      ? pickOne(entry.correctFeedbacks)
      : pickOne(entry.wrongFeedbacks);

    results.push({
      id: entry.id,
      selectedAnswer: selected,
      isCorrect,
      earnedPoints,
      feedback,
      correctAnswer: isCorrect ? undefined : entry.answer,
      explanation: isCorrect ? undefined : entry.explanation,
    });
  }

  const totalQuestions = ANSWER_KEY.length;
  const wrongCount = totalQuestions - correctCount;
  const totalScore = correctCount * POINTS_PER_QUESTION;

  // Send graded result & evaluation comments to Google Sheets Apps Script
  const saved = await sendToGoogleSheet({
    studentName: trimmedName,
    studentId: trimmedId,
    studentDepartment: trimmedDepartment,
    questionResults,
    correctCount,
    score: totalScore,
    evaluationComment1: trimmedComment1,
    evaluationComment2: trimmedComment2,
  });

  return Response.json({
    studentName: trimmedName,
    studentId: trimmedId,
    studentDepartment: trimmedDepartment,
    questionResults,
    totalScore,
    maxScore: totalQuestions * POINTS_PER_QUESTION,
    correctCount,
    wrongCount,
    totalQuestions,
    overallFeedback: getOverallFeedback(totalScore),
    results,
    saved,
    saveMessage: saved
      ? "학습 결과가 저장되었습니다."
      : "점수는 확인했지만 구글 시트 저장에 실패했습니다.",
  });
}
