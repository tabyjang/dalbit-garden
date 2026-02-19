/**
 * 실시간 운세 계산 헬퍼
 */

import {
  getDayGanjiByYMD,
  getMonthGanjiByDateKST,
  getSewoonPillars,
  getSibsinByIlganAndTarget,
  getUnseongByIlganAndJiji,
} from './saju/manse';

// 천간 배열
const heavenlyStems = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
// 지지 배열
const earthlyBranches = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

// 시진 이름
const siJinNames = ['자시', '축시', '인시', '묘시', '진시', '사시', '오시', '미시', '신시', '유시', '술시', '해시'];

// 오행 매핑
const ganOhaeng: Record<string, string> = {
  '甲': 'wood', '乙': 'wood',
  '丙': 'fire', '丁': 'fire',
  '戊': 'earth', '己': 'earth',
  '庚': 'metal', '辛': 'metal',
  '壬': 'water', '癸': 'water',
};

const jiOhaeng: Record<string, string> = {
  '子': 'water', '丑': 'earth', '寅': 'wood', '卯': 'wood',
  '辰': 'earth', '巳': 'fire', '午': 'fire', '未': 'earth',
  '申': 'metal', '酉': 'metal', '戌': 'earth', '亥': 'water',
};

// 충 관계 매핑
const chungMap: Record<string, string> = {
  '子': '午', '午': '子', '丑': '未', '未': '丑',
  '寅': '申', '申': '寅', '卯': '酉', '酉': '卯',
  '辰': '戌', '戌': '辰', '巳': '亥', '亥': '巳',
};

// 육합 관계 매핑
const yukhapMap: Record<string, string> = {
  '子': '丑', '丑': '子', '寅': '亥', '亥': '寅',
  '卯': '戌', '戌': '卯', '辰': '酉', '酉': '辰',
  '巳': '申', '申': '巳', '午': '未', '未': '午',
};

export interface FortuneElement {
  gan: string;
  ji: string;
  ganji: string;
  ganOhaeng: string;
  jiOhaeng: string;
  sibsin?: { name: string; hanja: string };
  unseong?: { name: string; hanja: string };
}

export interface SimpleInteraction {
  type: 'chung' | 'yukhap' | 'samhap' | 'banghap';
  label: string;
}

export interface RealtimeFortuneData {
  sewoon: FortuneElement;      // 세운 (년운)
  wolwoon: FortuneElement;     // 월운
  ilwoon: FortuneElement;      // 일운
  siwoon: FortuneElement;      // 시운
  currentTime: Date;
  nextSiChange: Date;          // 다음 시진 변경 시간
  interactions: {
    sewoon: SimpleInteraction[];
    wolwoon: SimpleInteraction[];
    ilwoon: SimpleInteraction[];
    siwoon: SimpleInteraction[];
  };
  energyScore: number;         // 0-100
  energyDescription: string;
}

/**
 * 시운 (시주) 계산
 */
export function getShiwoonPillar(hour: number, dayGan: string): FortuneElement {
  const siBranchIndex = hour === 23 ? 0 : Math.floor((hour + 1) / 2) % 12;
  const ji = earthlyBranches[siBranchIndex];

  const dayGanIndex = heavenlyStems.indexOf(dayGan);
  const hourStemStartMap: Record<number, number> = {
    0: 0, 5: 0, 1: 2, 6: 2, 2: 4, 7: 4, 3: 6, 8: 6, 4: 8, 9: 8,
  };

  const siStemStart = hourStemStartMap[dayGanIndex] ?? 0;
  const siGanIndex = (siStemStart + siBranchIndex) % 10;
  const gan = heavenlyStems[siGanIndex];

  return {
    gan,
    ji,
    ganji: gan + ji,
    ganOhaeng: ganOhaeng[gan],
    jiOhaeng: jiOhaeng[ji],
  };
}

/**
 * 간단한 지지 상호작용 분석
 */
function analyzeSimpleInteractions(userJiji: string[], targetJi: string): SimpleInteraction[] {
  const interactions: SimpleInteraction[] = [];

  for (const ji of userJiji) {
    // 충 체크
    if (chungMap[ji] === targetJi) {
      interactions.push({ type: 'chung', label: `${ji}·${targetJi} 충` });
    }
    // 육합 체크
    if (yukhapMap[ji] === targetJi) {
      interactions.push({ type: 'yukhap', label: `${ji}·${targetJi} 육합` });
    }
  }

  return interactions;
}

/**
 * 다음 시진 변경 시간 계산
 */
function getNextSiChangeTime(now: Date): Date {
  const hour = now.getHours();
  let nextHour: number;

  if (hour === 23) {
    nextHour = 1;
  } else if (hour % 2 === 1) {
    nextHour = hour + 2;
  } else {
    nextHour = hour + 1;
  }

  const next = new Date(now);
  if (nextHour < hour || (hour === 23 && nextHour === 1)) {
    next.setDate(next.getDate() + 1);
  }
  next.setHours(nextHour, 0, 0, 0);

  return next;
}

/**
 * 에너지 점수 계산
 */
