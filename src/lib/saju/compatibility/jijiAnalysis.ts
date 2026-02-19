// 지지(地支) 합충 분석 모듈
// PRD v2.5 기준 - 지지 총점: 30점 (v2.0에서 40점에서 30점으로 변경)

import type { SajuInfo } from "../types";
import type {
  JijiInteraction,
  JijiAnalysisResult,
  PillarPosition,
  JijiInteractionType,
} from "./types";
import {
  yukhabPairs,
  samhabGroups,
  banghabGroups,
  chungPairs,
  hyeongRelations,
  haePairs,
  paPairs,
  jijiScores,
  positionWeight,
} from "./constants";

/**
 * 배열에 두 요소가 모두 포함되어 있는지 확인 (순서 무관)
 */
function hasBothElements(arr: string[], elem1: string, elem2: string): boolean {
  return arr.includes(elem1) && arr.includes(elem2);
}

/**
 * 육합(六合) 판단
 */
function isYukhab(jiziA: string, jiziB: string): boolean {
  // 같은 지지는 육합이 아님
  if (jiziA === jiziB) return false;
  return yukhabPairs.some((pair) => hasBothElements(pair, jiziA, jiziB));
}

/**
 * 삼합(三合) 판단 - 3개가 필요하므로 궁합에서는 사용 안 함
 * (두 사주에서 2개만 만나므로 반합으로 판단)
 */
function isSamhab(jijis: string[]): boolean {
  if (jijis.length < 3) return false;
  return samhabGroups.some(
    (group) =>
      jijis.includes(group[0]) &&
      jijis.includes(group[1]) &&
      jijis.includes(group[2])
  );
}

/**
 * 반합(半合) 판단 - 삼합 중 2개만 있을 때
 * 왕지가 포함되어 있어야 반합으로 인정
 * 예: 巳酉丑(금국)에서 왕지는 酉, 巳-酉 또는 酉-丑만 반합
 */
function isBanhab(jiziA: string, jiziB: string): boolean {
  // 같은 지지는 반합이 아님
  if (jiziA === jiziB) return false;

  for (const group of samhabGroups) {
    // 왕지는 각 삼합 그룹의 두 번째 원소
    // 申子辰 -> 子, 亥卯未 -> 卯, 寅午戌 -> 午, 巳酉丑 -> 酉
    const wangji = group[1];

    // 두 지지가 모두 그룹에 속하는지 확인
    const bothInGroup = group.includes(jiziA) && group.includes(jiziB);

    // 왕지가 포함되어 있는지 확인
    const hasWangji = jiziA === wangji || jiziB === wangji;

    if (bothInGroup && hasWangji) {
      return true;
    }
  }
  return false;
}

/**
 * 방합(方合) 판단 - 3개가 필요하므로 궁합에서는 사용 제한적
 */
function isBanghab(jijis: string[]): boolean {
  if (jijis.length < 3) return false;
  return banghabGroups.some(
    (group) =>
      jijis.includes(group[0]) &&
      jijis.includes(group[1]) &&
      jijis.includes(group[2])
  );
}

/**
 * 충(沖) 판단
 */
function isChung(jiziA: string, jiziB: string): boolean {
  // 같은 지지는 충이 아님
  if (jiziA === jiziB) return false;
  return chungPairs.some((pair) => hasBothElements(pair, jiziA, jiziB));
}

/**
 * 형(刑) 판단 - 삼형/상형/자형
 */
