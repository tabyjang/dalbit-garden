// 종합 점수 계산 모듈
// v2.5 기준 - 150점 만점 (기본100 + 천을귀인30 + 일주보너스20)
// v2.5 변경사항: 일간 20점 (천간합 추가), 지지 30점, 오행 40점, 십신 10점

import type {
  AllAnalyses,
  ScoreBreakdown,
  CompatibilityScore,
} from "./types";
import { gradeThresholds, maxTotalScore, guiinScoreSystem } from "./constants";

/**
 * 점수 정규화
 * 최소값~최대값 범위로 제한
 * @param score - 원본 점수
 * @param max - 최대 점수
 * @param min - 최소 점수 (기본값 0)
 * @returns 정규화된 점수
 */
export function normalizeScore(score: number, max: number, min: number = 0): number {
  return Math.max(min, Math.min(score, max));
}

/**
 * 점수 breakdown 계산 (v2.6)
 * 6개 분석 결과 → 점수 breakdown
 * v2.6: 각 항목별 최소값 적용 (기본 점수 최소 23점 보장)
 * @param analyses - 모든 분석 결과
 * @returns 점수 breakdown
 */
export function calculateBreakdown(analyses: AllAnalyses): ScoreBreakdown {
  return {
    ilgan: normalizeScore(analyses.ilgan.totalScore, 20, 5), // v2.6: 5~20점 (최소 5점)
    jiji: normalizeScore(analyses.jiji.totalScore, 30, 5), // v2.6: 5~30점 (최소 5점)
    ohaeng: normalizeScore(analyses.ohaeng.complementScore, 40, 10), // v2.6: 10~40점 (최소 10점)
    sibsin: normalizeScore(analyses.sibsin.totalScore, 10, 3), // v2.6: 3~10점 (최소 3점)
    guiin: normalizeScore(analyses.guiin.totalBonus, guiinScoreSystem.maxScore), // 0~30점 (보너스)
    personalIlju: normalizeScore(analyses.personalIlju.totalBonus, 20), // 0~20점 (보너스)
  };
}

/**
 * 총점 계산 (v2.3)
 * 기본 점수(100) + 천을귀인 보너스(0~30) + 일주 보너스(0~20) = 최대 150점
 * @param breakdown - 점수 breakdown
 * @returns 기본 점수, 보너스 점수, 총점
 */
export function calculateTotalScore(breakdown: ScoreBreakdown): {
  baseScore: number;
  guiinBonus: number;
  personalIljuBonus: number;
  total: number;
} {
  // 기본 점수 계산 (100점 만점)
  const baseScore =
    breakdown.ilgan + breakdown.jiji + breakdown.ohaeng + breakdown.sibsin;

  // 천을귀인 보너스 (v2.2: 30점)
  const guiinBonus = breakdown.guiin;

  // 일주 천을귀인 보너스 (v2.2: 20점)
  const personalIljuBonus = breakdown.personalIlju;

  // 전체 점수 (최대 150점)
  const total = Math.min(baseScore + guiinBonus + personalIljuBonus, maxTotalScore);

  return {
    baseScore: Math.round(baseScore * 10) / 10,
    guiinBonus: Math.round(guiinBonus * 10) / 10,
    personalIljuBonus: Math.round(personalIljuBonus * 10) / 10,
    total: Math.round(total * 10) / 10,
  };
}

/**
 * 등급 산출
 * 점수 → 등급 변환
 * @param score - 총점
 * @returns 등급 (S+/S/A/B/C/D)
 */
export function getGrade(
  score: number
): "S+" | "S" | "A" | "B" | "C" | "D" {
  if (score >= gradeThresholds["S+"]) return "S+";
  if (score >= gradeThresholds["S"]) return "S";
  if (score >= gradeThresholds["A"]) return "A";
  if (score >= gradeThresholds["B"]) return "B";
  if (score >= gradeThresholds["C"]) return "C";
  return "D";
}

/**
 * 등급별 메시지 생성
 * @param grade - 등급
 * @returns 등급 메시지
 */
export function generateGradeMessage(
  grade: "S+" | "S" | "A" | "B" | "C" | "D"
): string {
  const messages = {
    "S+": "천생연분에 가까운 최고의 궁합입니다!",
    S: "매우 좋은 궁합입니다.",
    A: "좋은 궁합입니다.",
    B: "평범한 궁합입니다.",
    C: "노력이 필요한 관계입니다.",
    D: "많은 이해와 노력이 필요합니다.",
  };

  return messages[grade];
}

/**
 * 장점 추출 (v2.2)
 * 분석 결과에서 장점 추출
 * @param analyses - 모든 분석 결과
 * @param breakdown - 점수 breakdown
 * @returns 장점 목록
 */