function calculateEnergyScore(
  interactions: RealtimeFortuneData['interactions']
): { score: number; description: string } {
  let score = 50;
  const factors: string[] = [];

  const processInteractions = (ints: SimpleInteraction[], label: string) => {
    for (const int of ints) {
      if (int.type === 'chung') {
        score -= 10;
        factors.push(`${label} 충`);
      } else if (int.type === 'yukhap') {
        score += 12;
        factors.push(`${label} 육합`);
      } else if (int.type === 'samhap') {
        score += 15;
        factors.push(`${label} 삼합`);
      } else if (int.type === 'banghap') {
        score += 10;
        factors.push(`${label} 방합`);
      }
    }
  };

  processInteractions(interactions.sewoon, '세운');
  processInteractions(interactions.wolwoon, '월운');
  processInteractions(interactions.ilwoon, '일운');
  processInteractions(interactions.siwoon, '시운');

  score = Math.max(0, Math.min(100, score));

  let description: string;
  if (score >= 80) {
    description = '매우 좋은 기운이 흐르고 있습니다. 중요한 일을 추진하기 좋은 때입니다.';
  } else if (score >= 65) {
    description = '긍정적인 에너지가 느껴집니다. 적극적으로 활동해보세요.';
  } else if (score >= 50) {
    description = '평온한 기운입니다. 일상적인 활동에 집중하기 좋습니다.';
  } else if (score >= 35) {
    description = '다소 주의가 필요한 시기입니다. 신중하게 판단하세요.';
  } else {
    description = '기운의 충돌이 있습니다. 큰 결정은 미루고 휴식을 취하세요.';
  }

  if (factors.length > 0) {
    description += ` (${factors.slice(0, 3).join(', ')})`;
  }

  return { score, description };
}

/**
 * 실시간 운세 데이터 계산
 */
export function getRealtimeFortuneData(
  ilgan: string,
  userJiji: string[],
  now: Date = new Date()
): RealtimeFortuneData {
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const hour = now.getHours();

  // 1. 세운 (년운) - getSewoonPillars(startYear, count, ilGan)
  const sewoonData = getSewoonPillars(year, 1, ilgan)[0];
  const sewoon: FortuneElement = {
    gan: sewoonData.cheonGan.char,
    ji: sewoonData.jiJi.char,
    ganji: sewoonData.ganji,
    ganOhaeng: sewoonData.cheonGan.ohaeng,
    jiOhaeng: sewoonData.jiJi.ohaeng,
    sibsin: sewoonData.cheonGan.sibsin,
    unseong: sewoonData.jiJi.unseong,
  };

  // 2. 월운
  const monthData = getMonthGanjiByDateKST(now);
  const wolwoon: FortuneElement = {
    gan: monthData.monthGanji[0],
    ji: monthData.monthGanji[1],
    ganji: monthData.monthGanji,
    ganOhaeng: ganOhaeng[monthData.monthGanji[0]],
    jiOhaeng: jiOhaeng[monthData.monthGanji[1]],
    sibsin: getSibsinByIlganAndTarget(ilgan, monthData.monthGanji[0]),
    unseong: getUnseongByIlganAndJiji(ilgan, monthData.monthGanji[1]),
  };

  // 3. 일운
  const dayData = getDayGanjiByYMD(year, month, day);
  const ilwoon: FortuneElement = {
    gan: dayData.gan,
    ji: dayData.ji,
    ganji: dayData.ganji,
    ganOhaeng: ganOhaeng[dayData.gan],
    jiOhaeng: jiOhaeng[dayData.ji],
    sibsin: getSibsinByIlganAndTarget(ilgan, dayData.gan),
    unseong: getUnseongByIlganAndJiji(ilgan, dayData.ji),
  };

  // 4. 시운
  const siwoon = getShiwoonPillar(hour, dayData.gan);
  siwoon.sibsin = getSibsinByIlganAndTarget(ilgan, siwoon.gan);
  siwoon.unseong = getUnseongByIlganAndJiji(ilgan, siwoon.ji);

  // 5. 상호작용 분석
  const interactions = {
    sewoon: analyzeSimpleInteractions(userJiji, sewoon.ji),
    wolwoon: analyzeSimpleInteractions(userJiji, wolwoon.ji),
    ilwoon: analyzeSimpleInteractions(userJiji, ilwoon.ji),
    siwoon: analyzeSimpleInteractions(userJiji, siwoon.ji),
  };

  // 6. 에너지 점수
  const { score: energyScore, description: energyDescription } = calculateEnergyScore(interactions);

  return {
    sewoon,
    wolwoon,
    ilwoon,
    siwoon,
    currentTime: now,
    nextSiChange: getNextSiChangeTime(now),
    interactions,
    energyScore,
    energyDescription,
  };
}

/**
 * 시진 이름 반환
 */
export function getSiJinName(hour: number): string {
  const index = hour === 23 ? 0 : Math.floor((hour + 1) / 2) % 12;
  return siJinNames[index];
}

/**
 * 시간 범위 문자열 반환
 */
export function getSiJinTimeRange(hour: number): string {
  const index = hour === 23 ? 0 : Math.floor((hour + 1) / 2) % 12;
  const ranges = [
    '23:00~01:00', '01:00~03:00', '03:00~05:00', '05:00~07:00',
    '07:00~09:00', '09:00~11:00', '11:00~13:00', '13:00~15:00',
    '15:00~17:00', '17:00~19:00', '19:00~21:00', '21:00~23:00',
  ];
  return ranges[index];
}
