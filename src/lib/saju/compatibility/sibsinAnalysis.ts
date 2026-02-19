// 십신(十神) 관계 분석 모듈
// PRD v2.0 기준

import type { SajuInfo } from "../types";
import type { SibsinAnalysis } from "./types";
import { getSibsinByIlganAndTarget } from "../manse";
import { romanticSibsinScores } from "./constants";

/**
 * 십신 관계 조회
 * @param sajuA - A의 사주
 * @param sajuB - B의 사주
 * @returns A→B, B→A 십신
 */
function getSibsinRelation(
  sajuA: SajuInfo,
  sajuB: SajuInfo
): { aToB: string; bToA: string } {
  const ilganA = sajuA.pillars.day.cheonGan.char;
  const ilganB = sajuB.pillars.day.cheonGan.char;

  // A 기준 B의 십신
  const aToBSibsin = getSibsinByIlganAndTarget(ilganA, ilganB);

  // B 기준 A의 십신
  const bToASibsin = getSibsinByIlganAndTarget(ilganB, ilganA);

  return {
    aToB: aToBSibsin.name,
    bToA: bToASibsin.name,
  };
}

/**
 * 관계 유형별 점수표 선택
 * Phase 1: 연인 궁합만
 * @param relationType - 관계 유형
 * @returns 십신 점수표
 */
function getScoreByRelationType(
  relationType: "romantic"
): Record<string, number> {
  // Phase 1: 연인 궁합만
  return romanticSibsinScores;
}

/**
 * 십신 해석 생성
 * @param aToB - A→B 십신
 * @param bToA - B→A 십신
 * @param relationType - 관계 유형
 * @returns 해석 텍스트
 */
function generateSibsinInterpretation(
  aToB: string,
  bToA: string,
  relationType: "romantic"
): string {
  // 연인 궁합 해석
  const romanticInterpretations: Record<string, string> = {
    정재: "알뜰살뜰 챙겨주는 내조/외조가 킹왕짱, 믿음직한 배우자감입니다.",
    정관: "나를 올바른 길로 이끌어주는 든든한 울타리 같은 관계입니다.",
    편재: "함께 있으면 시간 가는 줄 모르는, 유머와 센스가 넘치는 애인입니다.",
    편관: "거부할 수 없는 카리스마에 끌리지만, 때론 나를 힘들게 할 수도 있는 나쁜 남자/여자 스타일입니다.",
    식신: "바라만 봐도 흐뭇하고, 퍼주어도 아깝지 않은 자식같이 사랑스러운 관계입니다.",
    상관: "통통 튀는 매력에 반했지만, 말 한마디로 천냥 빚을 갚기도 하고 상처를 주기도 합니다.",
    비견: "어깨를 나란히 하고 함께 걸어가는, 둘도 없는 친구이자 동반자입니다.",
    겁재: "묘한 승부욕을 자극하며, 사랑과 질투 사이를 오가는 긴장감 넘치는 관계입니다.",
    정인: "엄마 품처럼 포근하고 따뜻하게 나를 감싸주고 이해해 주는 관계입니다.",
    편인: "남들은 모르는 우리만의 독특한 코드가 통하는, 신비롭고 영적인 소울메이트입니다.",
  };

  let interpretation = "";

  // A→B 해석
  const aToBInterpret = romanticInterpretations[aToB] || "";
  if (aToBInterpret) {
    interpretation += `첫 번째 분이 두 번째 분을 ${aToB}로 봅니다. ${aToBInterpret}`;
  }

  // B→A 해석
  const bToAInterpret = romanticInterpretations[bToA] || "";
  if (bToAInterpret) {
    if (interpretation.length > 0) interpretation += " ";
    interpretation += `두 번째 분이 첫 번째 분을 ${bToA}로 봅니다. ${bToAInterpret}`;
  }

  // 양쪽이 정재/정관인 특별 케이스
  if (
    (aToB === "정재" && bToA === "정관") ||
    (aToB === "정관" && bToA === "정재")
  ) {
    interpretation =
      "최고의 배우자 궁합입니다. 서로를 배우자로서 이상적으로 여깁니다.";
  }

  if (interpretation.length === 0) {
    interpretation = "십신 관계를 분석합니다.";
  }

  return interpretation.trim();
}

