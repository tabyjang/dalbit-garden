// 천을귀인(天乙貴人) 분석 모듈
// v2.2 기준 - 일방향 계산 (상대가 나의 천을귀인인지만 체크)

import type { SajuInfo } from "../types";
import type { GuiinAnalysisV2 } from "./types";
import { cheonEulGwiInMap } from "../sinsal";
import { guiinScoreSystem } from "./constants";

/**
 * 일간에 따른 천을귀인 지지 조회
 * @param ilgan - 일간 (예: "甲")
 * @returns 천을귀인 지지 배열 (예: ["丑", "未"])
 */
function getCheonEulGuiin(ilgan: string): string[] {
  return cheonEulGwiInMap[ilgan] || [];
}

/**
 * 상대 사주에서 천을귀인 위치 찾기
 * @param myGuiinJijis - 나의 천을귀인 지지 배열
 * @param opponentSaju - 상대의 사주 정보
 * @returns 발견된 위치 정보
 */
function findGuiinPositions(
  myGuiinJijis: string[],
  opponentSaju: SajuInfo
): {
  dayPillar: boolean;
  monthPillar: boolean;
  yearPillar: boolean;
  hourPillar: boolean;
  positions: string[];
} {
  const positions: string[] = [];
  let dayPillar = false;
  let monthPillar = false;
  let yearPillar = false;
  let hourPillar = false;

  // 일지 확인
  if (myGuiinJijis.includes(opponentSaju.pillars.day.jiJi.char)) {
    dayPillar = true;
    positions.push(`일지(${opponentSaju.pillars.day.jiJi.char})`);
  }

  // 월지 확인
  if (myGuiinJijis.includes(opponentSaju.pillars.month.jiJi.char)) {
    monthPillar = true;
    positions.push(`월지(${opponentSaju.pillars.month.jiJi.char})`);
  }

  // 년지 확인
  if (myGuiinJijis.includes(opponentSaju.pillars.year.jiJi.char)) {
    yearPillar = true;
    positions.push(`년지(${opponentSaju.pillars.year.jiJi.char})`);
  }

  // 시지 확인
  if (myGuiinJijis.includes(opponentSaju.pillars.hour.jiJi.char)) {
    hourPillar = true;
    positions.push(`시지(${opponentSaju.pillars.hour.jiJi.char})`);
  }

  return { dayPillar, monthPillar, yearPillar, hourPillar, positions };
}

/**
 * v2.2 점수 계산 (일방향)
 * 상대가 나의 천을귀인인지만 체크
 * @param positions - 발견된 위치 정보
 * @returns 점수
 */
function calculateGuiinScoreV2(positions: {
  dayPillar: boolean;
  monthPillar: boolean;
}): number {
  let score = 0;

  // 상대 일지가 내 천을귀인: +20점
  if (positions.dayPillar) {
    score += guiinScoreSystem.opponentDayIsMyGuiin;
  }

  // 상대 월지가 내 천을귀인: +10점
  if (positions.monthPillar) {
    score += guiinScoreSystem.opponentMonthIsMyGuiin;
  }

  return score;
}

/**
 * v2.2 천을귀인 해석 텍스트 생성
 * "나 기준"으로만 설명
 * @param opponentDayIsMyGuiin - 상대 일지가 내 천을귀인
 * @param opponentMonthIsMyGuiin - 상대 월지가 내 천을귀인
 * @param totalBonus - 전체 보너스 점수
 * @param isExceptional - 양쪽 일지 천을귀인 여부
 * @returns 해석 텍스트
 */
function generateGuiinDescriptionV2(
  opponentDayIsMyGuiin: boolean,
  opponentMonthIsMyGuiin: boolean,
  totalBonus: number,
  isExceptional: boolean
): string {
  // 양쪽 일지에 모두 천을귀인 (최고의 궁합)
  if (isExceptional) {
    return "🌟 하늘이 맺어준 인연이라는 말이 아깝지 않습니다. 전생에 나라를 구해야 만난다는, 서로가 서로에게 귀인이 되어주는 최고의 축복받은 인연입니다.";
  }

  // 점수가 없는 경우
  if (totalBonus === 0) {
    return "천을귀인은 없지만, 우리가 서로에게 귀인이 되어주면 됩니다. 진심 어린 사랑보다 더 큰 귀인은 없습니다.";
  }

  const descriptions: string[] = [];

  // 상대 일지가 내 천을귀인 (+20점)
  if (opponentDayIsMyGuiin) {
    descriptions.push("상대방은 당신의 인생에 행운을 선물하러 온 산타클로스 같은 존재입니다. 당신이 힘들 때 가장 먼저 손을 내밀어 줄 귀한 사람입니다.");
  }

  // 상대 월지가 내 천을귀인 (+10점)
  if (opponentMonthIsMyGuiin) {
    descriptions.push("상대방은 당신의 사회적 성공을 돕는 든든한 지원군입니다. 함께하면 좋은 기회와 인맥이 따르는 복덩이 같은 관계입니다.");
  }

  // 점수대별 종합 메시지
  if (totalBonus >= 30) {
    descriptions.push("💫 이보다 더 좋을 순 없습니다! 서로가 서로를 살리는 최고의 귀인입니다.");
  } else if (totalBonus >= 20) {
    descriptions.push("✨ 당신의 인생을 환하게 밝혀줄 소중한 등불 같은 사람입니다.");
  } else if (totalBonus >= 10) {
    descriptions.push("🌟 당신에게 긍정적인 기운과 도움을 주는 고마운 인연입니다.");
  }

  return descriptions.join(" ");
}

