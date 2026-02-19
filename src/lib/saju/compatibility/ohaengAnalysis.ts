// 오행(五行) 균형 분석 모듈
// PRD v2.0 기준

import type { SajuInfo } from "../types";
import type { OhaengDistribution, OhaengBalance } from "./types";
import {
  analyzeOhaengEnergy,
  toPercentages,
  createEmptyScores,
} from "../ohyaeng";

/**
 * 사주의 오행 분포 계산 (절대질량 방식 - Phase 3)
 * @param saju - 사주 정보
 * @returns 오행 분포 (백분율)
 */
function calculateOhaengDistribution(saju: SajuInfo): OhaengDistribution {
  // 오행 에너지 분석 (Phase 3: 절대질량 - 가중치 + 통근/투간)
  const analysis = analyzeOhaengEnergy(saju);

  // Phase 3 결과 검증 (절대질량 - 가장 정확한 오행 에너지)
  if (!analysis || !analysis.phase3 || !analysis.phase3.absolutePercentages) {
    // Phase 3 실패 시 Phase 2로 폴백
    console.warn('궁합 분석: Phase 3 실패, Phase 2(가중치)로 폴백');
    if (analysis?.phase2?.weightedPercentages) {
      const percentages = analysis.phase2.weightedPercentages;
      return {
        wood: Math.round(percentages.wood * 10) / 10,
        fire: Math.round(percentages.fire * 10) / 10,
        earth: Math.round(percentages.earth * 10) / 10,
        metal: Math.round(percentages.metal * 10) / 10,
        water: Math.round(percentages.water * 10) / 10,
      };
    }

    // Phase 2도 실패 시 Phase 1로 폴백
    console.warn('궁합 분석: Phase 2도 실패, Phase 1(기초)로 폴백');
    if (analysis?.phase1?.detailedCounts) {
      const percentages = toPercentages(analysis.phase1.detailedCounts);
      return {
        wood: Math.round(percentages.wood * 10) / 10,
        fire: Math.round(percentages.fire * 10) / 10,
        earth: Math.round(percentages.earth * 10) / 10,
        metal: Math.round(percentages.metal * 10) / 10,
        water: Math.round(percentages.water * 10) / 10,
      };
    }

    throw new Error('오행 분석 결과가 올바르지 않습니다. 사주 정보를 확인해주세요.');
  }

  // ⭐ Phase 3 절대질량 백분율 사용 (위치 가중치 + 사령 + 통근/투간)
  const percentages = analysis.phase3.absolutePercentages;

  return {
    wood: Math.round(percentages.wood * 10) / 10,
    fire: Math.round(percentages.fire * 10) / 10,
    earth: Math.round(percentages.earth * 10) / 10,
    metal: Math.round(percentages.metal * 10) / 10,
    water: Math.round(percentages.water * 10) / 10,
  };
}

/**
 * 상호 보완성 분석
 * A에 부족한 오행을 B가 채워주는지, B에 부족한 오행을 A가 채워주는지 분석
 */
function analyzeComplementarity(
  distA: OhaengDistribution,
  distB: OhaengDistribution
): number {
  let complementScore = 0;

  const ohaengs: (keyof OhaengDistribution)[] = [
    "wood",
    "fire",
    "earth",
    "metal",
    "water",
  ];

  for (const ohaeng of ohaengs) {
    const aValue = distA[ohaeng];
    const bValue = distB[ohaeng];

    // A가 부족한데 B가 많으면 보완 (+5점)
    if (aValue < 15 && bValue > 25) {
      complementScore += 5;
    }

    // B가 부족한데 A가 많으면 보완 (+5점)
    if (bValue < 15 && aValue > 25) {
      complementScore += 5;
    }

    // 둘 다 부족하면 감점 (-3점)
    if (aValue < 10 && bValue < 10) {
      complementScore -= 3;
    }

    // 둘 다 과다하면 감점 (-3점)
    if (aValue > 35 && bValue > 35) {
      complementScore -= 3;
    }
  }

  return complementScore;
}

/**
 * 오행명 한글 변환
 */
function getOhaengKoreanName(ohaeng: keyof OhaengDistribution): string {
  const names: Record<keyof OhaengDistribution, string> = {
    wood: "木(목)",
    fire: "火(화)",
    earth: "土(토)",
    metal: "金(금)",
    water: "水(수)",
  };
  return names[ohaeng];
}

/**
 * 오행 균형 해석 텍스트 생성
 */
