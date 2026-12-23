export interface CodeExample {
  id: string;
  title: string;
  caption: string;
  code: string;
  expectedOutput: string;
}

export interface LessonSection {
  heading: string;
  paragraphs: string[];
  bulletPoints?: string[];
  highlightBox?: {
    title: string;
    content: string;
    tone: "info" | "warning" | "tip";
  };
  example?: CodeExample;
}

export interface MiniCheck {
  question: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  duration: string;
  level: "입문" | "기초" | "실전";
  objectives: string[];
  analogy: {
    title: string;
    description: string;
  };
  sections: LessonSection[];
  miniCheck: MiniCheck;
}

export interface QuizQuestion {
  id: string;
  topic: string;
  difficulty: "쉬움" | "보통" | "도전";
  question: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PlaygroundPreset {
  id: string;
  title: string;
  description: string;
  code: string;
}

export const LESSONS: Lesson[] = [
  {
    id: "what-is-function",
    number: 1,
    title: "함수란 무엇인가요? (def 기초)",
    subtitle: "자주 쓰는 코드를 이름 붙여 저장하고 필요할 때마다 꺼내 쓰기",
    duration: "약 8분",
    level: "입문",
    objectives: [
      "함수가 왜 필요한지 일상 속 비유로 이해할 수 있다.",
      "def 키워드로 나만의 첫 파이썬 함수를 만들 수 있다.",
      "함수 정의(만들기)와 함수 호출(실행하기)의 차이를 구분한다.",
    ],
    analogy: {
      title: "함수는 '레시피' 또는 '자판기'와 같아요",
      description:
        "김치찌개를 끓일 때마다 매번 처음부터 설명서를 쓸 필요 없이 '김치찌개 레시피'라고 이름 붙여두면 편하죠. 파이썬에서도 여러 줄의 명령어를 하나로 묶어 이름을 붙여둔 것이 바로 '함수(Function)'입니다.",
    },
    sections: [
      {
        heading: "1. 함수의 기본 생김새 (def)",
        paragraphs: [
          "파이썬에서 함수를 만들 때는 define(정의하다)의 줄임말인 def 키워드로 시작합니다. 함수 이름 뒤에는 괄호 ()와 콜론 :을 꼭 붙여야 해요.",
          "콜론 다음 줄부터는 스페이스 4칸(들여쓰기)을 띄우고 함수가 할 일을 적습니다. 들여쓰기가 된 부분까지만 함수의 내용으로 인정됩니다.",
        ],
        bulletPoints: [
          "def 함수이름(): 형태로 시작합니다.",
          "함수 이름 뒤의 콜론(:)을 빼먹지 마세요.",
          "함수 안의 코드는 반드시 똑같은 간격(보통 스페이스 4칸)으로 들여쓰기 합니다.",
        ],
        example: {
          id: "ex-1-1",
          title: "첫 번째 인사 함수 만들기",
          caption: "함수를 정의한 뒤, 함수 이름()을 적어 두 번 실행해 봅니다.",
          code: `def say_hello():
    print("안녕하세요!")
    print("파이썬 함수 교실에 오신 걸 환영해요.")

# 함수 호출하기 (실행하기)
say_hello()
say_hello()`,
          expectedOutput: `안녕하세요!
파이썬 함수 교실에 오신 걸 환영해요.
안녕하세요!
파이썬 함수 교실에 오신 걸 환영해요.`,
        },
      },
      {
        heading: "2. 정의만 하면 실행되지 않아요!",
        paragraphs: [
          "초보자가 가장 많이 헷갈리는 부분입니다. def로 함수를 만드는 것(정의)은 자판기를 설치하는 것과 같아요. 실제로 버튼을 눌러야(호출) 음료수가 나옵니다.",
          "함수를 실행하려면 반드시 아래쪽에 함수이름()처럼 괄호를 붙여서 불러주어야 합니다.",
        ],
        highlightBox: {
          title: "초보자 주의: 괄호 ()를 잊지 마세요",
          content:
            "say_hello 만 적으면 함수를 실행하지 않고 '함수 자체'만 가리킵니다. 실행하려면 꼭 say_hello() 처럼 괄호를 붙여야 해요.",
          tone: "warning",
        },
        example: {
          id: "ex-1-2",
          title: "정의와 호출 순서 이해하기",
          caption: "파이썬은 위에서 아래로 코드를 읽으므로, 함수를 먼저 정의하고 아래에서 호출해야 합니다.",
          code: `def cheer_up():
    print("오늘도 한 걸음 성장했어요!")

print("수업 시작!")
cheer_up()
print("수업 끝!")`,
          expectedOutput: `수업 시작!
오늘도 한 걸음 성장했어요!
수업 끝!`,
        },
      },
    ],
    miniCheck: {
      question: "다음 코드를 실행하면 화면에 몇 줄이 출력될까요?",
      code: `def welcome():
    print("반갑습니다!")

print("시작")
welcome()`,
      options: ["1줄", "2줄", "3줄", "아무것도 출력되지 않는다"],
      correctIndex: 1,
      explanation:
        "먼저 '시작'이 1줄 출력되고, welcome()을 한 번 호출하여 '반갑습니다!'가 1줄 출력되므로 총 2줄이 출력됩니다.",
    },
  },
  {
    id: "parameters-and-arguments",
    number: 2,
    title: "입력값 전달하기 (매개변수와 인자)",
    subtitle: "상황에 따라 다른 재료로 결과를 만드는 유연한 함수",
    duration: "약 10분",
    level: "입문",
    objectives: [
      "매개변수(Parameter)와 인자(Argument)의 역할을 이해한다.",
      "여러 개의 입력값을 순서대로 또는 이름 지정으로 전달할 수 있다.",
    ],
    analogy: {
      title: "믹서기에 과일을 넣는 것과 같아요",
      description:
        "믹서기라는 함수에 사과를 넣으면 사과 주스가, 딸기를 넣으면 딸기 주스가 나옵니다. 믹서기 투입구 이름이 '매개변수', 실제로 집어넣는 사과·딸기가 '인자'입니다.",
    },
    sections: [
      {
        heading: "1. 매개변수 하나로 맞춤 인사하기",
        paragraphs: [
          "함수를 정의할 때 괄호 () 안에 변수 이름을 적어두면, 함수를 호출할 때 건네받은 값을 그 변수에 담아 사용할 수 있습니다.",
          "이때 함수 괄호 안에 적는 변수를 '매개변수(Parameter)', 실제로 넣어주는 값을 '인자(Argument)'라고 부릅니다.",
        ],
        example: {
          id: "ex-2-1",
          title: "이름을 받아 인사하는 함수",
          caption: "name 매개변수에 서로 다른 문자열을 넣어 호출해 보세요.",
          code: `def greet(name):
    print(f"{name}님, 안녕하세요!")

greet("민수")
greet("지영")`,
          expectedOutput: `민수님, 안녕하세요!
지영님, 안녕하세요!`,
        },
      },
      {
        heading: "2. 여러 개의 매개변수와 키워드 인자",
        paragraphs: [
          "쉼표(,)로 구분하면 매개변수를 2개, 3개 이상도 받을 수 있습니다. 기본적으로 왼쪽부터 순서대로 짝이 지어집니다.",
          "순서가 헷갈릴 때는 introduce(age=20, name=\"하늘\")처럼 매개변수 이름을 직접 지정해서(키워드 인자) 넘겨줄 수도 있어요.",
        ],
        bulletPoints: [
          "위치 인자: 순서에 맞춰 차례대로 값이 들어갑니다.",
          "키워드 인자: 이름=값 형태로 순서와 상관없이 정확히 전달합니다.",
          "매개변수 개수와 넘겨주는 인자 개수가 다르면 TypeError가 발생합니다.",
        ],
        example: {
          id: "ex-2-2",
          title: "두 수를 더하고 자기소개 출력하기",
          caption: "위치 인자와 키워드 인자를 모두 사용해 봅니다.",
          code: `def introduce(name, age):
    print(f"이름: {name}, 나이: {age}살")

introduce("서준", 15)
introduce(age=22, name="유나")`,
          expectedOutput: `이름: 서준, 나이: 15살
이름: 유나, 나이: 22살`,
        },
        highlightBox: {
          title: "핵심 팁: 인자 개수를 맞춰주세요",
          content:
            "def add(a, b): 처럼 매개변수가 2개인 함수를 add(3) 처럼 1개만 넣어 부르면 오류가 발생해요.",
          tone: "tip",
        },
      },
    ],
    miniCheck: {
      question: "다음 코드의 실행 결과로 올바른 것은 무엇인가요?",
      code: `def make_juice(fruit, cups):
    print(f"{fruit} 주스 {cups}잔 준비 완료!")

make_juice("오렌지", 3)`,
      options: [
        "fruit 주스 cups잔 준비 완료!",
        "오렌지 주스 3잔 준비 완료!",
        "3 주스 오렌지잔 준비 완료!",
        "오류가 발생한다",
      ],
      correctIndex: 1,
      explanation:
        "첫 번째 인자 '오렌지'가 fruit에, 두 번째 인자 3이 cups에 들어가 f-string으로 출력됩니다.",
    },
  },
  {
    id: "return-vs-print",
    number: 3,
    title: "결과값 돌려받기 (return vs print)",
    subtitle: "화면에 보여주고 끝낼까, 계산 결과를 되돌려줄까?",
    duration: "약 12분",
    level: "기초",
    objectives: [
      "return 키워드로 함수의 계산 결과를 밖으로 내보낼 수 있다.",
      "print()와 return의 결정적인 차이를 설명할 수 있다.",
      "반환값이 없을 때 None이 되는 이유를 이해한다.",
    ],
    analogy: {
      title: "영수증 보여주기(print) vs 거스름돈 건네주기(return)",
      description:
        "계산원이 화면에 금액을 띄워 보여주는 것은 print()입니다. 내가 실제로 손에 쥐고 다른 가게에서도 쓸 수 있는 돈을 건네주는 것은 return입니다.",
    },
    sections: [
      {
        heading: "1. return으로 결과값 받아서 재사용하기",
        paragraphs: [
          "함수 안에서 계산한 결과를 함수 바깥에서 또 쓰고 싶다면 return을 사용해야 합니다. return을 만나면 함수는 그 값을 호출한 자리로 돌려주고 즉시 종료됩니다.",
          "돌려받은 값은 변수에 저장하거나 다른 계산에 바로 활용할 수 있습니다.",
        ],
        example: {
          id: "ex-3-1",
          title: "사각형 넓이 계산해서 합치기",
          caption: "calc_area 함수가 넓이를 return하므로, 두 넓이를 변수에 저장해 더할 수 있습니다.",
          code: `def calc_area(width, height):
    return width * height

room1 = calc_area(4, 5)
room2 = calc_area(3, 6)
total = room1 + room2

print(f"방 1 넓이: {room1}")
print(f"방 2 넓이: {room2}")
print(f"전체 넓이: {total}")`,
          expectedOutput: `방 1 넓이: 20
방 2 넓이: 18
전체 넓이: 38`,
        },
      },
      {
        heading: "2. return 없이 print만 쓰면 왜 None이 나올까?",
        paragraphs: [
          "만약 함수 안에 return이 없고 print()만 있다면, 화면에 글자는 보이지만 함수가 돌려주는 값(반환값)은 '비어 있음'을 뜻하는 None이 됩니다.",
          "따라서 그 결과를 변수에 담아 더하기 같은 계산을 하려고 하면 오류가 발생해요.",
        ],
        highlightBox: {
          title: "가장 중요한 차이 정리",
          content:
            "print()는 사람이 눈으로 보도록 화면에 출력만 합니다. return은 프로그램이 다음 코드에서 그 값을 계속 쓸 수 있도록 돌려줍니다. return 아래에 쓴 코드는 실행되지 않고 바로 함수가 끝나요!",
          tone: "info",
        },
        example: {
          id: "ex-3-2",
          title: "return 없는 함수의 반환값 확인하기",
          caption: "return이 없는 함수를 변수에 저장해 출력하면 None이 나옵니다.",
          code: `def show_sum(a, b):
    print(a + b)

result = show_sum(10, 20)
print("result 변수에 담긴 값:", result)`,
          expectedOutput: `30
result 변수에 담긴 값: None`,
        },
      },
    ],
    miniCheck: {
      question: "다음 코드에서 final_price에 저장되는 값은 무엇인가요?",
      code: `def double(n):
    return n * 2
    print("계산 끝!")

final_price = double(500)`,
      options: ["500", "1000", "None", "'계산 끝!'"],
      correctIndex: 1,
      explanation:
        "return n * 2가 실행되는 순간 1000을 돌려주고 함수가 즉시 종료됩니다. 아래의 print('계산 끝!')은 실행되지 않습니다.",
    },
  },
  {
    id: "default-and-args",
    number: 4,
    title: "기본값 매개변수와 유연한 인자",
    subtitle: "자주 쓰는 값은 미리 정해두고, 인자 개수도 자유롭게 받기",
    duration: "약 10분",
    level: "기초",
    objectives: [
      "매개변수에 기본값(Default Parameter)을 지정할 수 있다.",
      "기본값이 있는 매개변수와 없는 매개변수의 배치 순서를 안다.",
      "*args로 여러 개의 인자를 한꺼번에 받는 방법을 이해한다.",
    ],
    analogy: {
      title: "카페의 기본 옵션(아이스 / 레귤러)과 같아요",
      description:
        "따로 말하지 않으면 기본 사이즈로 나오고, '라지 사이즈로 주세요'라고 말하면 그에 맞춰 나오는 것과 같습니다.",
    },
    sections: [
      {
        heading: "1. 기본값(Default Value) 설정하기",
        paragraphs: [
          "함수를 정의할 때 매개변수=기본값 형태로 적어두면, 호출할 때 인자를 생략해도 미리 정해둔 기본값이 자동으로 들어갑니다.",
          "단, 기본값이 없는 일반 매개변수를 반드시 왼쪽에, 기본값이 있는 매개변수를 오른쪽에 배치해야 문법 오류가 나지 않습니다.",
        ],
        example: {
          id: "ex-4-1",
          title: "음료 주문 함수에 기본값 넣기",
          caption: "size를 생략하면 기본값 'M'이, 지정하면 지정한 값이 사용됩니다.",
          code: `def order_coffee(menu, size="M"):
    print(f"{menu} ({size} 사이즈) 주문되었습니다.")

order_coffee("아메리카노")
order_coffee("카페라떼", "L")`,
          expectedOutput: `아메리카노 (M 사이즈) 주문되었습니다.
카페라떼 (L 사이즈) 주문되었습니다.`,
        },
      },
      {
        heading: "2. 개수가 정해지지 않은 인자 받기 (*args)",
        paragraphs: [
          "매번 2개만 더할 수도, 5개를 더할 수도 있는 함수를 만들고 싶다면 매개변수 이름 앞에 별표(*)를 하나 붙입니다. 관례적으로 *args라고 많이 씁니다.",
          "함수 안에서는 args를 여러 값이 담긴 묶음(튜플)처럼 반복문이나 sum() 함수와 함께 다룰 수 있어요.",
        ],
        example: {
          id: "ex-4-2",
          title: "몇 개를 넣어도 모두 더해주는 함수",
          caption: "*numbers를 이용해 인자 개수에 상관없이 합계를 구해봅니다.",
          code: `def add_all(*numbers):
    total = 0
    for num in numbers:
        total += num
    return total

print(add_all(1, 2))
print(add_all(10, 20, 30, 40))`,
          expectedOutput: `3
100`,
        },
        highlightBox: {
          title: "매개변수 순서 규칙",
          content:
            "def test(a=1, b): 처럼 기본값 있는 매개변수 뒤에 기본값 없는 매개변수가 오면 SyntaxError가 발생해요. 항상 필수 매개변수를 먼저 쓰세요!",
          tone: "warning",
        },
      },
    ],
    miniCheck: {
      question: "다음 중 올바른 함수 정의는 어느 것인가요?",
      options: [
        "def calc(a=10, b):",
        "def calc(a, b=10):",
        "def calc(a=10, b, c=20):",
        "def calc(*args, a):",
      ],
      correctIndex: 1,
      explanation:
        "기본값이 없는 필수 매개변수(a)를 먼저 적고, 기본값이 있는 매개변수(b=10)를 뒤에 적어야 올바른 문법입니다.",
    },
  },
  {
    id: "variable-scope",
    number: 5,
    title: "변수의 활동 범위 (지역 변수 vs 전역 변수)",
    subtitle: "함수 안의 변수가 함수 밖에서는 왜 보이지 않을까요?",
    duration: "약 9분",
    level: "기초",
    objectives: [
      "지역 변수(Local)와 전역 변수(Global)의 차이를 구분한다.",
      "함수 안에서 만든 변수가 함수가 끝나면 사라지는 이유를 이해한다.",
      "전역 변수에 직접 의존하기보다 매개변수와 return을 쓰는 좋은 습관을 기른다.",
    ],
    analogy: {
      title: "집 안 물건(전역) vs 내 방 서랍 속 일기장(지역)",
      description:
        "거실에 둔 TV(전역 변수)는 가족 누구나 볼 수 있지만, 내 방 서랍 속 메모(지역 변수)는 그 방 안에서만 사용하고 밖에서는 바로 꺼낼 수 없습니다.",
    },
    sections: [
      {
        heading: "1. 함수 안에서 태어난 '지역 변수'",
        paragraphs: [
          "함수 내부에서 새로 만든 변수는 그 함수 안에서만 살아있다가, 함수 실행이 끝나면 깔끔하게 사라집니다. 이를 지역 변수(Local Variable)라고 합니다.",
          "덕분에 여러 함수에서 똑같이 temp나 count 같은 변수 이름을 써도 서로 값이 섞이지 않고 안전합니다.",
        ],
        example: {
          id: "ex-5-1",
          title: "함수 안과 밖의 같은 이름 변수",
          caption: "함수 안의 score와 함수 밖의 score는 이름만 같을 뿐 완전히 별개의 변수입니다.",
          code: `score = 100  # 전역 변수

def update_score():
    score = 50  # 함수 안의 지역 변수
    print("함수 안:", score)

update_score()
print("함수 밖:", score)`,
          expectedOutput: `함수 안: 50
함수 밖: 100`,
        },
      },
      {
        heading: "2. 안전한 함수 설계 습관",
        paragraphs: [
          "함수 안에서는 바깥의 전역 변수 값을 읽을 수는 있지만, 함부로 수정하려고 하면 오류가 나거나 코드가 복잡해집니다.",
          "가장 좋은 방법은 필요한 값을 '매개변수'로 받고, 바뀐 결과를 'return'으로 돌려주는 것입니다. 이렇게 하면 함수가 독립적으로 동작해 버그가 줄어듭니다.",
        ],
        highlightBox: {
          title: "좋은 파이썬 함수의 3원칙",
          content:
            "1) 외부 변수에 기대지 않고 매개변수로 입력받기  2) 한 함수는 한 가지 일만 깔끔하게 처리하기  3) 결과를 return으로 돌려주기",
          tone: "tip",
        },
        example: {
          id: "ex-5-2",
          title: "매개변수와 return으로 점수 올리기",
          caption: "전역 변수를 직접 고치는 대신 값을 넘기고 새 값을 받아 저장합니다.",
          code: `def add_bonus(current_score, bonus):
    return current_score + bonus

my_score = 80
my_score = add_bonus(my_score, 15)
print("보너스 반영 점수:", my_score)`,
          expectedOutput: `보너스 반영 점수: 95`,
        },
      },
    ],
    miniCheck: {
      question: "다음 코드에서 마지막 print(x)는 무엇을 출력할까요?",
      code: `x = 10

def change():
    x = 99

change()
print(x)`,
      options: ["10", "99", "None", "오류가 발생한다"],
      correctIndex: 0,
      explanation:
        "change() 함수 안의 x = 99는 함수 내부에만 존재하는 새로운 지역 변수를 만듭니다. 바깥의 전역 변수 x는 여전히 10입니다.",
    },
  },
  {
    id: "mini-project",
    number: 6,
    title: "실전 프로젝트: 나만의 유틸리티 함수 만들기",
    subtitle: "배운 내용을 조합해 실생활 문제를 해결하는 함수 완성하기",
    duration: "약 12분",
    level: "실전",
    objectives: [
      "조건문(if/elif/else)과 반복문(for)을 함수 안에서 활용할 수 있다.",
      "작은 함수 여러 개를 조합해 더 큰 프로그램을 깔끔하게 작성한다.",
    ],
    analogy: {
      title: "레고 블록처럼 작은 함수들을 조립해요",
      description:
        "할인 금액을 구하는 함수, 배송비를 계산하는 함수를 각각 만들어 두면, 최종 결제 금액을 구하는 함수가 레고처럼 깔끔하게 조립됩니다.",
    },
    sections: [
      {
        heading: "1. 성적 등급 판별 함수 만들기",
        paragraphs: [
          "점수를 입력받아 A, B, C, D 등급을 반환하는 함수입니다. 조건에 따라 return을 만나면 바로 함수를 빠져나가기 때문에 코드가 아주 간결해집니다.",
        ],
        example: {
          id: "ex-6-1",
          title: "점수별 학점 반환 함수",
          caption: "리스트에 담긴 여러 학생의 점수를 반복문으로 확인해 봅니다.",
          code: `def get_grade(score):
    if score >= 90:
        return "A"
    elif score >= 80:
        return "B"
    elif score >= 70:
        return "C"
    else:
        return "D"

scores = [95, 82, 68, 74]
for s in scores:
    grade = get_grade(s)
    print(f"점수 {s}점 -> 등급 {grade}")`,
          expectedOutput: `점수 95점 -> 등급 A
점수 82점 -> 등급 B
점수 68점 -> 등급 D
점수 74점 -> 등급 C`,
        },
      },
      {
        heading: "2. 함수 안에서 다른 함수 부르기 (함수 조합)",
        paragraphs: [
          "한 함수가 모든 계산을 다 하기보다 역할을 나누면 읽기도 쉽고 고치기도 쉽습니다. 아래처럼 할인 가격 계산 함수와 최종 결제 계산 함수를 나누어 보세요.",
        ],
        example: {
          id: "ex-6-2",
          title: "쇼핑몰 최종 결제 금액 계산기",
          caption: "할인가 계산 함수(apply_discount)를 최종 결제 함수(checkout) 안에서 호출합니다.",
          code: `def apply_discount(price, rate=10):
    discount = price * (rate / 100)
    return round(price - discount)

def checkout(price, rate=10):
    discounted = apply_discount(price, rate)
    shipping = 0 if discounted >= 30000 else 3000
    total = discounted + shipping
    print(f"할인가: {discounted}원 / 배송비: {shipping}원")
    return total

final1 = checkout(25000, 10)
print("주문 1 최종 금액:", final1)

final2 = checkout(50000, 20)
print("주문 2 최종 금액:", final2)`,
          expectedOutput: `할인가: 22500원 / 배송비: 3000원
주문 1 최종 금액: 25500
할인가: 40000원 / 배송비: 0원
주문 2 최종 금액: 40000`,
        },
        highlightBox: {
          title: "완주를 축하합니다!",
          content:
            "이제 여러분은 파이썬 함수의 핵심을 모두 배웠어요. 실습 놀이터에서 숫자와 조건을 바꾸어 나만의 함수를 자유롭게 실험해 보세요!",
          tone: "tip",
        },
      },
    ],
    miniCheck: {
      question: "함수 안에서 다른 함수를 호출할 때의 장점으로 가장 거리가 먼 것은?",
      options: [
        "코드의 역할을 작게 나누어 읽기 쉬워진다.",
        "같은 계산 로직을 여러 곳에서 재사용할 수 있다.",
        "들여쓰기를 아예 쓰지 않아도 된다.",
        "문제가 생겼을 때 어느 부분을 고쳐야 할지 찾기 쉽다.",
      ],
      correctIndex: 2,
      explanation:
        "함수를 조합해서 사용하더라도 파이썬에서는 def, if, for 등 블록을 구분하기 위해 반드시 들여쓰기를 지켜야 합니다.",
    },
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    topic: "1단원 · def 기초",
    difficulty: "쉬움",
    question: "파이썬에서 새로운 함수를 정의할 때 맨 앞에 쓰는 키워드는 무엇인가요?",
    options: ["function", "def", "define", "func"],
    correctIndex: 1,
    explanation:
      "파이썬에서는 define의 약자인 def 키워드를 사용해 함수를 정의합니다. (예: def hello():)",
  },
  {
    id: "q2",
    topic: "1단원 · 정의와 호출",
    difficulty: "쉬움",
    question: "다음 코드를 실행했을 때 출력되는 결과는?",
    code: `def say_hi():
    print("안녕!")

print("반가워")`,
    options: ["안녕!\n반가워", "반가워\n안녕!", "반가워", "아무것도 출력되지 않는다"],
    correctIndex: 2,
    explanation:
      "say_hi 함수는 정의만 되었고 한 번도 호출(say_hi())되지 않았습니다. 따라서 바깥의 print('반가워')만 실행됩니다.",
  },
  {
    id: "q3",
    topic: "2단원 · 매개변수",
    difficulty: "쉬움",
    question: "다음 코드의 출력 결과로 올바른 것은?",
    code: `def subtract(a, b):
    print(a - b)

subtract(b=3, a=10)`,
    options: ["-7", "7", "13", "TypeError 발생"],
    correctIndex: 1,
    explanation:
      "키워드 인자를 사용하면 순서가 바뀌어도 이름에 맞춰 전달됩니다. a에 10, b에 3이 들어가므로 10 - 3 = 7이 출력됩니다.",
  },
  {
    id: "q4",
    topic: "3단원 · return vs print",
    difficulty: "보통",
    question: "다음 코드에서 x + 5를 계산할 때 어떤 일이 일어날까요?",
    code: `def add(a, b):
    print(a + b)

x = add(2, 3)
print(x + 5)`,
    options: [
      "5와 10이 차례로 출력된다",
      "10만 출력된다",
      "x가 None이라서 오류가 발생한다",
      "None5가 출력된다",
    ],
    correctIndex: 2,
    explanation:
      "add 함수에는 return 문이 없고 print만 있으므로 x에는 None이 저장됩니다. None과 숫자 5를 더하려고 하면 TypeError가 발생합니다.",
  },
  {
    id: "q5",
    topic: "3단원 · return의 종료 특성",
    difficulty: "보통",
    question: "다음 코드의 실행 결과는 무엇인가요?",
    code: `def check(num):
    if num > 0:
        return "양수"
    return "0 또는 음수"

print(check(5))`,
    options: ["양수", "0 또는 음수", "양수\n0 또는 음수", "None"],
    correctIndex: 0,
    explanation:
      "num이 5이므로 num > 0이 참이 되어 '양수'를 return하고 함수가 즉시 종료됩니다. 아래쪽 return은 실행되지 않습니다.",
  },
  {
    id: "q6",
    topic: "4단원 · 기본값 매개변수",
    difficulty: "보통",
    question: "다음 코드의 출력 결과로 알맞은 것은?",
    code: `def power(base, exp=2):
    return base ** exp

print(power(3), power(2, 3))`,
    options: ["6 6", "9 8", "9 6", "오류 발생"],
    correctIndex: 1,
    explanation:
      "power(3)은 exp를 생략해 기본값 2가 적용되므로 3**2 = 9, power(2, 3)은 exp에 3이 전달되어 2**3 = 8이 됩니다.",
  },
  {
    id: "q7",
    topic: "5단원 · 변수 스코프",
    difficulty: "도전",
    question: "다음 코드 실행 후 출력되는 두 숫자는 무엇인가요?",
    code: `msg = "밖"

def test():
    msg = "안"
    print(msg)

test()
print(msg)`,
    options: ["안 / 안", "밖 / 밖", "안 / 밖", "밖 / 안"],
    correctIndex: 2,
    explanation:
      "test() 내부의 msg는 지역 변수이므로 '안'이 출력되고, 함수 종료 후 바깥의 print(msg)는 전역 변수 '밖'을 출력합니다.",
  },
  {
    id: "q8",
    topic: "6단원 · *args 활용",
    difficulty: "도전",
    question: "다음 코드의 출력 결과는 무엇인가요?",
    code: `def count_items(*items):
    return len(items)

print(count_items("사과", "바나나", "포도"))`,
    options: ["3", "1", "('사과', '바나나', '포도')", "오류 발생"],
    correctIndex: 0,
    explanation:
      "*items는 전달된 3개의 인자를 하나의 묶음으로 받으므로 len(items)는 3을 반환합니다.",
  },
];

export const PLAYGROUND_PRESETS: PlaygroundPreset[] = [
  {
    id: "preset-hello",
    title: "맞춤 인사 함수",
    description: "매개변수와 기본값으로 인사말을 만들어 봅니다.",
    code: `def greet(name, time="아침"):
    return f"좋은 {time}이에요, {name}님!"

print(greet("지민"))
print(greet("준호", "저녁"))`,
  },
  {
    id: "preset-sum",
    title: "1부터 N까지 합계",
    description: "반복문과 return을 함께 사용하는 기초 함수입니다.",
    code: `def sum_to_n(n):
    total = 0
    for i in range(1, n + 1):
        total += i
    return total

print("1~10 합계:", sum_to_n(10))
print("1~100 합계:", sum_to_n(100))`,
  },
  {
    id: "preset-even",
    title: "짝수 / 홀수 판별기",
    description: "조건문과 return으로 숫자의 성격을 판별합니다.",
    code: `def check_even_odd(number):
    if number % 2 == 0:
        return "짝수"
    else:
        return "홀수"

for n in [3, 8, 15, 24]:
    print(f"{n} -> {check_even_odd(n)}")`,
  },
  {
    id: "preset-average",
    title: "*args 평균 점수 계산",
    description: "개수 제한 없이 점수를 받아 평균을 구합니다.",
    code: `def get_average(*scores):
    if len(scores) == 0:
        return 0
    return round(sum(scores) / len(scores), 1)

print("세 과목 평균:", get_average(85, 90, 94))
print("다섯 과목 평균:", get_average(70, 80, 90, 95, 100))`,
  },
  {
    id: "preset-factorial",
    title: "재귀 함수 맛보기 (팩토리얼)",
    description: "함수가 자기 자신을 다시 호출하는 호출 흐름을 확인해 보세요.",
    code: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

result = factorial(5)
print("5! =", result)`,
  },
  {
    id: "preset-discount",
    title: "할인가 & 배송비 계산기",
    description: "두 개의 함수를 조합해 최종 결제 금액을 계산합니다.",
    code: `def calc_discount(price, rate=15):
    return round(price * (1 - rate / 100))

def final_bill(price, rate=15):
    sale = calc_discount(price, rate)
    delivery = 0 if sale >= 30000 else 3000
    return sale + delivery

print("20,000원 상품(15% 할인):", final_bill(20000))
print("45,000원 상품(20% 할인):", final_bill(45000, 20))`,
  },
  {
    id: "preset-list-param",
    title: "리스트를 매개변수로 사용하기",
    description: "리스트 전체를 함수로 넘겨 합계를 구합니다.",
    code: `def get_total(numbers):
    return sum(numbers)

scores = [10, 20, 30]
print(get_total(scores))`,
  },
  {
    id: "preset-dict-param",
    title: "딕셔너리를 매개변수로 사용하기",
    description: "딕셔너리에서 원하는 Key의 값을 조회해 반환합니다.",
    code: `def get_score(student):
    return student["score"]

student_info = {"name": "민수", "score": 90}
print(get_score(student_info))`,
  },
];

export const COMMON_ERRORS = [
  {
    errorName: "SyntaxError (문법 오류)",
    cause: "def greet(name) 뒤에 콜론(:)을 빼먹었거나 괄호를 닫지 않았을 때 발생합니다.",
    badCode: `def greet(name)
    print(name)`,
    goodCode: `def greet(name):
    print(name)`,
  },
  {
    errorName: "IndentationError (들여쓰기 오류)",
    cause: "def 다음 줄에서 들여쓰기를 하지 않았거나 스페이스 간격이 들쑥날쑥할 때 발생합니다.",
    badCode: `def greet():
print("안녕!")`,
    goodCode: `def greet():
    print("안녕!")`,
  },
  {
    errorName: "TypeError (인자 개수 불일치 / None 연산)",
    cause: "필요한 인자를 덜 넘겼거나, return 없는 함수(None)를 숫자와 더하려 할 때 발생합니다.",
    badCode: `def add(a, b):
    print(a + b)

total = add(2, 3) + 5`,
    goodCode: `def add(a, b):
    return a + b

total = add(2, 3) + 5`,
  },
  {
    errorName: "NameError (이름을 찾을 수 없음)",
    cause: "함수 안에서 만든 지역 변수를 함수 바깥에서 부르거나, 함수를 정의하기 전에 호출했을 때 발생합니다.",
    badCode: `def make_num():
    secret = 42

make_num()
print(secret)`,
    goodCode: `def make_num():
    secret = 42
    return secret

val = make_num()
print(val)`,
  },
];

export interface ConceptFlowStep {
  label: string;
  caption: string;
  tone?: "navy" | "gold" | "ivory" | "emerald";
}

export interface ConceptStructureEntry {
  key: string;
  value: string;
  note?: string;
  highlighted?: boolean;
}

export interface ConceptCard {
  id: string;
  badge: string;
  title: string;
  summary: string;
  highlights: { label: string; description: string }[];
  analogyBox?: {
    title: string;
    description: string;
  };
  structureDiagram?: {
    title: string;
    variableName: string;
    entries: ConceptStructureEntry[];
  };
  flowDiagram?: {
    title: string;
    steps: ConceptFlowStep[];
  };
  code?: string;
  expectedOutput?: string;
  runnable?: boolean;
}

export const CONCEPT_CARDS: ConceptCard[] = [
  {
    id: "concept-what",
    badge: "①",
    title: "함수란?",
    summary:
      "여러 명령어를 하나로 묶어 두었다가, 필요할 때마다 불러서 실행할 수 있는 기능입니다. 똑같은 코드를 매번 다시 작성하지 않아도 되어 코드가 깔끔해지고 관리하기 쉬워집니다.",
    highlights: [
      {
        label: "핵심 역할",
        description: "자주 쓰는 여러 줄의 명령어를 하나의 이름으로 묶어 재사용합니다.",
      },
      {
        label: "사용 이유",
        description: "반복 작업을 줄이고 코드의 흐름을 한눈에 알아보기 쉽게 만듭니다.",
      },
    ],
    analogyBox: {
      title: "일상생활 비유: 자판기 버튼",
      description:
        "자판기에서 '커피' 버튼 하나만 누르면 컵이 내려오고, 뜨거운 물과 커피가 순서대로 담겨 나오는 것처럼, 함수도 미리 정해 둔 여러 동작을 한 번에 실행해 주는 버튼과 같습니다.",
    },
  },
  {
    id: "concept-define",
    badge: "②",
    title: "함수 정의",
    summary:
      "파이썬에서 새로운 함수를 만들 때는 def 키워드를 사용합니다. 아래 코드처럼 함수의 이름과 실행할 내용을 미리 약속해 두는 과정을 '함수 정의'라고 합니다.",
    code: `def hello():
    print("안녕하세요")`,
    runnable: false,
    highlights: [
      {
        label: "def",
        description: "define(정의하다)의 줄임말로, 함수를 새로 정의하는 명령어입니다.",
      },
      {
        label: "hello",
        description: "우리가 붙인 함수 이름입니다. 이름 뒤에는 괄호 ()와 콜론 :을 적고, 다음 줄을 들여쓰기합니다.",
      },
    ],
  },
  {
    id: "concept-call",
    badge: "③",
    title: "함수 호출",
    summary:
      "함수를 정의만 해 두면 아직 화면에 아무 일도 일어나지 않습니다. 실제로 함수를 동작시키려면 함수 이름 뒤에 괄호 ()를 붙여 실행해야 하며, 이를 '함수 호출'이라고 합니다.",
    code: `hello()`,
    expectedOutput: "안녕하세요",
    runnable: false,
    highlights: [
      {
        label: "hello()",
        description: "함수 이름 뒤에 괄호 ()를 붙여야 비로소 함수 안의 코드가 실행됩니다.",
      },
      {
        label: "주의할 점",
        description: "괄호 없이 hello만 적으면 함수가 실행되지 않으므로 반드시 ()를 붙여 주세요.",
      },
    ],
  },
  {
    id: "concept-parameter",
    badge: "④",
    title: "매개변수",
    summary:
      "함수에 상황에 맞는 값을 건네주고 싶다면 괄호 안에 변수를 적어 둘 수 있습니다. 아래 예시에서는 인사를 받을 이름을 함수에 전달해 봅니다.",
    code: `def hello(name):
    print("안녕", name)

hello("민수")`,
    expectedOutput: "안녕 민수",
    runnable: true,
    highlights: [
      {
        label: "name (매개변수)",
        description: "함수를 정의할 때 괄호 안에 적어 두어, 밖에서 들어오는 값을 받아 저장하는 변수입니다.",
      },
      {
        label: '"민수" (전달하는 값)',
        description: '함수를 호출할 때 실제로 건네주는 값입니다. "민수"가 name에 들어가 "안녕 민수"가 출력됩니다.',
      },
    ],
  },
  {
    id: "concept-return",
    badge: "⑤",
    title: "반환값",
    summary:
      "함수가 계산한 결과를 화면에 바로 출력하고 끝내는 대신, 그 값을 밖으로 돌려받아 다른 곳에서 쓰고 싶을 때 return을 사용합니다.",
    code: `def add(a, b):
    return a + b

print(add(2, 3))`,
    expectedOutput: "5",
    runnable: true,
    highlights: [
      {
        label: "return",
        description: "계산 결과를 함수를 호출한 곳으로 돌려주는 역할을 합니다.",
      },
      {
        label: "실행 결과: 5",
        description: "add(2, 3)이 2 + 3의 결과인 5를 돌려주고, print(5)가 실행되어 화면에 5가 출력됩니다.",
      },
    ],
  },
  {
    id: "concept-list-parameter",
    badge: "⑥",
    title: "리스트를 매개변수로 사용하기",
    summary:
      "리스트(List)는 여러 개의 값을 대괄호 [ ] 안에 순서대로 묶어 보관하는 자료형입니다. 점수가 여러 개일 때 하나씩 따로 넘기지 않고 scores = [10, 20, 30]처럼 리스트 하나에 담아 함수 매개변수로 통째로 전달하면, 함수 안에서 sum(numbers)로 모든 원소를 한꺼번에 더해 return으로 돌려줄 수 있습니다.",
    analogyBox: {
      title: "쉬운 비유: 여러 권의 책을 담은 책 바구니",
      description:
        "책을 한 권씩 따로 건네주는 대신, 책 바구니([10, 20, 30]) 하나에 담아서 통째로 넘기면 받는 쪽(numbers)에서 바구니 안의 모든 값을 한 번에 계산할 수 있습니다.",
    },
    flowDiagram: {
      title: "리스트 값 전달과 반환 흐름 한눈에 보기",
      steps: [
        {
          label: "리스트 [10, 20, 30]",
          caption: "scores에 담긴 여러 값",
          tone: "ivory",
        },
        {
          label: "numbers 매개변수",
          caption: "리스트 통째로 전달",
          tone: "navy",
        },
        {
          label: "sum(numbers)",
          caption: "10 + 20 + 30 계산",
          tone: "gold",
        },
        {
          label: "return",
          caption: "결과값 밖으로 반환",
          tone: "navy",
        },
        {
          label: "60",
          caption: "print() 최종 출력",
          tone: "emerald",
        },
      ],
    },
    code: `def get_total(numbers):
    return sum(numbers)

scores = [10, 20, 30]
print(get_total(scores))`,
    expectedOutput: "60",
    runnable: true,
    highlights: [
      {
        label: "scores = [10, 20, 30]",
        description:
          "대괄호 [ ]와 쉼표(,)를 사용해 여러 개의 숫자를 하나의 리스트에 담아 둡니다.",
      },
      {
        label: "get_total(scores) → numbers",
        description:
          "호출할 때 리스트 변수 scores를 넘기면, 함수의 매개변수 numbers가 리스트 전체를 그대로 전달받습니다.",
      },
      {
        label: "sum(numbers)",
        description:
          "함수 내부에서는 전달받은 리스트를 sum()에 넣어 모든 값(10+20+30)의 합계를 계산합니다.",
      },
      {
        label: "return → 60",
        description:
          "계산된 합계 60이 return을 통해 호출한 자리로 돌려지고, print()가 화면에 60을 출력합니다.",
      },
    ],
  },
  {
    id: "concept-dict-parameter",
    badge: "⑦",
    title: "딕셔너리를 매개변수로 사용하기",
    summary:
      '딕셔너리(Dictionary)는 중괄호 { } 안에 "이름표(Key): 값(Value)"을 짝지어 저장하는 자료형입니다. 학생 정보처럼 서로 성격이 다른 여러 데이터를 하나의 딕셔너리로 묶어 함수 매개변수로 전달하면, 함수 내부에서 student["score"]처럼 Key 이름으로 원하는 값만 콕 집어 꺼낸 뒤 return으로 반환할 수 있습니다.',
    structureDiagram: {
      title: "딕셔너리 Key-Value 구성",
      variableName: "student_info",
      entries: [
        {
          key: '"name"',
          value: '"민수"',
          note: "이름 Key에 연결된 Value",
        },
        {
          key: '"score"',
          value: "90",
          note: 'student["score"]로 조회할 대상',
          highlighted: true,
        },
      ],
    },
    flowDiagram: {
      title: "딕셔너리 전달 및 Key 조회 과정",
      steps: [
        {
          label: '딕셔너리 {"name": "민수", "score": 90}',
          caption: "student_info 전달",
          tone: "ivory",
        },
        {
          label: "student 매개변수",
          caption: "딕셔너리 전체 수신",
          tone: "navy",
        },
        {
          label: 'student["score"]',
          caption: '"score" Key로 90 조회',
          tone: "gold",
        },
        {
          label: "return",
          caption: "찾은 값 반환",
          tone: "navy",
        },
        {
          label: "90",
          caption: "print() 최종 출력",
          tone: "emerald",
        },
      ],
    },
    code: `def get_score(student):
    return student["score"]

student_info = {"name": "민수", "score": 90}
print(get_score(student_info))`,
    expectedOutput: "90",
    runnable: true,
    highlights: [
      {
        label: "Key와 Value의 관계",
        description:
          '사전의 단어(Key)를 찾으면 뜻(Value)이 나오듯, "name"에는 "민수", "score"에는 90이 짝지어져 있습니다.',
      },
      {
        label: "get_score(student_info) → student",
        description:
          "딕셔너리 전체를 함수로 넘기면 매개변수 student가 Key-Value 묶음을 그대로 전달받습니다.",
      },
      {
        label: 'student["score"]',
        description:
          '함수 안에서 대괄호 안에 Key 이름("score")을 적어 해당 Value인 90을 꺼내옵니다.',
      },
      {
        label: "return → 90",
        description:
          "꺼내온 점수 90을 return으로 호출한 곳에 돌려주어 print()가 화면에 90을 출력합니다.",
      },
    ],
  },
];