export function extractStrengths(
  analyses: AllAnalyses,
  breakdown: ScoreBreakdown
): string[] {
  const strengths: string[] = [];

  // 일주 천을귀인 강조 (v2.2 신규)
  if (breakdown.personalIlju > 0) {
    if (breakdown.personalIlju >= 20) {
      strengths.push(
        "두 분 모두 천을귀인 일주로 축복받은 인연입니다"
      );
    } else if (analyses.personalIlju.myIljuIsCheonEulGuiin) {
      strengths.push(
        `당신의 ${analyses.personalIlju.myIlju}일주는 타고난 복이 있는 귀한 일주입니다`
      );
    } else if (analyses.personalIlju.opponentIljuIsCheonEulGuiin) {
      strengths.push(
        `상대의 ${analyses.personalIlju.opponentIlju}일주는 타고난 복이 있는 귀한 일주입니다`
      );
    }
  }

  // 천을귀인 특별 강조 (보너스 점수가 있을 경우)
  if (breakdown.guiin > 0) {
    if (analyses.guiin.isExceptionalMatch) {
      strengths.push(
        "양쪽 일지에 모두 천을귀인이 있어 천생연분에 가까운 인연입니다"
      );
    } else if (breakdown.guiin >= 20) {
      strengths.push("상대가 당신에게 큰 귀인이 됩니다");
    } else if (breakdown.guiin >= 10) {
      strengths.push("상대가 당신에게 좋은 영향을 줍니다");
    }
  }

  // 일간 관계 (v2.5: 15점 이상 좋음, 최대 20점)
  if (breakdown.ilgan >= 15) {
    if (analyses.ilgan.ohaengRelation.includes("상생")) {
      strengths.push("상생 관계로 서로를 성장시키고 발전시킵니다");
    }
    if (
      analyses.ilgan.yinyangCombo === "yang-yin" ||
      analyses.ilgan.yinyangCombo === "yin-yang"
    ) {
      strengths.push("음양이 조화를 이루어 균형 잡힌 관계입니다");
    }
  }

  // 지지 관계 (20점 이상 좋음)
  if (breakdown.jiji >= 20) {
    const hasYukhab = analyses.jiji.interactions.some(
      (i) => i.type === "yukhab"
    );
    const hasBanhab = analyses.jiji.interactions.some(
      (i) => i.type === "banhab"
    );

    if (hasYukhab) {
      strengths.push("지지에 육합이 있어 서로 끌리는 좋은 관계입니다");
    } else if (hasBanhab) {
      strengths.push("지지에 반합이 있어 서로 보완하는 관계입니다");
    }
  }

  // 오행 균형 (15점 이상 좋음)
  if (breakdown.ohaeng >= 15) {
    strengths.push("오행 균형이 좋아 서로 부족한 부분을 채워줍니다");
  }

  // 십신 관계 (v2.5: 7점 이상 좋음, 최대 10점)
  if (breakdown.sibsin >= 7) {
    if (
      analyses.sibsin.aToB === "정재" ||
      analyses.sibsin.aToB === "정관" ||
      analyses.sibsin.bToA === "정재" ||
      analyses.sibsin.bToA === "정관"
    ) {
      strengths.push("십신 관계가 배우자로서 매우 좋습니다");
    }
  }

  // 장점이 없으면 기본 메시지
  if (strengths.length === 0) {
    strengths.push("서로 이해하고 노력하면 좋은 관계를 만들 수 있습니다");
  }

  return strengths;
}

/**
 * 주의점 추출
 * 분석 결과에서 주의점 추출
 * @param analyses - 모든 분석 결과
 * @param breakdown - 점수 breakdown
 * @returns 주의점 목록
 */