/**
 * 상세 설명 생성 (v2.3 신규)
 * @param opponentDayIsMyGuiin - 상대 일지가 내 천을귀인
 * @param opponentMonthIsMyGuiin - 상대 월지가 내 천을귀인
 * @param isExceptional - 양쪽 일지 천을귀인 여부
 * @param myIlgan - 내 일간
 * @param myGuiinJijis - 내 천을귀인 지지 배열
 * @param opponentDayJiji - 상대 일지
 * @param opponentMonthJiji - 상대 월지
 * @returns 상세 설명
 */
function generateDetailedExplanation(
  opponentDayIsMyGuiin: boolean,
  opponentMonthIsMyGuiin: boolean,
  isExceptional: boolean,
  myIlgan: string,
  myGuiinJijis: string[],
  opponentDayJiji: string,
  opponentMonthJiji: string
): string {
  let explanation = `📌 **천을귀인(天乙貴人): 당신을 지켜주는 수호천사**\n\n`;

  explanation += `천을귀인은 사주명리학에서 최고의 길신으로 꼽힙니다. `;
  explanation += `험난한 인생길에서 예기치 못한 어려움을 만났을 때, 기적처럼 나타나 도움을 주는 '귀한 인연'을 뜻합니다. `;
  explanation += `단순히 돈이나 명예를 주는 것을 넘어, 정신적인 안식과 삶의 지혜를 나누어 주는 소중한 존재입니다. `;
  explanation += `상대방이 내 천을귀인을 가지고 있다는 것은, 그 사람이 내 인생의 수호천사가 되어줄 수 있음을 의미합니다.\n\n`;

  explanation += `📌 **천을귀인 분석**\n\n`;

  explanation += `**내 일간:** ${myIlgan}\n`;
  explanation += `**내 천을귀인 지지:** ${myGuiinJijis.join(", ")}\n\n`;

  // 양쪽 일지 천을귀인 (최고의 케이스)
  if (isExceptional) {
    explanation += `🌟 **천생연분: 서로가 서로의 구원자**\n\n`;
    explanation += `놀랍게도 서로의 일지가 상대방의 천을귀인입니다! `;
    explanation += `이는 로또 당첨 확률보다 더 희귀하고 귀한 인연입니다. `;
    explanation += `두 분은 함께 있는 것만으로도 서로의 흉한 기운을 막아주고, 좋은 기운은 증폭시켜 줍니다. `;
    explanation += `인생의 고비마다 서로가 등불이 되어주며, 평생을 함께해도 질리지 않는 잉꼬부부가 될 운명입니다. `;
    explanation += `이 손을 절대 놓지 마세요.\n\n`;
  }

  // 상대 일지가 내 천을귀인
  if (opponentDayIsMyGuiin) {
    explanation += `✨ **당신의 행운의 부적 (일지: ${opponentDayJiji})**\n\n`;
    explanation += `상대방의 일지(배우자 자리)에 당신의 천을귀인이 자리 잡고 있습니다. `;
    explanation += `이는 상대방의 존재 자체가 당신에게 큰 축복임을 의미합니다. `;
    explanation += `당신이 인생의 갈림길에서 헤맬 때, 상대방은 나침반처럼 올바른 길을 제시해 줄 것입니다. `;
    explanation += `또한, 상대방과 함께 있으면 마음이 편안해지고, 예기치 않은 행운들이 당신을 찾아올 것입니다.\n\n`;
  }

  // 상대 월지가 내 천을귀인
  if (opponentMonthIsMyGuiin) {
    explanation += `🌟 **당신의 성공 파트너 (월지: ${opponentMonthJiji})**\n\n`;
    explanation += `상대방의 월지(사회적 환경)에 당신의 천을귀인이 있습니다. `;
    explanation += `상대방은 당신의 사회적 활동과 성공을 돕는 중요한 조력자입니다. `;
    explanation += `상대를 통해 좋은 사람들을 소개받거나, 막혔던 일이 풀리는 경험을 할 수 있습니다. `;
    explanation += `두 분이 함께 일을 도모한다면, 혼자일 때보다 훨씬 더 크고 빛나는 성과를 거둘 수 있을 것입니다.\n\n`;
  }

  // 천을귀인이 없는 경우
  if (!opponentDayIsMyGuiin && !opponentMonthIsMyGuiin) {
    explanation += `**상대방의 사주에 내 천을귀인이 없습니다.**\n\n`;
    explanation += `이것이 꼭 나쁜 것은 아닙니다. `;
    explanation += `천을귀인은 보너스 같은 것으로, 없어도 다른 분석 항목들(일간 관계, 지지 합충, 오행 균형, 십신 관계)이 좋으면 충분히 좋은 궁합입니다. `;
    explanation += `천을귀인은 있으면 더 좋은 것이지, 없다고 해서 궁합이 나쁜 것은 아닙니다.\n\n`;
  }

  explanation += `📌 **천을귀인의 의미**\n\n`;

  explanation += `천을귀인은 "운명적 은인"을 의미합니다. `;
  explanation += `상대가 내 천을귀인이라면, 그 사람은 나에게 자연스럽게 도움과 행운을 가져다주는 존재입니다. `;
  explanation += `특별히 애쓰지 않아도 함께 있으면 일이 잘 풀리고, 어려움도 쉽게 극복됩니다.\n\n`;

  explanation += `연인이나 배우자가 내 천을귀인이라면 더욱 좋습니다. `;
  explanation += `평생을 함께하는 사람이 나에게 행운과 도움을 주는 존재라면, `;
  explanation += `그보다 더 큰 복은 없을 것입니다.\n`;

  return explanation;
}

