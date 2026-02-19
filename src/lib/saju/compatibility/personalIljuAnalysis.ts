// 일주 천을귀인 분석 모듈 (v2.2)
// 정유(丁酉), 계사(癸巳), 정해(丁亥), 계묘(癸卯) 일주에 대한 개인 보너스

import type { SajuInfo } from "../types";
import type { PersonalIljuQuality } from "./types";
import { iljuCheonEulGuiin, personalIljuBonus } from "./constants";

/**
 * 일주(한자)에서 천을귀인 일주 여부 확인
 * @param iljuHanja - 일주 한자 (예: "丁酉")
 * @returns 천을귀인 일주 여부
 */
function isCheonEulGuiinIlju(iljuHanja: string): boolean {
  return iljuCheonEulGuiin.includes(iljuHanja);
}

/**
 * 일주 한자를 한글로 변환
 * @param iljuHanja - 일주 한자 (예: "丁酉")
 * @returns 일주 한글 (예: "정유")
 */
function iljuHanjaToKorean(iljuHanja: string): string {
  const hanjaToKorean: Record<string, string> = {
    // 천간
    甲: "갑",
    乙: "을",
    丙: "병",
    丁: "정",
    戊: "무",
    己: "기",
    庚: "경",
    辛: "신",
    壬: "임",
    癸: "계",
    // 지지
    子: "자",
    丑: "축",
    寅: "인",
    卯: "묘",
    辰: "진",
    巳: "사",
    午: "오",
    未: "미",
    申: "신",
    酉: "유",
    戌: "술",
    亥: "해",
  };

  if (iljuHanja.length !== 2) return iljuHanja;

  const cheonGan = hanjaToKorean[iljuHanja[0]] || iljuHanja[0];
  const jiJi = hanjaToKorean[iljuHanja[1]] || iljuHanja[1];

  return cheonGan + jiJi;
}

/**
 * 사주에서 일주 추출
 * @param saju - 사주 정보
 * @returns 일주 한자 (예: "丁酉")
 */
function extractIljuFromSaju(saju: SajuInfo): string {
  const cheonGan = saju.pillars.day.cheonGan.char;
  const jiJi = saju.pillars.day.jiJi.char;
  return cheonGan + jiJi;
}

/**
 * 설명 텍스트 생성
 * @param myIsCheonEulGuiin - 내가 천을귀인 일주인가
 * @param opponentIsCheonEulGuiin - 상대가 천을귀인 일주인가
 * @param myIlju - 내 일주 한글
 * @param opponentIlju - 상대 일주 한글
 * @returns 설명 텍스트
 */
function generateDescription(
  myIsCheonEulGuiin: boolean,
  opponentIsCheonEulGuiin: boolean,
  myIlju: string,
  opponentIlju: string
): string {
  const descriptions: string[] = [];

  if (myIsCheonEulGuiin && opponentIsCheonEulGuiin) {
    return `💎 두 분 모두 천을귀인 일주(${myIlju}, ${opponentIlju})입니다! 서로에게 귀인이 되어 축복받은 인연입니다.`;
  }

  if (myIsCheonEulGuiin) {
    descriptions.push(`당신은 천을귀인 일주(${myIlju})로, 타고난 복과 귀인의 도움이 많은 사주입니다.`);
  }

  if (opponentIsCheonEulGuiin) {
    descriptions.push(`상대는 천을귀인 일주(${opponentIlju})로, 타고난 복과 귀인의 도움이 많은 사주입니다.`);
  }

  if (descriptions.length === 0) {
    return "일주 천을귀인 보너스 대상이 아닙니다.";
  }

  return descriptions.join(" ");
}

/**
 * 일주 천을귀인 분석 (메인 함수)
 * @param mySaju - 내 사주 정보
 * @param opponentSaju - 상대 사주 정보
 * @returns 일주 천을귀인 분석 결과
 */
export function analyzePersonalIlju(
  mySaju: SajuInfo,
  opponentSaju: SajuInfo
): PersonalIljuQuality {
  // 일주 추출
  const myIljuHanja = extractIljuFromSaju(mySaju);
  const opponentIljuHanja = extractIljuFromSaju(opponentSaju);

  // 한글 변환
  const myIlju = iljuHanjaToKorean(myIljuHanja);
  const opponentIlju = iljuHanjaToKorean(opponentIljuHanja);

  // 천을귀인 일주 여부 확인
  const myIljuIsCheonEulGuiin = isCheonEulGuiinIlju(myIljuHanja);
  const opponentIljuIsCheonEulGuiin = isCheonEulGuiinIlju(opponentIljuHanja);

  // 보너스 점수 계산
  const myBonus = myIljuIsCheonEulGuiin ? personalIljuBonus : 0;
  const opponentBonus = opponentIljuIsCheonEulGuiin ? personalIljuBonus : 0;
  const totalBonus = myBonus + opponentBonus;

  // 설명 생성
  const description = generateDescription(
    myIljuIsCheonEulGuiin,
    opponentIljuIsCheonEulGuiin,
    myIlju,
    opponentIlju
  );

  return {
    myIljuIsCheonEulGuiin,
    opponentIljuIsCheonEulGuiin,
    myIlju,
    myIljuHanja,
    opponentIlju,
    opponentIljuHanja,
    myBonus,
    opponentBonus,
    totalBonus,
    description,
  };
}
