import type { Metadata } from "next";
import { Noto_Serif_KR, Noto_Sans_KR } from "next/font/google";
import "./globals.css";

// 제목용 명조체
const notoSerifKR = Noto_Serif_KR({
  variable: "--font-noto-serif-kr",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// 본문용 산세리프
const notoSansKR = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "달빛정원의 시간관리자 | 프리미엄 사주 분석",
  description: "생년월일시에 담긴 우주의 메시지를 해독합니다. 정밀한 사주팔자 분석, 실시간 운세, 대운 타임라인을 무료로 체험하세요.",
  keywords: ["사주", "사주팔자", "운세", "대운", "세운", "월운", "무료사주"],
  openGraph: {
    title: "달빛정원의 시간관리자",
    description: "프리미엄 사주 분석 플랫폼",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${notoSerifKR.variable} ${notoSansKR.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
