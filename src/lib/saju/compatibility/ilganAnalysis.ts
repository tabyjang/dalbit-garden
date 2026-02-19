// 일간(日干) 관계 분석 모듈
// PRD v2.3 기준 - 신규 간단한 점수 체계

import type { SajuInfo } from "../types";
import type { IlganAnalysis } from "./types";

/**
 * 천간의 음양 판단
 * 양간: 甲 丙 戊 庚 壬 (홀수 인덱스)
 * 음간: 乙 丁 己 辛 癸 (짝수 인덱스)
 */
function getYinYang(ganChar: string): "yang" | "yin" {
  const yangGans = ["甲", "丙", "戊", "庚", "壬"];
  return yangGans.includes(ganChar) ? "yang" : "yin";
}

/**
 * 일간 정보 추출
 * @param ilgan - 일간 천간 객체
 * @returns 오행, 음양, 글자
 */
function getIlganInfo(ilgan: { char: string; ohaeng: string }) {
  return {
    ohaeng: ilgan.ohaeng,
    yinyang: getYinYang(ilgan.char),
    char: ilgan.char,
  };
}

/**
 * 천간합(天干合) 체크
 * 5가지 천간합: 갑기합, 을경합, 병신합, 정임합, 무계합
 * @param ganA - A의 천간
 * @param ganB - B의 천간
 * @returns 천간합 여부 및 합의 이름
 */
function checkCheonganHap(ganA: string, ganB: string): {
  isHap: boolean;
  hapName: string;
  hapType: string;
} {
  const hapPairs: Record<string, { pair: string[]; name: string; type: string }> = {
    "갑기합": { pair: ["甲", "己"], name: "갑기합(甲己合)", type: "화토(化土)" },
    "을경합": { pair: ["乙", "庚"], name: "을경합(乙庚合)", type: "화금(化金)" },
    "병신합": { pair: ["丙", "辛"], name: "병신합(丙辛合)", type: "화수(化水)" },
    "정임합": { pair: ["丁", "壬"], name: "정임합(丁壬合)", type: "화목(化木)" },
    "무계합": { pair: ["戊", "癸"], name: "무계합(戊癸合)", type: "화화(化火)" },
  };

  for (const key in hapPairs) {
    const { pair, name, type } = hapPairs[key];
    if ((pair[0] === ganA && pair[1] === ganB) || (pair[0] === ganB && pair[1] === ganA)) {
      return { isHap: true, hapName: name, hapType: type };
    }
  }

  return { isHap: false, hapName: "", hapType: "" };
}

/**
 * 오행 관계 판단
 * @param ohaengA - A의 오행
 * @param ohaengB - B의 오행
 * @returns 관계 (상생/비화/기타)
 */
function getOhaengRelation(ohaengA: string, ohaengB: string): string {
  // 같은 오행 (비화)
  if (ohaengA === ohaengB) {
    return "비화";
  }

  // 상생 관계 (나를 생하는)
  const saengRelations: Record<string, string> = {
    wood: "fire",
    fire: "earth",
    earth: "metal",
    metal: "water",
    water: "wood",
  };

  if (saengRelations[ohaengB] === ohaengA) {
    return "상생 (나를 생하는)";
  }

  // 그 외 (상생 안됨)
  return "기타";
}

/**
 * 일간 오행 점수 계산 (v2.5 - 천간합 포함, 20점 만점)
 * 천간합: 20점 (최고), 상대가 나를 생: 10점, 같은 오행: 5점
 * @param ohaengA - A의 오행 (나)
 * @param ohaengB - B의 오행 (상대)
 * @param ganA - A의 천간
 * @param ganB - B의 천간
 * @returns 오행 점수 (0, 5, 10, or 20)
 */
function calculateOhaengScore(
  ohaengA: string,
  ohaengB: string,
  ganA: string,
  ganB: string
): number {
  // 천간합 체크 (최우선)
  const hapResult = checkCheonganHap(ganA, ganB);
  if (hapResult.isHap) {
    return 20; // 천간합은 최고 점수
  }

  // 오행 관계
  const relation = getOhaengRelation(ohaengA, ohaengB);

  // 상대가 나를 생해주면 10점
  if (relation === "상생 (나를 생하는)") {
    return 10;
  }

  // 같은 오행이면 5점
  if (relation === "비화") {
    return 5;
  }

  return 0;
}

/**
 * 음양 점수 계산 (v2.4 - 사용 안 함)
 * @param yinyangA - A의 음양
 * @param yinyangB - B의 음양
 * @returns 음양 점수 (0)
 */
function calculateYinyangScore(
  yinyangA: "yang" | "yin",
  yinyangB: "yang" | "yin"
): number {
  // 음양 보정 사용 안 함
  return 0;
}

/**
 * 일간 관계 설명 생성 (v2.5 - 천간합 추가)
 * @param charA - A의 일간
 * @param charB - B의 일간
 * @param relation - 오행 관계
 * @param yinyangCombo - 음양 조합
 * @param hapResult - 천간합 결과
 * @returns 설명 문자열
 */
