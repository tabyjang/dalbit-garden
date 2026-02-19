// 궁합 분석 메인 모듈
// v2.5 기준 - 150점 만점 (기본100 + 천을귀인30 + 일주보너스20)
// v2.5 변경사항: 일간 20점 (천간합 추가), 지지 30점, 오행 40점, 십신 10점

import type { SajuInfo } from "../types";
import type { CompatibilityResult } from "./types";

// 개별 분석 함수 export
export { analyzeIlganCompatibility } from "./ilganAnalysis";
export { analyzeJijiCompatibility } from "./jijiAnalysis";
export { analyzeOhaengCompatibility } from "./ohaengAnalysis";
export { analyzeSibsinRelation } from "./sibsinAnalysis";
export { analyzeGuiinCompatibilityV2, analyzeGuiinCompatibility } from "./guiinAnalysis";
export { analyzePersonalIlju } from "./personalIljuAnalysis";

// 점수 계산 함수 export
export {
  normalizeScore,
  calculateBreakdown,
  calculateTotalScore,
  getGrade,
  generateGradeMessage,
  extractStrengths,
  extractChallenges,
  generateAdvice,
  calculateCompatibilityScore,
} from "./scoreCalculator";

// 타입 re-export
export type {
  CompatibilityInput,
  CompatibilityScore,
  ScoreBreakdown,
  IlganAnalysis,
  JijiInteraction,
  JijiAnalysisResult,
  OhaengDistribution,
  OhaengBalance,
  SibsinAnalysis,
  GuiinAnalysis,
  GuiinAnalysisV2,
  PersonalIljuQuality,
  AllAnalyses,
  CompatibilityResult,
  PillarPosition,
  JijiInteractionType,
} from "./types";

// 상수 re-export
export {
  ilganRelationScores,
  yinyangBonus,
  jijiScores,
  positionWeight,
  romanticSibsinScores,
  yukhabPairs,
  samhabGroups,
  banghabGroups,
  chungPairs,
  hyeongRelations,
  haePairs,
  paPairs,
  cheonEulGuiinMap,
  guiinScoreSystem,
  gradeThresholds,
  iljuCheonEulGuiin,
  personalIljuBonus,
  maxTotalScore,
} from "./constants";

// import 추가
import { analyzeIlganCompatibility } from "./ilganAnalysis";
import { analyzeJijiCompatibility } from "./jijiAnalysis";
import { analyzeOhaengCompatibility } from "./ohaengAnalysis";
import { analyzeSibsinRelation } from "./sibsinAnalysis";
import { analyzeGuiinCompatibilityV2 } from "./guiinAnalysis";
import { analyzePersonalIlju } from "./personalIljuAnalysis";
import { calculateCompatibilityScore } from "./scoreCalculator";

/**
 * 궁합 분석 통합 함수 (v2.5)
 * 모든 분석을 순차적으로 수행하고 종합 점수를 계산합니다.
 * 최대 150점 (기본100 + 천을귀인30 + 일주보너스20)
 * v2.5 변경: 일간 20점 (천간합 추가), 지지 30점, 오행 40점, 십신 10점
 *
 * @param personA - 첫 번째 사람의 사주 정보 (나)
 * @param personB - 두 번째 사람의 사주 정보 (상대)
 * @param relationType - 관계 유형 (Phase 1: 'romantic'만 지원)
 * @returns 궁합 분석 결과
 *
 * @example
 * ```typescript
 * const result = analyzeCompatibility(sajuA, sajuB, 'romantic');
 * console.log(result.score.total); // 총점 (최대 150점)
 * console.log(result.score.grade); // 등급 (S+/S/A/B/C/D)
 * console.log(result.score.strengths); // 장점 목록
 * ```
 */
export function analyzeCompatibility(
  personA: SajuInfo,
  personB: SajuInfo,
  relationType: "romantic" = "romantic"
): CompatibilityResult {
  // 현재 시각
  const analyzedAt = new Date().toISOString();

  // 1. 일간 관계 분석 (v2.5: 20점, 천간합 추가)
  const ilganAnalysis = analyzeIlganCompatibility(personA, personB);

  // 2. 지지 합충 분석 (v2.5: 30점, 40점에서 조정)
  const jijiAnalysis = analyzeJijiCompatibility(personA, personB);

  // 3. 오행 균형 분석 (v2.5: 40점)
  const ohaengAnalysis = analyzeOhaengCompatibility(personA, personB);

  // 4. 십신 관계 분석 (v2.5: 10점, 15점에서 조정)
  const sibsinAnalysis = analyzeSibsinRelation(personA, personB, relationType);

  // 5. 천을귀인 분석 (v2.2: 일방향, 최대 30점)
  const guiinAnalysis = analyzeGuiinCompatibilityV2(personA, personB);

  // 6. 일주 천을귀인 분석 (v2.2: 최대 20점)
  const personalIljuAnalysis = analyzePersonalIlju(personA, personB);

  // 모든 분석 결과 통합
  const analyses = {
    ilgan: ilganAnalysis,
    jiji: jijiAnalysis,
    ohaeng: ohaengAnalysis,
    sibsin: sibsinAnalysis,
    guiin: guiinAnalysis,
    personalIlju: personalIljuAnalysis,
  };

  // 종합 점수 계산
  const score = calculateCompatibilityScore(analyses);

  // 최종 결과 반환
  return {
    personA,
    personB,
    relationType,
    score,
    analyses,
    analyzedAt,
  };
}

// 기본 export
export default analyzeCompatibility;