/**
 * 십신별 상세 특성
 */
interface SibsinCharacteristics {
  meaning: string; // 기본 의미
  romantic: string; // 연애 관계에서의 의미
  strength: string; // 장점
  challenge: string; // 주의점
}

/**
 * 십신별 상세 특성 가져오기
 */
function getSibsinCharacteristics(sibsin: string): SibsinCharacteristics {
  const characteristics: Record<string, SibsinCharacteristics> = {
    정재: {
      meaning: "정식 배우자, 내가 통제하는 재물",
      romantic:
        "정식 배우자로 여기는 관계입니다. 책임감을 갖고 안정적으로 대하려는 마음이 강합니다.",
      strength:
        "진지하고 신뢰할 수 있는 관계를 만들 수 있습니다. 장기적인 관점에서 안정적인 미래를 함께 계획할 수 있습니다.",
      challenge:
        "지나치게 소유욕이나 통제욕이 강할 수 있으니, 상대의 자유를 존중하는 것이 중요합니다.",
    },
    정관: {
      meaning: "정식 배우자, 나를 통제하는 관리자",
      romantic:
        "정식 배우자로 여기는 관계입니다. 상대를 존중하고 예의 바르게 대하려는 마음이 강합니다.",
      strength:
        "서로를 존중하고 예의 바르게 대하는 품격 있는 관계를 만들 수 있습니다. 사회적으로도 인정받는 관계입니다.",
      challenge:
        "지나치게 형식적이거나 딱딱할 수 있으니, 가끔은 편안하고 자유로운 분위기를 만드는 것이 좋습니다.",
    },
    편재: {
      meaning: "애인, 자유로운 재물",
      romantic:
        "자유롭고 즐거운 애인 같은 관계입니다. 부담 없이 즐길 수 있는 편안한 관계를 추구합니다.",
      strength:
        "활발하고 즐거운 관계를 만들 수 있습니다. 함께 있으면 재미있고 다양한 경험을 나눌 수 있습니다.",
      challenge:
        "너무 가볍게 생각하거나 변덕스러울 수 있으니, 진지한 약속이나 책임감도 필요합니다.",
    },
    편관: {
      meaning: "정열적 매력, 강렬한 통제",
      romantic:
        "강렬하게 끌리는 관계입니다. 열정적이고 자극적인 매력을 느낍니다.",
      strength:
        "뜨겁고 열정적인 관계를 만들 수 있습니다. 서로에게 강한 자극과 동기를 줄 수 있습니다.",
      challenge:
        "감정 기복이 크거나 충돌이 잦을 수 있으니, 감정 조절과 원활한 소통이 중요합니다.",
    },
    식신: {
      meaning: "자식, 편안한 표현",
      romantic:
        "편안하고 즐거운 관계입니다. 자연스럽게 감정을 표현하고 함께 있으면 여유롭습니다.",
      strength:
        "평화롭고 즐거운 관계를 만들 수 있습니다. 함께 있으면 스트레스가 풀리고 행복합니다.",
      challenge:
        "너무 안주하거나 나태해질 수 있으니, 함께 성장하려는 노력도 필요합니다.",
    },
    상관: {
      meaning: "재능, 비판적 표현",
      romantic:
        "창의적이고 독특한 관계입니다. 서로에게 날카로운 표현을 할 수 있습니다.",
      strength:
        "창의적이고 개성 있는 관계를 만들 수 있습니다. 서로의 재능과 개성을 존중하고 발전시킬 수 있습니다.",
      challenge:
        "비판적이거나 충돌이 잦을 수 있으니, 부드럽고 배려 있는 표현을 연습하는 것이 좋습니다.",
    },
    비견: {
      meaning: "형제, 동료",
      romantic:
        "친구처럼 편안한 관계입니다. 서로를 동등한 존재로 여기고 함께 나아갑니다.",
      strength:
        "평등하고 편안한 관계를 만들 수 있습니다. 서로를 이해하고 공감하는 친구 같은 연인 관계입니다.",
      challenge:
        "너무 친구 같아서 로맨틱한 감정이 약할 수 있으니, 때로는 설렘을 주는 것도 필요합니다.",
    },
    겁재: {
      meaning: "경쟁자, 라이벌",
      romantic:
        "경쟁 관계로 느껴질 수 있는 관계입니다. 서로 자극을 주지만 갈등도 있을 수 있습니다.",
      strength:
        "서로에게 자극이 되어 함께 성장할 수 있습니다. 비슷한 실력으로 경쟁하며 발전할 수 있습니다.",
      challenge:
        "경쟁심이나 질투심이 강할 수 있으니, 협력하고 지지하는 마음을 키우는 것이 중요합니다.",
    },
    정인: {
      meaning: "어머니, 정식 스승",
      romantic:
        "보살핌을 주고받는 관계입니다. 서로를 아끼고 배려하는 마음이 강합니다.",
      strength:
        "따뜻하고 안정적인 관계를 만들 수 있습니다. 서로를 보살피고 지지하는 든든한 관계입니다.",
      challenge:
        "지나치게 보호하거나 의존적일 수 있으니, 서로 독립적인 면도 유지하는 것이 좋습니다.",
    },
    편인: {
      meaning: "계모, 독특한 스승",
      romantic:
        "독특하고 특별한 관계입니다. 일반적이지 않은 방식으로 서로를 이해합니다.",
      strength:
        "남다르고 개성 있는 관계를 만들 수 있습니다. 서로의 독특함을 인정하고 존중합니다.",
      challenge:
        "소통이 어렵거나 이해하기 힘들 수 있으니, 명확하게 표현하고 확인하는 것이 중요합니다.",
    },
  };

  return (
    characteristics[sibsin] || {
      meaning: "십신",
      romantic: "십신 관계를 분석합니다.",
      strength: "관계의 장점을 찾아갑니다.",
      challenge: "주의할 점을 함께 극복해갑니다.",
    }
  );
}