function generateOhaengAnalysis(
  distA: OhaengDistribution,
  distB: OhaengDistribution,
  complementScore: number,
  nameA: string,
  nameB: string
): string {
  const ohaengs: (keyof OhaengDistribution)[] = [
    "wood",
    "fire",
    "earth",
    "metal",
    "water",
  ];

  const complementaryPairs: string[] = [];
  const conflictPairs: string[] = [];

  for (const ohaeng of ohaengs) {
    const aValue = distA[ohaeng];
    const bValue = distB[ohaeng];
    const ohaengName = getOhaengKoreanName(ohaeng);

    // 보완 관계
    if (aValue < 15 && bValue > 25) {
      complementaryPairs.push(
        `${nameA}님이 부족한 ${ohaengName}를 ${nameB}님이 상당부분 보완해줍니다`
      );
    }
    if (bValue < 15 && aValue > 25) {
      complementaryPairs.push(
        `${nameB}님이 부족한 ${ohaengName}를 ${nameA}님이 상당부분 보완해줍니다`
      );
    }

    // 충돌 관계
    if (aValue < 10 && bValue < 10) {
      conflictPairs.push(`두 분 모두 ${ohaengName} 기운이 부족하여, 해당 부분이 채워질 수 있도록 서로 의식적인 노력이 필요합니다`);
    }
    if (aValue > 35 && bValue > 35) {
      conflictPairs.push(`두 분 모두 ${ohaengName} 기운이 강하여, 때로는 브레이크가 필요할 수 있습니다. 서로 양보하는 지혜가 중요합니다`);
    }
  }

  let analysis = "";

  if (complementaryPairs.length > 0) {
    analysis += complementaryPairs.join(". ") + ". ";
  }

  if (conflictPairs.length > 0) {
    analysis += conflictPairs.join(". ") + ".";
  }

  if (analysis.length === 0) {
    if (complementScore >= 12) {
      analysis = "오행 균형이 더할 나위 없이 완벽합니다.";
    } else if (complementScore >= 5) {
      analysis = "서로의 부족함을 채워주는 좋은 균형을 이루고 있습니다.";
    } else if (complementScore >= 0) {
      analysis = "평범하고 무난한 오행 균형입니다.";
    } else {
      analysis = "비슷한 점이 많아 때로는 노력이 필요한 균형입니다.";
    }
  }

  return analysis.trim();
}

/**
 * 오행 특성 설명
 */
function getOhaengCharacteristics(ohaeng: keyof OhaengDistribution): {
  meaning: string;
  lacking: string;
  excessive: string;
} {
  const characteristics: Record<
    keyof OhaengDistribution,
    { meaning: string; lacking: string; excessive: string }
  > = {
    wood: {
      meaning: "아이 같은 호기심, 뚫고 나가는 힘, 따뜻한 인간애",
      lacking:
        "시작하는 것을 두려워하고, 마음이 여려 상처받기 쉽습니다",
      excessive:
        "고집이 세고 앞뒤 안 가리고 덤벼들어 주변을 피곤하게 할 수 있습니다",
    },
    fire: {
      meaning: "화려한 표현, 감추지 않는 솔직함, 예의와 예절",
      lacking:
        "매사에 의욕이 없고 냉소적이거나, 속마음을 알기 어렵습니다",
      excessive:
        "불같이 화를 내고 금방 식거나, 참을성이 부족하여 실수를 할 수 있습니다",
    },
    earth: {
      meaning: "안정, 신뢰, 묵묵한 믿음, 모든 것을 품는 포용력",
      lacking:
        "뚝심이 부족해 이리저리 휘둘리거나, 불안감을 자주 느낄 수 있습니다",
      excessive:
        "융통성이 없어 답답하거나, 의심이 많아 마음을 쉽게 열지 않습니다",
    },
    metal: {
      meaning: "냉철한 이성, 맺고 끊음의 확실함, 의리",
      lacking:
        "우유부단하여 결정을 내리지 못하고, 마무리가 흐지부지될 수 있습니다",
      excessive:
        "너무 날카로워 상대에게 말로 상처를 주거나, 지나치게 원칙을 강요할 수 있습니다",
    },
    water: {
      meaning: "유연한 사고, 깊은 통찰력, 부드러운 친화력, 성적인 매력",
      lacking:
        "융통성이 부족해 꽉 막힌 느낌을 주거나, 매사에 너무 건조할 수 있습니다",
      excessive:
        "생각이 너무 많아 실행력이 떨어지거나, 음울한 생각에 빠지기 쉽습니다",
    },
  };

  return characteristics[ohaeng];
}

