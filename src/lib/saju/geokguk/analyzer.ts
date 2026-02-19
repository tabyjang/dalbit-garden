/**
 * 격국(格局) 판단 엔진
 *
 * 격국은 월지의 지장간과 일간의 관계를 기반으로 판단합니다.
 *
 * 판단 순서:
 * 1. 월지의 지장간(여기, 중기, 정기) 확인
 * 2. 천간에 투간된 지장간 확인 (정기 > 중기 > 여기 순)
 * 3. 투간된 지장간과 일간의 십신 관계로 격국 결정
 * 4. 투간이 없으면 정기의 십신으로 격국 결정
 * 5. 비겁이 격국이 되면 건록격/양인격/월겁격으로 분류
 */

import type { PillarData } from '@/types/saju';

// 격국 판단 결과 타입
export interface GeokgukResult {
  /** 격국 이름 (키값) */
  geokguk: string;
  /** 격국 표시 이름 */
  displayName: string;
  /** 격국 유형 (내격/외격) */
  type: 'naegyeok' | 'oegyeok';
  /** 격국 판단 근거 */
  basis: string;
  /** 격국 강도 (강/중/약) */
  strength: 'strong' | 'medium' | 'weak';
  /** 성격/파격 여부 */
  isPagyeok: boolean;
  /** 파격 사유 (있을 경우) */
  pagyeokReason?: string;
  /** 용신 (사용신) */
  yongsin?: string;
  /** 희신 */
  huisin?: string;
  /** 기신 */
  gisin?: string;
}

// 지장간 데이터 (여기, 중기, 정기 순서)
const jijangganData: Record<string, string[]> = {
  子: ['壬', '癸'],       // 여기, 정기 (2개)
  丑: ['癸', '辛', '己'], // 여기, 중기, 정기
  寅: ['戊', '丙', '甲'], // 여기, 중기, 정기
  卯: ['甲', '乙'],       // 여기, 정기 (2개)
  辰: ['乙', '癸', '戊'], // 여기, 중기, 정기
  巳: ['戊', '庚', '丙'], // 여기, 중기, 정기
  午: ['丙', '己', '丁'], // 여기, 중기, 정기
  未: ['丁', '乙', '己'], // 여기, 중기, 정기
  申: ['戊', '壬', '庚'], // 여기, 중기, 정기
  酉: ['庚', '辛'],       // 여기, 정기 (2개)
  戌: ['辛', '丁', '戊'], // 여기, 중기, 정기
  亥: ['戊', '甲', '壬'], // 여기, 중기, 정기
};

// 천간 오행 정보
const ganOhaeng: Record<string, string> = {
  甲: 'wood', 乙: 'wood',
  丙: 'fire', 丁: 'fire',
  戊: 'earth', 己: 'earth',
  庚: 'metal', 辛: 'metal',
  壬: 'water', 癸: 'water',
};

// 천간 음양 정보
const ganYinYang: Record<string, 'yang' | 'yin'> = {
  甲: 'yang', 乙: 'yin',
  丙: 'yang', 丁: 'yin',
  戊: 'yang', 己: 'yin',
  庚: 'yang', 辛: 'yin',
  壬: 'yang', 癸: 'yin',
};

// 오행 관계 (일간 기준으로 타간의 십신 계산)
const ohaengRelation: Record<string, Record<string, number>> = {
  wood: { wood: 0, fire: 2, earth: 4, metal: 6, water: 8 },
  fire: { fire: 0, earth: 2, metal: 4, water: 6, wood: 8 },
  earth: { earth: 0, metal: 2, water: 4, wood: 6, fire: 8 },
  metal: { metal: 0, water: 2, wood: 4, fire: 6, earth: 8 },
  water: { water: 0, wood: 2, fire: 4, earth: 6, metal: 8 },
};

// 십신 이름 (비견~정인)
const sibsinNames = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];

// 십신을 격국 이름으로 변환
const sibsinToGeokguk: Record<string, string> = {
  정관: '정관격',
  편관: '편관격',
  정재: '정재격',
  편재: '편재격',
  식신: '식신격',
  상관: '상관격',
  정인: '정인격',
  편인: '편인격',
};

// 건록 지지 (일간이 건록인 지지)
const geonrokJiji: Record<string, string> = {
  甲: '寅', 乙: '卯', 丙: '巳', 丁: '午',
  戊: '巳', 己: '午', 庚: '申', 辛: '酉',
  壬: '亥', 癸: '子',
};