/**
 * 상세 설명 생성 (v2.3 신규)
 * @param aToB - A→B 십신
 * @param bToA - B→A 십신
 * @returns 상세 설명
 */
function generateDetailedExplanation(aToB: string, bToA: string): string {
  const aToBChar = getSibsinCharacteristics(aToB);
  const bToAChar = getSibsinCharacteristics(bToA);

  let explanation = `📌 **십신 관계 구성**\n\n`;

  // 첫 번째 분이 두 번째 분을 보는 시각
  explanation += `**첫 번째 분 → 두 번째 분: ${aToB}**\n`;
  explanation += `• 의미: ${aToBChar.meaning}\n`;
  explanation += `• 연애 관계: ${aToBChar.romantic}\n\n`;

  // 두 번째 분이 첫 번째 분을 보는 시각
  explanation += `**두 번째 분 → 첫 번째 분: ${bToA}**\n`;
  explanation += `• 의미: ${bToAChar.meaning}\n`;
  explanation += `• 연애 관계: ${bToAChar.romantic}\n\n`;

  // 종합 분석
  explanation += `📌 **관계의 특징**\n\n`;

  // 특별한 조합 케이스
  if (
    (aToB === "정재" && bToA === "정관") ||
    (aToB === "정관" && bToA === "정재")
  ) {
    explanation += `✨ **교과서에 나올법한 완벽한 부부 궁합!**\n\n`;
    explanation += `이 조합은 전통적으로 가장 이상적이라 꼽히는 부부의 모습입니다. `;
    explanation += `한 사람은 헌신적으로 사랑을 주고(${aToB}), 다른 한 사람은 그 사랑을 받아 책임감 있게 가정을 지키는(${bToA}) 그림입니다. `;
    explanation += `서로에 대한 신뢰와 존중이 밑바탕에 깔려 있어, 세월이 흐를수록 더욱 단단해지는 바위 같은 믿음을 공유하게 될 것입니다.\n\n`;
  } else if (aToB === bToA) {
    explanation += `**대칭적 관계 (${aToB})**\n\n`;
    explanation += `두 분은 서로를 바라보는 시선이 거울처럼 같습니다. `;
    explanation += `내가 상대를 ${aToB}로 느끼듯, 상대도 나를 똑같이 느낍니다. `;
    explanation += `이는 서로의 마음을 굳이 말하지 않아도 알 수 있는 깊은 공감대를 형성합니다. `;
    explanation += `하지만 단점도 비슷할 수 있으니, 서로의 실수를 감싸주는 아량이 필요합니다.\n\n`;
  } else {
    explanation += `**비대칭적 관계 (${aToB} ↔ ${bToA})**\n\n`;
    explanation += `두 분은 서로 다른 안경을 쓰고 상대를 바라봅니다. `;
    explanation += `첫 번째 분은 상대를 ${aToB}로, 두 번째 분은 상대를 ${bToA}로 여깁니다. `;
    explanation += `이는 서로 다른 역할 분담을 통해 관계의 균형을 맞출 수 있음을 의미합니다. `;
    explanation += `서로의 다름이 퍼즐 조각처럼 맞춰져 멋진 그림을 완성할 것입니다.\n\n`;
  }

  // 장점
  explanation += `💪 **관계의 장점**\n\n`;
  explanation += `• **첫 번째 분의 관점:** ${aToBChar.strength}\n`;
  explanation += `• **두 번째 분의 관점:** ${bToAChar.strength}\n\n`;

  // 주의점
  explanation += `⚠️ **주의할 점**\n\n`;
  explanation += `• **첫 번째 분:** ${aToBChar.challenge}\n`;
  explanation += `• **두 번째 분:** ${bToAChar.challenge}\n\n`;

  // 조언
  explanation += `💡 **마음의 처방전**\n\n`;
  explanation += `십신 관계는 두 사람이 쓰고 있는 '안경'과 같습니다. `;
  explanation += `어떤 안경을 쓰고 상대를 보느냐에 따라 상대의 행동이 달라 보입니다. `;
  explanation += `상대가 나를 통제하려 한다면 "나를 책임지고 싶구나"라고, 상대가 나에게 무심하다면 "나를 믿고 있구나"라고 긍정적으로 해석해 보세요. `;
  explanation += `서로의 시각 차이를 이해하는 것, 그것이 행복한 관계의 시작입니다.\n`;

  return explanation;
}