/**
 * 상세 설명 생성 (v2.3 신규)
 * @param distA - A의 오행 분포
 * @param distB - B의 오행 분포
 * @param complementScore - 보완 점수
 * @returns 상세 설명
 */
function generateDetailedExplanation(
  distA: OhaengDistribution,
  distB: OhaengDistribution,
  complementScore: number,
  nameA: string,
  nameB: string
): string {
  const ohaengs: (keyof OhaengDistribution)[] = [
    "wood",
    "fire",
    "earth",
    "metal",
    "water",
  ];

  let explanation = `📌 **오행 분포**\n\n`;

  // 첫 번째 분의 오행 분포
  explanation += `**${nameA}님:**\n`;
  for (const ohaeng of ohaengs) {
    const value = distA[ohaeng];
    const name = getOhaengKoreanName(ohaeng);
    let status = "";
    if (value < 10) status = " (부족)";
    else if (value < 15) status = " (약간 부족)";
    else if (value > 35) status = " (과다)";
    else if (value > 25) status = " (많음)";
    explanation += `• ${name}: ${value}%${status}\n`;
  }

  explanation += `\n**${nameB}님:**\n`;
  for (const ohaeng of ohaengs) {
    const value = distB[ohaeng];
    const name = getOhaengKoreanName(ohaeng);
    let status = "";
    if (value < 10) status = " (부족)";
    else if (value < 15) status = " (약간 부족)";
    else if (value > 35) status = " (과다)";
    else if (value > 25) status = " (많음)";
    explanation += `• ${name}: ${value}%${status}\n`;
  }

  explanation += `\n📌 **보완 관계 분석**\n\n`;

  // 보완 관계 상세 설명
  const complements: string[] = [];
  const conflicts: string[] = [];

  for (const ohaeng of ohaengs) {
    const aValue = distA[ohaeng];
    const bValue = distB[ohaeng];
    const ohaengName = getOhaengKoreanName(ohaeng);
    const characteristics = getOhaengCharacteristics(ohaeng);

    // A가 부족한데 B가 많으면 보완
    if (aValue < 15 && bValue > 25) {
      complements.push(
        `✅ **${ohaengName} 보완 (첫 번째 분 ${aValue}% → 두 번째 분 ${bValue}%)**\n` +
          `   첫 번째 분은 ${characteristics.lacking.replace("습니다", "지만")}, ` +
          `두 번째 분의 풍부한 ${ohaengName}가 이를 채워줍니다. ` +
          `두 번째 분과 함께 있으면 ${characteristics.meaning} 면에서 균형을 찾을 수 있습니다.`
      );
    }

    // B가 부족한데 A가 많으면 보완
    if (bValue < 15 && aValue > 25) {
      complements.push(
        `✅ **${ohaengName} 보완 (두 번째 분 ${bValue}% → 첫 번째 분 ${aValue}%)**\n` +
          `   두 번째 분은 ${characteristics.lacking.replace("습니다", "지만")}, ` +
          `첫 번째 분의 풍부한 ${ohaengName}가 이를 채워줍니다. ` +
          `첫 번째 분과 함께 있으면 ${characteristics.meaning} 면에서 균형을 찾을 수 있습니다.`
      );
    }

    // 둘 다 부족하면 문제
    if (aValue < 10 && bValue < 10) {
      conflicts.push(
        `⚠️ **${ohaengName} 공통 부족 (첫 번째 분 ${aValue}%, 두 번째 분 ${bValue}%)**\n` +
          `   두 분 모두 ${ohaengName}가 부족합니다. ` +
          `함께 있을 때 ${characteristics.lacking} ` +
          `의식적으로 ${characteristics.meaning} 측면을 보완하려는 노력이 필요합니다.`
      );
    }

    // 둘 다 과다하면 문제
    if (aValue > 35 && bValue > 35) {
      conflicts.push(
        `⚠️ **${ohaengName} 공통 과다 (첫 번째 분 ${aValue}%, 두 번째 분 ${bValue}%)**\n` +
          `   두 분 모두 ${ohaengName}가 과다합니다. ` +
          `함께 있을 때 ${characteristics.excessive} ` +
          `서로 견제하고 균형을 맞추려는 노력이 필요합니다.`
      );
    }
  }

  if (complements.length > 0) {
    explanation += complements.join("\n\n") + "\n\n";
  } else {
    explanation += `두 분의 오행 분포가 비슷하여 특별히 보완되는 관계는 없습니다.\n\n`;
  }

  if (conflicts.length > 0) {
    explanation += `📌 **주의가 필요한 부분**\n\n`;
    explanation += conflicts.join("\n\n") + "\n\n";
  }

  // 전체 평가
  explanation += `📌 **종합 평가**\n\n`;
  if (complementScore >= 12) {
    explanation += `두 분의 오행 조화는 신이 빚은 듯 완벽합니다! 서로의 부족함을 기가 막히게 채워주어, 함께 있을 때 비로소 완전한 하나가 됩니다. `;
    explanation += `이런 궁합은 험한 세상을 헤쳐나가는 데 있어 서로에게 가장 강력한 무기이자 방패가 되어줍니다.\n`;
  } else if (complementScore >= 5) {
    explanation += `두 분의 오행 균형은 꽤 조화롭습니다. 서로가 서로에게 긍정적인 영향을 주고받으며, 함께 성장할 수 있는 건강한 관계입니다. `;
    explanation += `사소한 차이가 있더라도 그것은 서로를 지루하지 않게 만드는 매력 포인트가 될 것입니다.\n`;
  } else if (complementScore >= 0) {
    explanation += `두 분의 오행 균형은 무난하고 평범합니다. 특별히 모자라지도, 넘치지도 않는 관계입니다. `;
    explanation += `드라마틱한 보완은 없지만, 그렇기에 더욱 담백하고 편안한 관계를 유지할 수 있습니다. 서로의 노력이 곧바로 관계의 깊이로 이어질 것입니다.\n`;
  } else {
    explanation += `두 분은 오행 구성이 비슷하여, 좋을 때는 한없이 좋지만 나쁠 때는 같이 힘들 수 있습니다. `;
    explanation += `하지만 '동병상련'의 마음으로 누구보다 깊이 공감할 수 있는 사이이기도 합니다. 서로의 부족한 점을 탓하기보다, 함께 손잡고 채워나가려는 노력이 두 분을 더욱 단단하게 묶어줄 것입니다.\n`;
  }

  return explanation;
}

