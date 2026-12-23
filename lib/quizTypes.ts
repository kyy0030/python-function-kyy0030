export type ChoiceKey = "A" | "B" | "C";

export interface PublicQuizChoice {
  key: ChoiceKey;
  text: string;
}

export interface PublicQuizQuestion {
  id: "q1" | "q2" | "q3" | "q4" | "q5";
  number: number;
  points: number;
  question: string;
  code?: string;
  choices: PublicQuizChoice[];
}

export interface GradedQuestionResult {
  id: "q1" | "q2" | "q3" | "q4" | "q5";
  selectedAnswer: ChoiceKey;
  isCorrect: boolean;
  earnedPoints: number;
  feedback: string;
  correctAnswer?: ChoiceKey;
  explanation?: string;
}

export interface QuizGradeResponse {
  studentName: string;
  studentId: string;
  studentDepartment: string;
  questionResults: ("O" | "X")[];
  totalScore: number;
  maxScore: number;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  overallFeedback: string;
  results: GradedQuestionResult[];
  saved: boolean;
  saveMessage: string;
}

export const PUBLIC_QUIZ_QUESTIONS: PublicQuizQuestion[] = [
  {
    id: "q1",
    number: 1,
    points: 20,
    question: "다음 코드를 실행하면 무엇이 출력될까?",
    code: `def hello():
    print("안녕")

hello()`,
    choices: [
      { key: "A", text: "안녕" },
      { key: "B", text: "hello" },
      { key: "C", text: "아무것도 출력되지 않음" },
    ],
  },
  {
    id: "q2",
    number: 2,
    points: 20,
    question: "파이썬에서 함수를 만들 때 사용하는 명령어는 무엇일까?",
    choices: [
      { key: "A", text: "return" },
      { key: "B", text: "def" },
      { key: "C", text: "print" },
    ],
  },
  {
    id: "q3",
    number: 3,
    points: 20,
    question: "다음 코드의 실행 결과는 무엇일까?",
    code: `def greet(name):
    print("안녕", name)

greet("민수")`,
    choices: [
      { key: "A", text: "안녕 name" },
      { key: "B", text: "안녕 민수" },
      { key: "C", text: "민수 안녕" },
    ],
  },
  {
    id: "q4",
    number: 4,
    points: 20,
    question: "return은 어떤 역할을 할까?",
    choices: [
      { key: "A", text: "화면에 글자를 출력한다." },
      { key: "B", text: "함수를 반복 실행한다." },
      { key: "C", text: "함수의 계산 결과를 돌려준다." },
    ],
  },
  {
    id: "q5",
    number: 5,
    points: 20,
    question: "다음 코드를 실행하면 어떤 숫자가 출력될까?",
    code: `def add(a, b):
    return a + b

print(add(2, 3))`,
    choices: [
      { key: "A", text: "5" },
      { key: "B", text: "23" },
      { key: "C", text: "add" },
    ],
  },
];