function generateIlganDescription(
  charA: string,
  charB: string,
  relation: string,
  yinyangCombo: string,
  hapResult: { isHap: boolean; hapName: string; hapType: string }
): string {
  let desc = "";

  // 천간합이 있으면 최우선 설명
  if (hapResult.isHap) {
    desc = `✨ ${charA}와(과) ${charB}는 ${hapResult.hapName}으로 천생연분의 인연입니다! 서로 강하게 끌리고 하나가 되는 최고의 조화를 이룹니다.`;
    return desc;
  }

  // 천간합이 없는 경우 기존 로직
  const descriptions: Record<string, string> = {
    "상생 (나를 생하는)": `상대의 ${charB}일간이 당신의 ${charA}일간을 생해주어 도움을 받는 관계입니다.`,
    비화: `${charA}와(과) ${charB}는 같은 오행으로 서로 이해하기 쉬운 관계입니다.`,
    기타: `${charA}와(과) ${charB}는 서로 다른 성향을 가진 관계입니다.`,
  };

  desc = descriptions[relation] || "일간 관계를 분석합니다.";

  // 음양 조합 추가 설명
  if (yinyangCombo === "yang-yin" || yinyangCombo === "yin-yang") {
    desc += " 음양이 조화를 이루어 균형 잡힌 이상적인 조합입니다.";
  } else if (yinyangCombo === "yin-yin") {
    desc += " 둘 다 음간으로 차분하고 조용한 관계입니다.";
  } else if (yinyangCombo === "yang-yang") {
    desc += " 둘 다 양간으로 활발하고 적극적인 관계입니다.";
  }

  return desc;
}

/**
 * 오행명 한글 변환
 */
function getOhaengKoreanName(ohaeng: string): string {
  const names: Record<string, string> = {
    wood: "목(木)",
    fire: "화(火)",
    earth: "토(土)",
    metal: "금(金)",
    water: "수(水)",
  };
  return names[ohaeng] || ohaeng;
}

/**
 * 상세 설명 생성 (v2.5 - 천간합 추가)
 * @param ilganA - A의 일간 정보
 * @param ilganB - B의 일간 정보
 * @param relation - 오행 관계
 * @param yinyangCombo - 음양 조합
 * @param hapResult - 천간합 결과
 * @returns 상세 설명
 */
function generateDetailedExplanation(
  ilganA: { char: string; ohaeng: string; yinyang: "yang" | "yin" },
  ilganB: { char: string; ohaeng: string; yinyang: "yang" | "yin" },
  relation: string,
  yinyangCombo: string,
  hapResult: { isHap: boolean; hapName: string; hapType: string }
): string {
  const ohaengA = getOhaengKoreanName(ilganA.ohaeng);
  const ohaengB = getOhaengKoreanName(ilganB.ohaeng);

  let explanation = `📌 **일간 구성**\n`;
  explanation += `• 첫 번째 분: ${ilganA.char}(${ohaengA}, ${ilganA.yinyang === "yang" ? "양간" : "음간"})\n`;
  explanation += `• 두 번째 분: ${ilganB.char}(${ohaengB}, ${ilganB.yinyang === "yang" ? "양간" : "음간"})\n\n`;

  // 천간합 설명 (최우선)
  if (hapResult.isHap) {
    explanation += `✨ **천간합 발견!**\n`;
    explanation += `두 분의 일간은 ${hapResult.hapName}입니다! `;
    explanation += `천간합은 사주명리학에서 가장 강력한 인연의 표시로, 전생에 깊은 연이 있던 사이가 다시 만난 것을 의미합니다.\n\n`;
    explanation += `${hapResult.hapName}은 ${hapResult.hapType}로 변화하며, 두 사람이 만나면 서로 하나가 되어 새로운 에너지를 창조합니다. `;
    explanation += `이는 단순히 잘 맞는 것을 넘어서, 운명적으로 함께해야 할 천생연분의 관계입니다. `;
    explanation += `서로에게 강하게 끌리며, 함께 있으면 세상 그 누구도 갈라놓을 수 없는 끈끈한 유대감을 느낄 것입니다.\n\n`;
    explanation += `💫 천간합이 있는 두 분은 결혼이나 사업 동반자로서 최고의 궁합입니다. 서로를 보완하고 지지하며, 함께 큰 성공을 이룰 수 있습니다.\n\n`;
  }

  // 오행 관계 상세 설명
  explanation += `📌 **오행 관계**\n`;
  if (relation === "상생 (나를 생하는)") {
    explanation += `${ohaengB}는 ${ohaengA}를 생해주는 관계입니다. `;
    explanation += `이는 상대방이 당신에게 에너지를 불어넣어주고, 성장을 돕는 관계를 의미합니다. `;
    explanation += `상대방과 함께 있으면 자신감이 생기고 일이 잘 풀리는 느낌을 받을 수 있습니다.\n\n`;
  } else if (relation === "비화") {
    explanation += `${ohaengA}와 ${ohaengB}는 같은 오행입니다. `;
    explanation += `서로 비슷한 성향과 가치관을 가져 이해가 빠르고 공감대가 형성되기 쉽습니다. `;
    explanation += `하지만 너무 비슷해서 때로는 경쟁하거나 같은 실수를 반복할 수 있으니 주의가 필요합니다.\n\n`;
  } else {
    explanation += `${ohaengB}와 ${ohaengA}는 생해주는 관계도, 같은 오행도 아닙니다. `;
    explanation += `서로 다른 성향을 가지고 있어 때로는 이해하기 어려울 수 있지만, `;
    explanation += `그만큼 새로운 시각을 배우고 성장할 기회가 됩니다.\n\n`;
  }

  // 음양 조합 상세 설명
  explanation += `📌 **음양 조합**\n`;
  if (yinyangCombo === "yang-yin" || yinyangCombo === "yin-yang") {
    explanation += `음양이 서로 다른 이상적인 조합입니다. `;
    explanation += `양은 외향적이고 활동적이며, 음은 내향적이고 사려 깊습니다. `;
    explanation += `이 둘이 만나면 서로의 부족한 면을 채워주어 균형 잡힌 관계를 만들 수 있습니다. `;
    explanation += `한 사람이 앞으로 나아갈 때 다른 사람이 뒤에서 지지해주는 조화로운 관계입니다.\n\n`;
  } else if (yinyangCombo === "yang-yang") {
    explanation += `둘 다 양간으로 활발하고 적극적인 조합입니다. `;
    explanation += `함께 있으면 에너지가 넘치고 많은 일을 추진할 수 있지만, `;
    explanation += `때로는 둘 다 강해서 충돌하거나 의견 차이가 생길 수 있습니다. `;
    explanation += `서로 한 발씩 양보하고 경청하는 자세가 중요합니다.\n\n`;
  } else {
    explanation += `둘 다 음간으로 차분하고 신중한 조합입니다. `;
    explanation += `조용하고 안정적인 관계를 만들 수 있지만, `;
    explanation += `때로는 둘 다 소극적이어서 결정을 내리기 어렵거나 답답할 수 있습니다. `;
    explanation += `적극적으로 의사소통하고 때로는 과감하게 행동하는 것이 도움이 됩니다.\n\n`;
  }

  return explanation;
}