/**
 * 점수 계산 과정 설명 생성 (v2.3 신규)
 * @param distA - A의 오행 분포
 * @param distB - B의 오행 분포
 * @param rawComplementScore - 원점수
 * @param normalizedScore - 정규화된 점수
 * @returns 점수 계산 과정 설명
 */
function generateScoreBreakdown(
  distA: OhaengDistribution,
  distB: OhaengDistribution,
  rawComplementScore: number,
  normalizedScore: number
): string {
  // 점수 계산 섹션 전체 제거 - 디테일한 계산방식 비공개
  return "";
}

/**
 * 오행 궁합 분석 (메인 함수) - v2.3
 * @param sajuA - A의 사주 정보
 * @param sajuB - B의 사주 정보
 * @returns 오행 균형 분석 결과
 */
export function analyzeOhaengCompatibility(
  sajuA: SajuInfo,
  sajuB: SajuInfo
): OhaengBalance {
  // 이름 추출 (기본값 설정)
  const nameA = sajuA.name || '첫 번째 분';
  const nameB = sajuB.name || '두 번째 분';

  // 각 사주의 오행 분포 계산
  const distA = calculateOhaengDistribution(sajuA);
  const distB = calculateOhaengDistribution(sajuB);

  // 보완 점수 계산 (원점수)
  const rawComplementScore = analyzeComplementarity(distA, distB);

  // 0~40점 범위로 정규화 (기준점 20점) - v2.3: 오행 균형 중요도 상향
  const normalizedScore = Math.max(0, Math.min(40, 20 + rawComplementScore));

  // 해석 텍스트 생성
  const analysis = generateOhaengAnalysis(distA, distB, rawComplementScore, nameA, nameB);

  // 상세 설명 생성 (v2.3 신규)
  const detailedExplanation = generateDetailedExplanation(
    distA,
    distB,
    rawComplementScore,
    nameA,
    nameB
  );

  // 점수 계산 과정 생성 (v2.3 신규)
  const scoreBreakdown = generateScoreBreakdown(
    distA,
    distB,
    rawComplementScore,
    normalizedScore
  );

  return {
    personA: distA,
    personB: distB,
    complementScore: Math.round(normalizedScore * 10) / 10, // 소수점 첫째자리
    analysis,
    detailedExplanation, // v2.3: 상세 설명
    scoreBreakdown, // v2.3: 점수 계산 과정
  };
}