/**
 * 점수 계산 과정 설명 생성 (v2.3 신규)
 * @param opponentDayIsMyGuiin - 상대 일지가 내 천을귀인
 * @param opponentMonthIsMyGuiin - 상대 월지가 내 천을귀인
 * @param totalBonus - 전체 보너스 점수
 * @returns 점수 계산 과정 설명
 */
function generateScoreBreakdown(
  opponentDayIsMyGuiin: boolean,
  opponentMonthIsMyGuiin: boolean,
  totalBonus: number
): string {
  // 점수 계산 섹션 전체 제거 - 디테일한 계산방식 비공개
  return "";
}

/**
 * v2.2 천을귀인 궁합 분석 (메인 함수) - v2.3
 * 일방향 계산: 상대가 나의 천을귀인인지만 체크
 * @param mySaju - 내 사주 정보 (기준 사람)
 * @param opponentSaju - 상대 사주 정보
 * @returns 천을귀인 분석 결과 (v2.2)
 */
export function analyzeGuiinCompatibilityV2(
  mySaju: SajuInfo,
  opponentSaju: SajuInfo
): GuiinAnalysisV2 {
  // 내 일간 추출
  const myIlgan = mySaju.pillars.day.cheonGan.char;

  // 내 천을귀인 지지 조회
  const myGuiinJijis = getCheonEulGuiin(myIlgan);

  // 상대 사주에서 내 천을귀인 위치 찾기
  const positions = findGuiinPositions(myGuiinJijis, opponentSaju);

  // 상대 일지가 내 천을귀인인지
  const opponentDayIsMyGuiin = positions.dayPillar;
  // 상대 월지가 내 천을귀인인지
  const opponentMonthIsMyGuiin = positions.monthPillar;

  // 점수 계산 (일방향 - 최대 30점)
  const totalBonus = calculateGuiinScoreV2({
    dayPillar: opponentDayIsMyGuiin,
    monthPillar: opponentMonthIsMyGuiin,
  });

  // 상대 기준으로 역방향도 체크 (isExceptionalMatch 판단용)
  const opponentIlgan = opponentSaju.pillars.day.cheonGan.char;
  const opponentGuiinJijis = getCheonEulGuiin(opponentIlgan);
  const reversePositions = findGuiinPositions(opponentGuiinJijis, mySaju);

  // 양쪽 일지 모두 천을귀인 (특별 케이스)
  const isExceptionalMatch = opponentDayIsMyGuiin && reversePositions.dayPillar;

  // 해석 텍스트 생성
  const description = generateGuiinDescriptionV2(
    opponentDayIsMyGuiin,
    opponentMonthIsMyGuiin,
    totalBonus,
    isExceptionalMatch
  );

  // 상세 설명 생성 (v2.3 신규)
  const detailedExplanation = generateDetailedExplanation(
    opponentDayIsMyGuiin,
    opponentMonthIsMyGuiin,
    isExceptionalMatch,
    myIlgan,
    myGuiinJijis,
    opponentSaju.pillars.day.jiJi.char,
    opponentSaju.pillars.month.jiJi.char
  );

  // 점수 계산 과정 생성 (v2.3 신규)
  const scoreBreakdown = generateScoreBreakdown(
    opponentDayIsMyGuiin,
    opponentMonthIsMyGuiin,
    Math.round(totalBonus * 10) / 10
  );

  return {
    opponentDayIsMyGuiin,
    opponentMonthIsMyGuiin,
    totalBonus: Math.round(totalBonus * 10) / 10,
    description,
    isExceptionalMatch,
    detailedExplanation, // v2.3: 상세 설명
    scoreBreakdown, // v2.3: 점수 계산 과정
  };
}

// 레거시 호환용 (기존 코드에서 사용하는 경우)
export { analyzeGuiinCompatibilityV2 as analyzeGuiinCompatibility };