/**
 * 점수 계산 과정 설명 생성 (v2.3 신규)
 * @param aToB - A→B 십신
 * @param bToA - B→A 십신
 * @param aToBScore - A→B 점수
 * @param bToAScore - B→A 점수
 * @param totalScore - 총점
 * @returns 점수 계산 과정 설명
 */
function generateScoreBreakdown(
  aToB: string,
  bToA: string,
  aToBScore: number,
  bToAScore: number,
  totalScore: number
): string {
  // 점수 계산 섹션 전체 제거 - 디테일한 계산방식 비공개
  return "";
}

/**
 * 십신 관계 분석 (메인 함수) - v2.3
 * @param sajuA - A의 사주
 * @param sajuB - B의 사주
 * @param relationType - 관계 유형 (Phase 1: 연인만)
 * @returns 십신 분석 결과
 */
export function analyzeSibsinRelation(
  sajuA: SajuInfo,
  sajuB: SajuInfo,
  relationType: "romantic" = "romantic"
): SibsinAnalysis {
  // 십신 관계 조회
  const { aToB, bToA } = getSibsinRelation(sajuA, sajuB);

  // 점수표 선택
  const scoreTable = getScoreByRelationType(relationType);

  // 점수 계산
  const aToBScore = scoreTable[aToB] || 5; // 기본값 5점
  const bToAScore = scoreTable[bToA] || 5; // 기본값 5점

  // 총점 계산 (평균, 최대 10점)
  const totalScore = Math.min(10, (aToBScore + bToAScore) / 2);

  // 해석 생성
  const interpretation = generateSibsinInterpretation(aToB, bToA, relationType);

  // 상세 설명 생성 (v2.3 신규)
  const detailedExplanation = generateDetailedExplanation(aToB, bToA);

  // 점수 계산 과정 생성 (v2.3 신규)
  const scoreBreakdown = generateScoreBreakdown(
    aToB,
    bToA,
    aToBScore,
    bToAScore,
    Math.round(totalScore * 10) / 10
  );

  return {
    aToB,
    bToA,
    aToBScore,
    bToAScore,
    totalScore: Math.round(totalScore * 10) / 10, // 소수점 첫째자리
    interpretation,
    detailedExplanation, // v2.3: 상세 설명
    scoreBreakdown, // v2.3: 점수 계산 과정
  };
}