// 양인 지지 (일간이 양인인 지지)
const yanginJiji: Record<string, string> = {
  甲: '卯', 乙: '寅', 丙: '午', 丁: '巳',
  戊: '午', 己: '巳', 庚: '酉', 辛: '申',
  壬: '子', 癸: '亥',
};

/**
 * 두 천간 사이의 십신 관계 계산
 */
function getSibsinName(ilgan: string, targetGan: string): string {
  const ilganOhaeng = ganOhaeng[ilgan];
  const targetOhaeng = ganOhaeng[targetGan];

  if (!ilganOhaeng || !targetOhaeng) return '';

  const relationIndex = ohaengRelation[ilganOhaeng][targetOhaeng];
  const yinYangIndex = ganYinYang[ilgan] === ganYinYang[targetGan] ? 0 : 1;

  return sibsinNames[relationIndex + yinYangIndex];
}

/**
 * 격국 강도 판단
 * - strong: 지장간이 천간에 투간되고, 왕성한 계절
 * - medium: 지장간이 천간에 투간됨
 * - weak: 투간되지 않음 (정기로 판단)
 */
function getGeokgukStrength(
  isTougan: boolean,
  monthJiji: string,
  geokgukOhaeng: string
): 'strong' | 'medium' | 'weak' {
  // 월지 계절과 격국 오행의 왕성함 확인
  const seasonOhaeng: Record<string, string> = {
    寅: 'wood', 卯: 'wood', 辰: 'earth',
    巳: 'fire', 午: 'fire', 未: 'earth',
    申: 'metal', 酉: 'metal', 戌: 'earth',
    亥: 'water', 子: 'water', 丑: 'earth',
  };

  const isWangSeason = seasonOhaeng[monthJiji] === geokgukOhaeng;

  if (isTougan && isWangSeason) return 'strong';
  if (isTougan) return 'medium';
  return 'weak';
}

/**
 * 파격 여부 판단 (간단 버전)
 * 실제로는 더 복잡한 조건이 필요하지만, 기본적인 파격 조건만 체크
 */
function checkPagyeok(
  geokguk: string,
  pillars: { year: PillarData; month: PillarData; day: PillarData; hour: PillarData }
): { isPagyeok: boolean; reason?: string } {
  // 모든 천간 수집
  const allGans = [
    pillars.year.cheonGan.char,
    pillars.month.cheonGan.char,
    pillars.day.cheonGan.char,
    pillars.hour.cheonGan.char,
  ];

  const ilgan = pillars.day.cheonGan.char;

  // 관성격이 상관을 만나면 파격 가능성
  if (geokguk === '정관격') {
    for (const gan of allGans) {
      if (getSibsinName(ilgan, gan) === '상관') {
        return { isPagyeok: true, reason: '정관이 상관을 만나 파격' };
      }
    }
  }

  // 재성격이 겁재를 만나면 파격 가능성
  if (geokguk === '정재격' || geokguk === '편재격') {
    let geobJaeCount = 0;
    for (const gan of allGans) {
      if (getSibsinName(ilgan, gan) === '겁재') {
        geobJaeCount++;
      }
    }
    if (geobJaeCount >= 2) {
      return { isPagyeok: true, reason: '재성이 겁재를 많이 만나 파격' };
    }
  }

  return { isPagyeok: false };
}

/**
 * 메인 격국 판단 함수
 */