function isHyeong(jiziA: string, jiziB: string): {
  isHyeong: boolean;
  type?: string;
} {
  // 삼형 (3개 필요하므로 2개만으로는 완성 안됨, 일단 체크)
  // 같은 지지는 삼형이 아님
  if (jiziA !== jiziB) {
    for (const group of hyeongRelations.samhyeong) {
      if (hasBothElements(group, jiziA, jiziB)) {
        return { isHyeong: true, type: "삼형" };
      }
    }
  }

  // 상형
  // 같은 지지는 상형이 아님
  if (jiziA !== jiziB) {
    for (const pair of hyeongRelations.sanghyeong) {
      if (hasBothElements(pair, jiziA, jiziB)) {
        return { isHyeong: true, type: "상형" };
      }
    }
  }

  // 자형 (같은 지지) - 궁합 분석에서는 제외
  // 두 사람의 사주에서 같은 지지가 만나는 것은 자형으로 보지 않음
  // for (const pair of hyeongRelations.jahyeong) {
  //   if (pair[0] === jiziA && pair[1] === jiziB && jiziA === jiziB) {
  //     return { isHyeong: true, type: "자형" };
  //   }
  // }

  return { isHyeong: false };
}

/**
 * 해(害) 판단
 */
function isHae(jiziA: string, jiziB: string): boolean {
  // 같은 지지는 해가 아님
  if (jiziA === jiziB) return false;
  return haePairs.some((pair) => hasBothElements(pair, jiziA, jiziB));
}

/**
 * 파(破) 판단
 */
function isPa(jiziA: string, jiziB: string): boolean {
  // 같은 지지는 파가 아님
  if (jiziA === jiziB) return false;
  return paPairs.some((pair) => hasBothElements(pair, jiziA, jiziB));
}

/**
 * 개별 상호작용 점수 계산 (위치별 가중치 적용)
 */
function calculateInteractionScore(
  type: JijiInteractionType,
  posA: PillarPosition,
  posB: PillarPosition
): number {
  const baseScore = jijiScores[type];
  const weightA = positionWeight[posA];
  const weightB = positionWeight[posB];
  const avgWeight = (weightA + weightB) / 2;

  return baseScore * avgWeight;
}

/**
 * 두 사주의 모든 지지 상호작용 탐색
 */
function findAllInteractions(
  sajuA: SajuInfo,
  sajuB: SajuInfo
): JijiInteraction[] {
  const interactions: JijiInteraction[] = [];

  const positions: PillarPosition[] = ["year", "month", "day", "hour"];

  // A의 각 지지와 B의 각 지지 비교 (총 16개 조합)
  for (const posA of positions) {
    for (const posB of positions) {
      const jiziA = sajuA.pillars[posA].jiJi.char;
      const jiziB = sajuB.pillars[posB].jiJi.char;

      // 육합 체크
      if (isYukhab(jiziA, jiziB)) {
        const score = calculateInteractionScore("yukhab", posA, posB);
        interactions.push({
          type: "yukhab",
          positionA: posA,
          positionB: posB,
          jiziA,
          jiziB,
          score,
          weight: (positionWeight[posA] + positionWeight[posB]) / 2,
        });
      }

      // 반합 체크
      if (isBanhab(jiziA, jiziB)) {
        const score = calculateInteractionScore("banhab", posA, posB);
        interactions.push({
          type: "banhab",
          positionA: posA,
          positionB: posB,
          jiziA,
          jiziB,
          score,
          weight: (positionWeight[posA] + positionWeight[posB]) / 2,
        });
      }

      // 충 체크
      if (isChung(jiziA, jiziB)) {
        const score = calculateInteractionScore("chung", posA, posB);
        interactions.push({
          type: "chung",
          positionA: posA,
          positionB: posB,
          jiziA,
          jiziB,
          score,
          weight: (positionWeight[posA] + positionWeight[posB]) / 2,
        });
      }

      // 형 체크
      const hyeongResult = isHyeong(jiziA, jiziB);
      if (hyeongResult.isHyeong) {
        const score = calculateInteractionScore("hyeong", posA, posB);
        interactions.push({
          type: "hyeong",
          positionA: posA,
          positionB: posB,
          jiziA,
          jiziB,
          score,
          weight: (positionWeight[posA] + positionWeight[posB]) / 2,
        });
      }

      // 해 체크
      if (isHae(jiziA, jiziB)) {
        const score = calculateInteractionScore("hae", posA, posB);
        interactions.push({
          type: "hae",
          positionA: posA,
          positionB: posB,
          jiziA,
          jiziB,
          score,
          weight: (positionWeight[posA] + positionWeight[posB]) / 2,
        });
      }

      // 파 체크
      if (isPa(jiziA, jiziB)) {
        const score = calculateInteractionScore("pa", posA, posB);
        interactions.push({
          type: "pa",
          positionA: posA,
          positionB: posB,
          jiziA,
          jiziB,
          score,
          weight: (positionWeight[posA] + positionWeight[posB]) / 2,
        });
      }
    }
  }

  return interactions;
}

