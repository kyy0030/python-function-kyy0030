"use client";

import React from "react";
import { COMMON_ERRORS } from "@/lib/curriculum";
import CodeBox from "./CodeBox";

interface CheatSheetViewProps {
  onOpenInPlayground: (code: string) => void;
}

export default function CheatSheetView({
  onOpenInPlayground,
}: CheatSheetViewProps) {
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-[#E5DFD2] p-6 sm:p-7 shadow-sm">
        <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-full bg-[#FBF4E2] text-[#8E6514] border border-[#E7CE91] mb-2">
          한눈에 보는 요약 노트
        </span>
        <h2 className="text-xl sm:text-2xl font-bold text-[#142447]">
          파이썬 함수 핵심 문법 & 자주 하는 실수
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          코드를 작성하다가 문법이 헷갈릴 때 언제든 펼쳐보는 요약 정리표입니다.
        </p>
      </div>

      {/* Anatomy of a Function */}
      <div className="bg-white rounded-2xl border border-[#E5DFD2] p-6 sm:p-7 shadow-sm space-y-5">
        <h3 className="text-lg font-bold text-[#142447] border-l-4 border-[#C8962E] pl-3">
          1. 함수의 5가지 핵심 구성 요소
        </h3>

        <CodeBox
          title="함수 구조 한눈에 보기"
          allowRunInline={true}
          onOpenInPlayground={onOpenInPlayground}
          code={`def calc_total(price, count=1):   # ① def  ② 함수이름  ③ 매개변수(기본값)
    total = price * count         # ④ 들여쓰기된 실행 본문
    return total                  # ⑤ 결과값 반환 (return)

# 함수 호출하기
pay = calc_total(4500, 2)
print("총 결제 금액:", pay)`}
          expectedOutput={`총 결제 금액: 9000`}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            {
              num: "① def 키워드",
              desc: "새로운 함수를 정의하겠다는 선언입니다.",
            },
            {
              num: "② 함수 이름",
              desc: "소문자와 밑줄(_)을 사용하는 스네이크 표기법을 권장해요.",
            },
            {
              num: "③ 매개변수 & 콜론(:)",
              desc: "입력값을 받을 변수와 끝의 콜론(:)을 꼭 확인하세요.",
            },
            {
              num: "④ 들여쓰기 (4칸)",
              desc: "함수에 속한 모든 코드는 똑같이 들여쓰기 해야 합니다.",
            },
            {
              num: "⑤ return",
              desc: "계산 결과를 호출한 곳으로 돌려주고 함수를 종료합니다.",
            },
            {
              num: "⑥ 함수 호출",
              desc: "정의만 해서는 실행되지 않으며 이름()으로 불러야 합니다.",
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-[#FAF8F3] border border-[#E6DFD1] p-4"
            >
              <div className="text-sm font-bold text-[#142447] mb-1">
                {item.num}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* print vs return Comparison Table */}
      <div className="bg-white rounded-2xl border border-[#E5DFD2] p-6 sm:p-7 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-[#142447] border-l-4 border-[#C8962E] pl-3">
          2. 초보자 최다 질문: print() vs return 비교
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#142447] text-white">
                <th className="py-3 px-4 rounded-tl-xl font-bold">구분</th>
                <th className="py-3 px-4 font-bold text-[#F5C451]">print()</th>
                <th className="py-3 px-4 rounded-tr-xl font-bold text-[#F5C451]">
                  return
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE4D7] border border-[#EAE4D7]">
              <tr className="bg-white">
                <td className="py-3 px-4 font-semibold text-[#142447]">역할</td>
                <td className="py-3 px-4 text-slate-700">
                  화면(콘솔)에 글자를 보여주기만 함
                </td>
                <td className="py-3 px-4 text-slate-700">
                  결과값을 호출한 위치로 되돌려줌
                </td>
              </tr>
              <tr className="bg-[#FAF8F3]">
                <td className="py-3 px-4 font-semibold text-[#142447]">
                  변수 저장 가능 여부
                </td>
                <td className="py-3 px-4 text-slate-700">
                  불가능 (저장 시 <code className="font-mono text-rose-700">None</code>이 됨)
                </td>
                <td className="py-3 px-4 text-slate-700">
                  가능 (<code className="font-mono text-emerald-700">res = func()</code> 후 재사용)
                </td>
              </tr>
              <tr className="bg-white">
                <td className="py-3 px-4 font-semibold text-[#142447]">
                  함수 종료 여부
                </td>
                <td className="py-3 px-4 text-slate-700">
                  출력 후 아래 줄 코드를 계속 실행함
                </td>
                <td className="py-3 px-4 text-slate-700">
                  실행 즉시 함수를 완전히 종료함
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Common Errors */}
      <div className="bg-white rounded-2xl border border-[#E5DFD2] p-6 sm:p-7 shadow-sm space-y-5">
        <h3 className="text-lg font-bold text-[#142447] border-l-4 border-[#C8962E] pl-3">
          3. 초보자가 자주 만나는 오류 Top 4 & 해결법
        </h3>

        <div className="space-y-6">
          {COMMON_ERRORS.map((err, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[#FAF8F3] border border-[#E5DFD2] p-4 sm:p-5 space-y-3"
            >
              <div>
                <div className="text-sm sm:text-base font-bold text-[#142447]">
                  {idx + 1}. {err.errorName}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  {err.cause}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <CodeBox code={err.badCode} variant="bad" />
                <CodeBox
                  code={err.goodCode}
                  variant="good"
                  allowRunInline={true}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
