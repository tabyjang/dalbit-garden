// 궁합 시스템 타입 정의
// PRD v2.0 기준

import type { SajuInfo } from "../types";

// ============================================================================
// 입력 타입
// ============================================================================

/**
 * 궁합 분석 입력 데이터
 */
export interface CompatibilityInput {
  personA: SajuInfo;
  personB: SajuInfo;
  relationType: "romantic"; // Phase 1은 연인 궁합만
}

// ============================================================================
// 점수 관련 타입
// ============================================================================

/**
 * 궁합 점수 breakdown (v2.2)
 */
export interface ScoreBreakdown {
  ilgan: number; // 일간 관계 (30점 만점)
  jiji: number; // 지지 합충 (30점 만점)
  ohaeng: number; // 오행 균형 (25점 만점)
  sibsin: number; // 십신 관계 (15점 만점)
  guiin: number; // 천을귀인 보너스 (0~30점) - v2.2 일방향
  personalIlju: number; // 일주 천을귀인 보너스 (0~20점) - v2.2 신규
}

/**
 * 종합 궁합 점수 (v2.2)
 */
export interface CompatibilityScore {
  baseScore: number; // 기본 100점 (일간+지지+오행+십신)
  guiinBonus: number; // 천을귀인 보너스 (0~30점) - v2.2 일방향
  personalIljuBonus: number; // 일주 천을귀인 보너스 (0~20점) - v2.2 신규
  total: number; // 기본 + 보너스 (최대 150점)
  grade: "S+" | "S" | "A" | "B" | "C" | "D"; // 등급
  breakdown: ScoreBreakdown;
  strengths: string[]; // 장점
  challenges: string[]; // 주의점
  advice: string[]; // 조언
}

// ============================================================================
// 일간(日干) 분석 타입
// ============================================================================

/**
 * 일간 관계 분석 결과
 */
export interface IlganAnalysis {
  ohaengRelation: string; // 오행 관계 (상생/상극/비화)
  yinyangCombo: string; // 음양 조합 (양양/음음/양음/음양)
  baseScore: number; // 기본 점수 (0~100)
  yinyangBonus: number; // 음양 보정 점수
  totalScore: number; // 총점 (최대 30점)
  description: string; // 간단 설명
  detailedExplanation: string; // 상세 설명 (v2.3 신규)
  scoreBreakdown: string; // 점수 계산 과정 (v2.3 신규)
}

// ============================================================================
// 지지(地支) 분석 타입
// ============================================================================

/**
 * 지지 상호작용 타입
 */
export type JijiInteractionType =
  | "yukhab" // 육합
  | "samhab" // 삼합
  | "banhab" // 반합
  | "banghab" // 방합
  | "chung" // 충
  | "hyeong" // 형
  | "hae" // 해
  | "pa"; // 파

/**
 * 사주 위치
 */
export type PillarPosition = "year" | "month" | "day" | "hour";

/**
 * 지지 상호작용 정보
 */
export interface JijiInteraction {
  type: JijiInteractionType;
  positionA: PillarPosition; // A의 위치
  positionB: PillarPosition; // B의 위치
  jiziA: string; // A의 지지
  jiziB: string; // B의 지지
  score: number; // 가중치 적용 후 점수
  weight: number; // 위치별 가중치
}

/**
 * 지지 분석 결과
 */
export interface JijiAnalysisResult {
  interactions: JijiInteraction[]; // 발견된 상호작용들
  totalScore: number; // 총점 (최대 30점)
  summary: string; // 요약 설명
  detailedExplanation: string; // 상세 설명 (v2.3 신규)
  scoreBreakdown: string; // 점수 계산 과정 (v2.3 신규)
}

// ============================================================================
// 오행(五行) 분석 타입
// ============================================================================

/**
 * 오행 분포 (기존 재활용)
 */