/**
 * 지지 관계 요약 텍스트 생성
 */
function generateJijiSummary(interactions: JijiInteraction[]): string {
  const positive = interactions.filter((i) =>
    ["yukhab", "samhab", "banhab", "banghab"].includes(i.type)
  );
  const negative = interactions.filter((i) =>
    ["chung", "hyeong", "hae", "pa"].includes(i.type)
  );

  const positionNames: Record<PillarPosition, string> = {
    year: "년지",
    month: "월지",
    day: "일지",
    hour: "시지",
  };

  let summary = "";

  // 긍정 요소 강조
  if (positive.length > 0) {
    const bestInteraction = positive.reduce((prev, curr) =>
      curr.score > prev.score ? curr : prev
    );

    if (bestInteraction.type === "yukhab") {
      summary += `${positionNames[bestInteraction.positionA]}와 ${
        positionNames[bestInteraction.positionB]
      }에 육합이 있어 `;
      if (
        bestInteraction.positionA === "day" ||
        bestInteraction.positionB === "day"
      ) {
        summary += "전생의 연인이 다시 만난 듯, 속궁합부터 마음까지 찰떡같이 맞아떨어지는 천생연분입니다.";
      } else {
        summary += "육합은 서로에게 강하게 이끌리며, 보이지 않는 끈으로 연결된 듯한 좋은 관계입니다.";
      }
    } else if (bestInteraction.type === "banhab") {
      summary += "두 사람이 손을 잡고 같은 곳을 바라보는 형상으로, 함께 미래를 그려나가기에 더없이 훌륭한 협력적 관계입니다.";
    }
  }

  // 부정 요소 주의
  if (negative.length > 0) {
    const worstInteraction = negative.reduce((prev, curr) =>
      curr.score < prev.score ? curr : prev
    );

    if (summary.length > 0) summary += " ";

    if (worstInteraction.type === "chung") {
      summary += `${positionNames[worstInteraction.positionA]}와 ${
        positionNames[worstInteraction.positionB]
      }에 충이 있어 `;
      if (
        worstInteraction.positionA === "day" ||
        worstInteraction.positionB === "day"
      ) {
        summary += "서로 너무 다르기에 강렬하게 끌리지만, 그만큼 부딪힘도 클 수 있습니다. 다름을 인정하는 배려가 사랑의 열쇠입니다.";
      } else {
        summary += "가끔씩 찾아오는 의견 차이는 두 분의 관계를 단단하게 만드는 비온 뒤의 땅과 같습니다. 지혜로운 대화가 필요합니다.";
      }
    } else if (worstInteraction.type === "hyeong") {
      summary += "사랑하다 보면 겪게 되는 성장통과 같습니다. 서로의 예민한 부분을 건드리지 않도록 조심하며 깎아나가는 과정이 필요합니다.";
    }
  }

  if (summary.length === 0) {
    summary = "특별한 합충은 없지만, 오히려 자극적이지 않아 편안하고 친구처럼 오래갈 수 있는 안정적인 궁합입니다.";
  }

  return summary;
}

/**
 * 상호작용 타입별 한글명
 */
function getInteractionKoreanName(type: JijiInteractionType): string {
  const names: Record<JijiInteractionType, string> = {
    yukhab: "육합(六合)",
    samhab: "삼합(三合)",
    banhab: "반합(半合)",
    banghab: "방합(方合)",
    chung: "충(沖)",
    hyeong: "형(刑)",
    hae: "해(害)",
    pa: "파(破)",
  };
  return names[type];
}