/**
 * 점수 계산 과정 설명 생성 (v2.3 신규)
 * @param ohaengScore - 오행 점수
 * @param yinyangScore - 음양 점수
 * @param totalScore - 총점
 * @returns 점수 계산 과정 설명
 */
function generateScoreBreakdown(
  ohaengScore: number,
  yinyangScore: number,
  totalScore: number
): string {
  // 점수 계산 섹션 전체 제거
  return "";
}

/**
 * 일간 궁합 분석 (메인 함수) - v2.5 천간합 추가 (20점 만점)
 * @param sajuA - A의 사주 정보
 * @param sajuB - B의 사주 정보
 * @returns 일간 분석 결과
 */
export function analyzeIlganCompatibility(
  sajuA: SajuInfo,
  sajuB: SajuInfo
): IlganAnalysis {
  // 일간 정보 추출
  const ilganA = getIlganInfo(sajuA.pillars.day.cheonGan);
  const ilganB = getIlganInfo(sajuB.pillars.day.cheonGan);

  // 천간합 체크
  const hapResult = checkCheonganHap(ilganA.char, ilganB.char);

  // 오행 관계 판단
  const ohaengRelation = getOhaengRelation(ilganA.ohaeng, ilganB.ohaeng);

  // 오행 점수 계산 (천간합: 20점, 상대가 나를 생: 10점, 같은 오행: 5점)
  const ohaengScore = calculateOhaengScore(ilganA.ohaeng, ilganB.ohaeng, ilganA.char, ilganB.char);

  // 음양 조합
  const yinyangCombo = `${ilganA.yinyang}-${ilganB.yinyang}`;

  // 음양 점수 계산 (사용 안 함)
  const yinyangScore = calculateYinyangScore(ilganA.yinyang, ilganB.yinyang);

  // 총점 계산 (최대 20점)
  const totalScore = Math.min(20, ohaengScore + yinyangScore);

  // 설명 생성
  const description = generateIlganDescription(
    ilganA.char,
    ilganB.char,
    ohaengRelation,
    yinyangCombo,
    hapResult
  );

  // 상세 설명 생성 (v2.5 - 천간합 추가)
  const detailedExplanation = generateDetailedExplanation(
    ilganA,
    ilganB,
    ohaengRelation,
    yinyangCombo,
    hapResult
  );

  // 점수 계산 과정 생성 (v2.3 신규)
  const scoreBreakdown = generateScoreBreakdown(
    ohaengScore,
    yinyangScore,
    totalScore
  );

  return {
    ohaengRelation,
    yinyangCombo,
    baseScore: ohaengScore, // v2.5: 오행 점수 (0, 5, 10, or 20)
    yinyangBonus: yinyangScore, // v2.5: 음양 점수 (0)
    totalScore: Math.round(totalScore * 10) / 10, // 소수점 첫째자리 (최대 20점)
    description,
    detailedExplanation, // v2.5: 상세 설명 (천간합 추가)
    scoreBreakdown, // v2.5: 점수 계산 과정 (제거됨)
  };
}
