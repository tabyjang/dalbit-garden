// 사주 입력 타입
export interface SajuInput {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  gender: 'male' | 'female';
  isLunar: boolean;
  birthRegion: string;
  isYajasi: boolean;
  isHourUnknown: boolean;
  name?: string;
}

// API 응답 타입
export interface SajuResponse {
  success: boolean;
  data?: {
    pillars: {
      year: PillarData;
      month: PillarData;
      day: PillarData;
      hour: PillarData;
    };
    daewoon: DaewoonData[];
    gender: 'male' | 'female';
    daewoonDirection: 'sunhaeng' | 'yeokhaeng';
    daewoonNumber: number;
    birthInfo: {
      year: number;
      month: number;
      day: number;
      hour: number;
      minute: number;
    };
    name?: string;
  };
  error?: string;
}

export interface PillarData {
  label: string;
  ganji: string;
  cheonGan: {
    char: string;
    ohaeng: string;
    sibsin: { name: string; hanja: string };
  };
  jiJi: {
    char: string;
    ohaeng: string;
    sibsin: { name: string; hanja: string };
    jijanggan: Array<{
      char: string;
      ohaeng: string;
      sibsin: { name: string; hanja: string };
    }>;
    unseong: { name: string; hanja: string };
  };
}

export interface DaewoonData {
  age: number;
  ganji: string;
  cheonGan: {
    char: string;
    ohaeng: string;
    sibsin: { name: string; hanja: string };
  };
  jiJi: {
    char: string;
    ohaeng: string;
    sibsin: { name: string; hanja: string };
    jijanggan: Array<{
      char: string;
      ohaeng: string;
      sibsin: { name: string; hanja: string };
    }>;
    unseong: { name: string; hanja: string };
  };
}

// 오행 색상 매핑
export const OHAENG_COLORS: Record<string, string> = {
  wood: '#4A7C59',   // 목 - 숲 녹색
  fire: '#C75146',   // 화 - 따뜻한 적색
  earth: '#D4A574',  // 토 - 황토색
  metal: '#E8E4E0',  // 금 - 백금색
  water: '#4A6FA5',  // 수 - 깊은 남색
};

// 오행 한글 매핑
export const OHAENG_KOREAN: Record<string, string> = {
  wood: '목',
  fire: '화',
  earth: '토',
  metal: '금',
  water: '수',
};