export function analyzeGeokguk(
  pillars: { year: PillarData; month: PillarData; day: PillarData; hour: PillarData }
): GeokgukResult {
  const ilgan = pillars.day.cheonGan.char;
  const monthJiji = pillars.month.jiJi.char;

  // 모든 천간 수집 (투간 확인용)
  const allGans = [
    pillars.year.cheonGan.char,
    pillars.month.cheonGan.char,
    pillars.hour.cheonGan.char,
  ];

  // 1. 먼저 비겁격(건록격/양인격) 확인
  if (monthJiji === geonrokJiji[ilgan]) {
    return {
      geokguk: '건록격',
      displayName: '건록격 (建祿格)',
      type: 'naegyeok',
      basis: `월지 ${monthJiji}이(가) 일간 ${ilgan}의 건록`,
      strength: 'strong',
      isPagyeok: false,
    };
  }

  if (monthJiji === yanginJiji[ilgan]) {
    return {
      geokguk: '양인격',
      displayName: '양인격 (羊刃格)',
      type: 'naegyeok',
      basis: `월지 ${monthJiji}이(가) 일간 ${ilgan}의 양인`,
      strength: 'strong',
      isPagyeok: false,
    };
  }

  // 2. 월지의 지장간 가져오기
  const jijangganList = jijangganData[monthJiji];
  if (!jijangganList) {
    return {
      geokguk: '무격',
      displayName: '무격 (無格)',
      type: 'naegyeok',
      basis: '격국을 판단할 수 없음',
      strength: 'weak',
      isPagyeok: false,
    };
  }

  // 정기가 마지막, 여기가 첫번째
  const jeongGi = jijangganList[jijangganList.length - 1];
  const jungGi = jijangganList.length === 3 ? jijangganList[1] : null;
  const yeoGi = jijangganList[0];

  // 3. 투간 확인 (정기 > 중기 > 여기 순서로 우선순위)
  let geokgukGan: string | null = null;
  let geokgukBasis = '';
  let isTougan = false;

  // 정기 투간 확인
  if (allGans.includes(jeongGi)) {
    geokgukGan = jeongGi;
    geokgukBasis = `월지 ${monthJiji}의 정기 ${jeongGi}이(가) 천간에 투간`;
    isTougan = true;
  }
  // 중기 투간 확인
  else if (jungGi && allGans.includes(jungGi)) {
    geokgukGan = jungGi;
    geokgukBasis = `월지 ${monthJiji}의 중기 ${jungGi}이(가) 천간에 투간`;
    isTougan = true;
  }
  // 여기 투간 확인
  else if (allGans.includes(yeoGi)) {
    geokgukGan = yeoGi;
    geokgukBasis = `월지 ${monthJiji}의 여기 ${yeoGi}이(가) 천간에 투간`;
    isTougan = true;
  }
  // 투간 없으면 정기로 판단
  else {
    geokgukGan = jeongGi;
    geokgukBasis = `월지 ${monthJiji}의 정기 ${jeongGi} 기준 (투간 없음)`;
    isTougan = false;
  }

  // 4. 십신 계산 및 격국 결정
  const sibsin = getSibsinName(ilgan, geokgukGan);

  // 비겁이면 월겁격
  if (sibsin === '비견' || sibsin === '겁재') {
    return {
      geokguk: '월겁격',
      displayName: '월겁격 (月劫格)',
      type: 'naegyeok',
      basis: geokgukBasis,
      strength: 'medium',
      isPagyeok: false,
    };
  }

  // 일반 격국
  const geokgukName = sibsinToGeokguk[sibsin];
  if (!geokgukName) {
    return {
      geokguk: '무격',
      displayName: '무격 (無格)',
      type: 'naegyeok',
      basis: '격국을 판단할 수 없음',
      strength: 'weak',
      isPagyeok: false,
    };
  }

  // 5. 격국 강도 판단
  const geokgukOhaeng = ganOhaeng[geokgukGan];
  const strength = getGeokgukStrength(isTougan, monthJiji, geokgukOhaeng);

  // 6. 파격 여부 확인
  const pagyeokResult = checkPagyeok(geokgukName, pillars);

  // 격국 표시 이름
  const displayNames: Record<string, string> = {
    정관격: '정관격 (正官格)',
    편관격: '편관격 (偏官格)',
    정재격: '정재격 (正財格)',
    편재격: '편재격 (偏財格)',
    식신격: '식신격 (食神格)',
    상관격: '상관격 (傷官格)',
    정인격: '정인격 (正印格)',
    편인격: '편인격 (偏印格)',
  };

  return {
    geokguk: geokgukName,
    displayName: displayNames[geokgukName] || geokgukName,
    type: 'naegyeok',
    basis: geokgukBasis,
    strength,
    isPagyeok: pagyeokResult.isPagyeok,
    pagyeokReason: pagyeokResult.reason,
  };
}

/**
 * 격국 강도를 한글로 변환
 */
export function getStrengthLabel(strength: 'strong' | 'medium' | 'weak'): string {
  const labels = {
    strong: '강',
    medium: '중',
    weak: '약',
  };
  return labels[strength];
}
