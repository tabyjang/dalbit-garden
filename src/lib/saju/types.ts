export type Gender = 'male' | 'female';
export type Daewoon = 'sunhaeng' | 'yeokhaeng';
export type Ohaeng = 'wood' | 'fire' | 'earth' | 'metal' | 'water';
export type YinYang = 'yang' | 'yin';

// Legacy type for form input before full calculation
export interface SajuData {
  gender: Gender;
  characters: string[];
  daewoon: Daewoon;
  daewoonNumber: number;
}

// --- New Rich Saju Info Types ---

export interface Sibsin {
  name: string;
  hanja: string;
}

export interface Unseong {
  name: string;
  hanja: string;
}

export interface Gan {
  char: string;
  ohaeng: Ohaeng;
  sibsin: Sibsin;
}

export interface Ji extends Gan {
  jijanggan: Gan[];
  unseong: Unseong;
}

export interface Pillar {
  cheonGan: Gan;
  jiJi: Ji;
  label: string;
  ganji: string;
}

export interface DaewoonPillar {
  age: number;
  ganji: string;
  cheonGan: Gan;
  jiJi: Ji;
}

export interface SewoonPillar {
  year: number;
  ganji: string;
  cheonGan: Gan;
  jiJi: Ji;
}

export interface WolwoonPillar {
  month: number; // 양력 월 (1-12)
  monthName: string; // 월 이름 (인월, 묘월, ...)
  ganji: string; // 간지 (庚寅, 辛卯, ...)
  cheonGan: Gan;
  jiJi: Ji;
}
export interface SajuInfo {
  name?: string; // 이름 (선택 필드)
  pillars: {
    year: Pillar;
    month: Pillar;
    day: Pillar;
    hour: Pillar;
  };
  gender: Gender;
  daewoon: Daewoon;
  daewoonNumber: number;
  daewoonPillars: DaewoonPillar[];
  birthRegion: string;
  birthDate: {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
  };
}

export interface SajuAnalysisResult {
  stage1: string;
  stage2: string;
  stage3: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

// ============================================
// 격국(格局) 관련 타입
// ============================================

/**
 * 격국 판단 결과
 */
export interface GeokgukResult {
  판단가능: boolean;
  격국?: {
    격명칭: string;
    격용신: string; // 격을 이루는 천간
    격분류: '내격' | '외격';
    월지: string;
    용신?: {
      천간: string;
      십성: string;
      설명: string;
    };
    성격상태: '성격' | '파격';
    강도: '강' | '중' | '약';
    신뢰도: number; // 0-100
    판단근거: {
      방법: string;
      투출천간?: string[];
      일간체크?: string;
      합국여부?: string | null;
    };
    해석: string;
  };
  메시지?: string;
  이유?: string[];
}

// ============================================
// 연예인 사주 관련 타입
// ============================================

/**
 * 연예인 직업 카테고리
 */
export type CelebrityCategory =
  | 'actor_male'      // 남자 배우
  | 'singer_male'     // 남자 가수/아이돌
  | 'athlete_male'    // 남자 운동선수
  | 'host_male'       // 남자 방송인
  | 'celebrity_male'  // 남자 유명인
  | 'actor_female'    // 여자 배우
  | 'singer_female'   // 여자 가수/아이돌
  | 'athlete_female'  // 여자 운동선수
  | 'host_female'     // 여자 방송인
  | 'celebrity_female'; // 여자 유명인

/**
 * 연예인 정보
 */
export interface Celebrity {
  id: string;
  name: string;
  name_en?: string;
  gender: Gender;
  category: CelebrityCategory;
  sub_category?: string;
  profile_image_url?: string;
  birth_year: number;
  birth_month: number;
  birth_day: number;
  birth_hour?: number | null;
  birth_minute?: number | null;
  birth_sijin?: string | null;
  note?: string | null;
  is_public: boolean;
  view_count: number;
  created_at: string;
  updated_at: string;
}

/**
 * 연예인 커스텀 분석 텍스트 (Supabase에서 관리)
 */
export interface CelebrityCustomAnalysis {
  yongsin_text?: string;        // 용신 분석 커스텀 텍스트
  custom_box_1?: string;        // 텍스트 박스 1 (용신 아래, 대운 위)
  daewoon_text?: string;        // 대운 분석 커스텀 텍스트
  custom_box_2?: string;        // 텍스트 박스 2 (대운 아래)
  sewoon_text?: string;         // 세운 분석 커스텀 텍스트
  custom_box_3?: string;        // 텍스트 박스 3 (세운 아래)
  general_comment?: string;     // 종합 코멘트
  updated_by?: string;          // 마지막 수정자
  updated_at?: string;          // 마지막 수정 시간
}

/**
 * 연예인 사주 캐시
 */
export interface CelebritySajuCache {
  celebrity_id: string;
  saju_data: SajuInfo;
  ilju: string;
  ilju_hanja: string;
  ohaeng_scores?: {
    wood: number;
    fire: number;
    earth: number;
    metal: number;
    water: number;
  };
  custom_analysis?: CelebrityCustomAnalysis;  // 커스텀 분석 텍스트
  updated_at: string;
}

/**
 * 카테고리 정보 (UI용)
 */
export interface CelebrityCategoryInfo {
  id: CelebrityCategory;
  label: string;
  icon: string;
  gradient: [string, string];
}