export function extractChallenges(
  analyses: AllAnalyses,
  breakdown: ScoreBreakdown
): string[] {
  const challenges: string[] = [];

  // 일간 관계 (v2.5: 10점 미만 주의, 최대 20점)
  if (breakdown.ilgan < 10) {
    if (analyses.ilgan.ohaengRelation.includes("상극")) {
      challenges.push(
        "일간이 상극 관계로 서로 다른 성향이 갈등을 일으킬 수 있습니다"
      );
    } else if (analyses.ilgan.ohaengRelation.includes("비화")) {
      challenges.push("같은 오행으로 동질감은 있지만 경쟁할 수 있습니다");
    }
  }

  // 지지 관계 (15점 미만 주의)
  if (breakdown.jiji < 15) {
    const hasChung = analyses.jiji.interactions.some(
      (i) => i.type === "chung"
    );
    const hasHyeong = analyses.jiji.interactions.some(
      (i) => i.type === "hyeong"
    );

    if (hasChung) {
      // 일지 충인지 확인
      const dayChung = analyses.jiji.interactions.find(
        (i) =>
          i.type === "chung" &&
          (i.positionA === "day" || i.positionB === "day")
      );

      if (dayChung) {
        challenges.push(
          "일지에 충이 있어 갈등이 있을 수 있으니 이해와 배려가 필요합니다"
        );
      } else {
        challenges.push("지지에 충이 있어 가끔 의견 충돌이 있을 수 있습니다");
      }
    }

    if (hasHyeong) {
      challenges.push("지지에 형이 있어 스트레스가 발생할 수 있습니다");
    }
  }

  // 오행 균형 (10점 미만 주의)
  if (breakdown.ohaeng < 10) {
    const { personA, personB } = analyses.ohaeng;

    // 둘 다 부족한 오행 찾기
    const lackingElements: string[] = [];
    const ohaengs: Array<keyof typeof personA> = [
      "wood",
      "fire",
      "earth",
      "metal",
      "water",
    ];
    const ohaengNames = {
      wood: "木(목)",
      fire: "火(화)",
      earth: "土(토)",
      metal: "金(금)",
      water: "水(수)",
    };

    for (const ohaeng of ohaengs) {
      if (personA[ohaeng] < 10 && personB[ohaeng] < 10) {
        lackingElements.push(ohaengNames[ohaeng]);
      }
    }

    if (lackingElements.length > 0) {
      challenges.push(
        `둘 다 ${lackingElements.join(", ")}가 부족하여 주의가 필요합니다`
      );
    }
  }

  // 십신 관계 (v2.5: 5점 미만 주의, 최대 10점)
  if (breakdown.sibsin < 5) {
    if (
      analyses.sibsin.aToB === "겁재" ||
      analyses.sibsin.bToA === "겁재"
    ) {
      challenges.push("십신 관계가 경쟁 관계로 갈등이 있을 수 있습니다");
    }
  }

  // 주의점이 없으면 빈 배열 반환 (긍정적인 케이스)
  return challenges;
}

/**
 * 관계 개선 조언 생성
 * @param analyses - 모든 분석 결과
 * @param breakdown - 점수 breakdown
 * @returns 조언 목록
 */
export function generateAdvice(
  analyses: AllAnalyses,
  breakdown: ScoreBreakdown
): string[] {
  const advice: string[] = [];

  // 일간 관계 기반 조언
  if (analyses.ilgan.ohaengRelation.includes("상극")) {
    advice.push("서로 다른 성향을 존중하고 차이를 인정하세요");
  }

  if (analyses.ilgan.yinyangCombo === "yang-yang") {
    advice.push("둘 다 활발하므로 때로는 한 발 물러서는 여유가 필요합니다");
  } else if (analyses.ilgan.yinyangCombo === "yin-yin") {
    advice.push("둘 다 차분하므로 적극적인 의사소통이 도움이 됩니다");
  }

  // 지지 관계 기반 조언
  const hasChung = analyses.jiji.interactions.some((i) => i.type === "chung");
  if (hasChung) {
    advice.push("감정이 격해질 때는 시간을 갖고 차분히 대화하세요");
  }

  // 오행 균형 기반 조언
  if (breakdown.ohaeng < 15) {
    advice.push("서로의 부족한 면을 채워주려는 노력이 필요합니다");
  }

  // 천을귀인 기반 조언
  if (breakdown.guiin > 0) {
    advice.push("서로에게 귀인이 되는 만큼 감사하는 마음을 자주 표현하세요");
  }

  // 기본 조언 (항상 포함)
  if (advice.length < 3) {
    const defaultAdvice = [
      "정기적으로 대화 시간을 갖고 솔직하게 소통하세요",
      "상대방의 장점을 자주 칭찬하고 인정해주세요",
      "서로의 성장을 응원하고 지지해주세요",
    ];

    // 부족한 만큼 기본 조언 추가
    for (
      let i = 0;
      i < defaultAdvice.length && advice.length < 3;
      i++
    ) {
      if (!advice.includes(defaultAdvice[i])) {
        advice.push(defaultAdvice[i]);
      }
    }
  }

  // 최대 3개까지만 반환
  return advice.slice(0, 3);
}

/**
 * 종합 점수 계산 (메인 함수) - v2.2
 * @param analyses - 모든 분석 결과
 * @returns 종합 점수 정보
 */
export function calculateCompatibilityScore(
  analyses: AllAnalyses
): CompatibilityScore {
  // 점수 breakdown 계산
  const breakdown = calculateBreakdown(analyses);

  // 총점 계산 (v2.2: 일주 보너스 포함)
  const { baseScore, guiinBonus, personalIljuBonus, total } = calculateTotalScore(breakdown);

  // 등급 산출
  const grade = getGrade(total);

  // 장점 추출
  const strengths = extractStrengths(analyses, breakdown);

  // 주의점 추출
  const challenges = extractChallenges(analyses, breakdown);

  // 조언 생성
  const advice = generateAdvice(analyses, breakdown);

  return {
    baseScore,
    guiinBonus,
    personalIljuBonus,
    total,
    grade,
    breakdown,
    strengths,
    challenges,
    advice,
  };
}