/**
 * 상세 설명 생성 (v2.3 신규)
 */
function generateDetailedExplanation(
  interactions: JijiInteraction[]
): string {
  const positive = interactions.filter((i) =>
    ["yukhab", "samhab", "banhab", "banghab"].includes(i.type)
  );
  const negative = interactions.filter((i) =>
    ["chung", "hyeong", "hae", "pa"].includes(i.type)
  );

  const positionNames: Record<PillarPosition, string> = {
    year: "년지",
    month: "월지",
    day: "일지",
    hour: "시지",
  };

  let explanation = `📌 **지지 상호작용 분석**\n\n`;

  // 긍정적 상호작용 (합)
  if (positive.length > 0) {
    explanation += `✅ **좋은 관계 (합)**\n`;
    positive.forEach((interaction) => {
      const typeName = getInteractionKoreanName(interaction.type);
      explanation += `• ${positionNames[interaction.positionA]}(${interaction.jiziA}) ↔ ${positionNames[interaction.positionB]}(${interaction.jiziB}): ${typeName}\n`;

      if (interaction.type === "yukhab") {
        explanation += `  → 육합은 지지 관계 중에서 가장 끈끈하고 다정한 결합을 의미합니다. `;
        if (interaction.positionA === "day" || interaction.positionB === "day") {
          explanation += `특히 배우자 궁인 일지에 육합이 있다는 것은, 두 분이 영혼의 단짝임을 증명합니다. 말하지 않아도 통하는 텔레파시가 있고, 함께 있으면 세상의 풍파도 두렵지 않은 든든함이 있습니다. 서로가 서로의 안식처가 되어주는 최고의 궁합입니다.\n`;
        } else {
          explanation += `서로를 자연스럽게 끌어당기는 힘이 있어, 만남 자체가 즐겁고 편안합니다. 어려움이 닥쳐도 서로가 돕고 의지하며 슬기롭게 헤쳐나갈 수 있는 긍정적인 에너지가 가득합니다.\n`;
        }
      } else if (interaction.type === "banhab" || interaction.type === "samhab") {
        explanation += `  → 삼합과 반합은 서로 다른 개성을 가진 사람들이 모여 하나의 큰 목적을 이루는 '사회적 합'을 의미합니다. 두 분은 연인을 넘어 인생의 동반자로서 같은 방향을 향해 걸어갈 수 있습니다. 서로의 장점은 살려주고 단점은 보완해주며, 결혼이나 사업 등 현실적인 목표를 함께 이루어 나가는 데 있어 최상의 파트너십을 발휘할 것입니다.\n`;
      } else if (interaction.type === "banghab") {
        explanation += `  → 방합은 같은 방향성을 가진 관계입니다. 서로의 가치관이 비슷하여 이해가 빠릅니다.\n`;
      }
    });
    explanation += `\n`;
  }

  // 부정적 상호작용 (충형해파)
  if (negative.length > 0) {
    explanation += `⚠️ **주의가 필요한 관계 (충형해파)**\n`;
    negative.forEach((interaction) => {
      const typeName = getInteractionKoreanName(interaction.type);
      explanation += `• ${positionNames[interaction.positionA]}(${interaction.jiziA}) ↔ ${positionNames[interaction.positionB]}(${interaction.jiziB}): ${typeName}\n`;

      if (interaction.type === "chung") {
        explanation += `  → 충은 서로 반대되는 기운이 강하게 부딪치는 것을 의미하지만, 이것이 꼭 나쁜 것만은 아닙니다. `;
        if (interaction.positionA === "day" || interaction.positionB === "day") {
          explanation += `가장 가까운 배우자 자리에 충이 있다는 것은, 서로 너무나 다른 매력을 가졌음을 뜻합니다. 처음에는 그 다름에 강렬하게 끌리지만, 시간이 지나면 갈등의 원인이 될 수 있습니다. 하지만 이 충돌은 서로의 모난 부분을 깎아내어 둥글게 만드는 과정이기도 합니다. "틀림"이 아닌 "다름"을 인정하는 순간, 충은 역동적인 발전의 에너지가 됩니다.\n`;
        } else {
          explanation += `가끔 의견이 부딪칠 때가 있지만, 이는 서로의 관계를 재점검하고 더 단단하게 만드는 기회가 됩니다. 피하지 않고 대화로 푸는 지혜가 있다면 오히려 약이 되는 충돌입니다.\n`;
        }
      } else if (interaction.type === "hyeong") {
        explanation += `  → 형은 스트레스와 마찰을 의미합니다. 서로를 이해하려는 노력이 필요하며, 작은 일에 예민하지 않도록 주의하세요.\n`;
      } else if (interaction.type === "hae") {
        explanation += `  → 해는 서로 해를 끼치는 관계입니다. 오해가 생기기 쉬우므로 명확한 의사소통이 필요합니다.\n`;
      } else if (interaction.type === "pa") {
        explanation += `  → 파는 깨뜨리는 관계입니다. 약속이나 계획이 어그러질 수 있으니 유연성을 가지세요.\n`;
      }
    });
    explanation += `\n`;
  }

  // 중립적인 경우
  if (positive.length === 0 && negative.length === 0) {
    explanation += `특별한 지지 상호작용이 발견되지 않았습니다. 이는 나쁜 것이 아니며, 평범하고 안정적인 관계를 만들 수 있습니다. 지지보다는 일간이나 오행 균형이 더 중요할 수 있습니다.\n\n`;
  }

  // 지지 궁합의 의미
  explanation += `💡 **지지 궁합의 의미**\n`;
  explanation += `지지는 감정, 무의식, 일상적인 습관을 나타냅니다. 지지가 좋으면 일상생활에서 편안하고 자연스러운 관계를 만들 수 있습니다. 반대로 충형이 있어도 서로 이해하고 노력하면 충분히 좋은 관계를 유지할 수 있습니다.\n\n`;

  return explanation;
}

