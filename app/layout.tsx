import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "파이썬 함수 교실 | 초보자를 위한 단계별 파이썬 함수 학습",
  description:
    "파이썬 입문자를 위한 깔끔하고 체계적인 교육 플랫폼. def 기초부터 매개변수, return, 리스트·딕셔너리까지 예제 실행과 퀴즈로 쉽게 배우세요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#F2F2F2] text-[#1A1A1A]">
        {children}
      </body>
    </html>
  );
}