export interface OhaengDistribution {
  wood: number; // 목 (%)
  fire: number; // 화 (%)
  earth: number; // 토 (%)
  metal: number; // 금 (%)
  water: number; // 수 (%)
}

/**
 * 오행 균형 분석 결과
 */
export interface OhaengBalance {
  personA: OhaengDistribution;
  personB: OhaengDistribution;
  complementScore: number; // 보완 점수 (최대 40점)
  analysis: string; // 분석 설명
  detailedExplanation: string; // 상세 설명 (v2.3 신규)
  scoreBreakdown: string; // 점수 계산 과정 (v2.3 신규)
}

// ============================================================================
// 십신(十神) 분석 타입
// ============================================================================

/**
 * 십신 관계 분석 결과
 */
export interface SibsinAnalysis {
  aToB: string; // A 기준 B의 십신
  bToA: string; // B 기준 A의 십신
  aToBScore: number; // A→B 점수
  bToAScore: number; // B→A 점수
  totalScore: number; // 총점 (최대 15점)
  interpretation: string; // 해석
  detailedExplanation: string; // 상세 설명 (v2.3 신규)
  scoreBreakdown: string; // 점수 계산 과정 (v2.3 신규)
}

// ============================================================================
// 천을귀인(天乙貴人) 분석 타입 (v2.2 일방향 계산)
// ============================================================================

/**
 * v2.2 천을귀인 분석 결과 (일방향 - 나 기준)
 * 상대가 나의 천을귀인인지만 체크
 */
export interface GuiinAnalysisV2 {
  // 상대 일지가 내 천을귀인인가? (+20점)
  opponentDayIsMyGuiin: boolean;
  // 상대 월지가 내 천을귀인인가? (+10점)
  opponentMonthIsMyGuiin: boolean;
  // 전체 보너스 점수 (최대 30점)
  totalBonus: number;
  // 해석 설명
  description: string;
  // 특별 케이스: 양쪽 일지에 모두 천을귀인
  isExceptionalMatch: boolean;
  // 상세 설명 (v2.3 신규)
  detailedExplanation: string;
  // 점수 계산 과정 (v2.3 신규)
  scoreBreakdown: string;
}

// 레거시 호환 (기존 코드 지원)
export type GuiinAnalysis = GuiinAnalysisV2;

// ============================================================================
// 일주 천을귀인 (v2.2)
// ============================================================================

/**
 * 일주 천을귀인 분석 결과
 * 정유(丁酉), 계사(癸巳), 정해(丁亥), 계묘(癸卯)
 */
export interface PersonalIljuQuality {
  // 내가 천을귀인 일주인가?
  myIljuIsCheonEulGuiin: boolean;
  // 상대가 천을귀인 일주인가?
  opponentIljuIsCheonEulGuiin: boolean;
  // 내 일주 정보
  myIlju: string;
  myIljuHanja: string;
  // 상대 일주 정보
  opponentIlju: string;
  opponentIljuHanja: string;
  // 보너스 점수 (각 10점, 최대 20점)
  myBonus: number;
  opponentBonus: number;
  totalBonus: number;
  // 설명
  description: string;
}

// ============================================================================
// 종합 분석 타입
// ============================================================================

/**
 * 모든 세부 분석 결과 (v2.2)
 */
export interface AllAnalyses {
  ilgan: IlganAnalysis;
  jiji: JijiAnalysisResult;
  ohaeng: OhaengBalance;
  sibsin: SibsinAnalysis;
  guiin: GuiinAnalysisV2;
  personalIlju: PersonalIljuQuality; // v2.2 신규
}

/**
 * 최종 궁합 분석 결과
 */
export interface CompatibilityResult {
  personA: SajuInfo;
  personB: SajuInfo;
  relationType: "romantic";
  score: CompatibilityScore;
  analyses: AllAnalyses;
  aiAnalysis?: string; // AI 심층 분석 (프리미엄)
  analyzedAt: string; // 분석 시각
}