/**
 * 점수 계산 과정 설명 생성 (v2.3 신규)
 */
function generateScoreBreakdown(
  interactions: JijiInteraction[],
  rawScore: number,
  totalScore: number
): string {
  const positive = interactions.filter((i) =>
    ["yukhab", "samhab", "banhab", "banghab"].includes(i.type)
  );
  const negative = interactions.filter((i) =>
    ["chung", "hyeong", "hae", "pa"].includes(i.type)
  );

  // 점수 계산 섹션 전체 제거
  return "";
}

/**
 * 지지 궁합 분석 (메인 함수)
 */
export function analyzeJijiCompatibility(
  sajuA: SajuInfo,
  sajuB: SajuInfo
): JijiAnalysisResult {
  // 모든 상호작용 탐색
  const interactions = findAllInteractions(sajuA, sajuB);

  // 총점 합산 (음수 가능)
  const rawScore = interactions.reduce((sum, i) => sum + i.score, 0);

  // 0~30점 범위로 정규화 (v2.5: 40점에서 30점으로 변경)
  // 긍정 요소가 많으면 높은 점수, 부정 요소가 많으면 낮은 점수
  // 기준점: 육합 1개 (일지-일지) = 22.5점 정도
  const normalizedScore = Math.max(0, Math.min(30, 15 + rawScore));

  // 요약 생성
  const summary = generateJijiSummary(interactions);

  // 상세 설명 생성 (v2.3 신규)
  const detailedExplanation = generateDetailedExplanation(interactions);

  // 점수 계산 과정 생성 (v2.3 신규)
  const scoreBreakdown = generateScoreBreakdown(
    interactions,
    rawScore,
    Math.round(normalizedScore * 10) / 10
  );

  return {
    interactions,
    totalScore: Math.round(normalizedScore * 10) / 10, // 소수점 첫째자리
    summary,
    detailedExplanation, // v2.3: 상세 설명
    scoreBreakdown, // v2.3: 점수 계산 과정
  };
}
