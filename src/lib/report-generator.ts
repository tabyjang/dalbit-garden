/**
 * 웹툰 리포트 콘텐츠 생성기
 */

import { ilganDescriptions, type IlganDescription } from './saju/ilganDescriptions';
import type { PillarData, DaewoonData } from '@/types/saju';

// 오행 한글
const OHAENG_KOREAN: Record<string, string> = {
  wood: '목(木)', fire: '화(火)', earth: '토(土)', metal: '금(金)', water: '수(水)',
};

// 십신 해석
const SIBSIN_MEANINGS: Record<string, string> = {
  '비견': '나와 동등한 경쟁자이자 동료의 에너지입니다. 독립심과 자존심이 강해집니다.',
  '겁재': '강한 추진력과 승부욕의 에너지입니다. 때로는 손재수를 조심해야 합니다.',
  '식신': '재능과 창의력의 에너지입니다. 먹는 복과 표현력이 좋아집니다.',
  '상관': '표현과 반항의 에너지입니다. 기존 틀을 깨고 새로운 것을 창조합니다.',
  '편재': '유동적인 재물과 사업의 에너지입니다. 투자와 사업 기회가 찾아옵니다.',
  '정재': '안정적인 재물과 근로의 에너지입니다. 꾸준한 수입이 기대됩니다.',
  '편관': '권위와 도전의 에너지입니다. 직장에서의 변화나 승진 기회입니다.',
  '정관': '명예와 책임의 에너지입니다. 사회적 인정과 안정이 찾아옵니다.',
  '편인': '비전통적 학문과 영감의 에너지입니다. 새로운 배움의 기회입니다.',
  '정인': '전통적 학문과 보살핌의 에너지입니다. 어머니와 같은 도움이 옵니다.',
};

// 12운성 해석
const UNSEONG_MEANINGS: Record<string, string> = {
  '장생': '새로운 시작과 희망의 시기입니다. 무언가를 시작하기 좋습니다.',
  '목욕': '변화와 정화의 시기입니다. 과거를 씻어내고 새롭게 태어납니다.',
  '관대': '성장과 준비의 시기입니다. 실력을 쌓고 인정받기 시작합니다.',
  '건록': '전성기이자 안정의 시기입니다. 능력을 마음껏 발휘할 때입니다.',
  '제왕': '정점에 오른 시기입니다. 최고의 성과를 거둘 수 있습니다.',
  '쇠': '서서히 내려오는 시기입니다. 내실을 다지고 겸손해야 합니다.',
  '병': '휴식과 재충전의 시기입니다. 무리하지 말고 건강을 챙기세요.',
  '사': '마무리와 정리의 시기입니다. 새로운 준비를 해야 합니다.',
  '묘': '잠복과 대기의 시기입니다. 때를 기다리며 내공을 쌓으세요.',
  '절': '끝과 새로운 시작의 경계입니다. 큰 전환점이 될 수 있습니다.',
  '태': '잉태와 가능성의 시기입니다. 새로운 씨앗이 뿌려집니다.',
  '양': '성장 에너지가 축적되는 시기입니다. 곧 빛을 보게 됩니다.',
};

export interface ReportChapter {
  id: number;
  title: string;
  subtitle: string;
  content: string[];
  highlight?: string;
  advice?: string;
}

export interface ReportData {
  name?: string;
  birthInfo: string;
  chapters: ReportChapter[];
  generatedAt: Date;
}

/**
 * Chapter 1: 타고난 기질 (일간 분석)
 */
function generateChapter1(ilgan: string, name?: string): ReportChapter {
  const desc = ilganDescriptions[ilgan];
  if (!desc) {
    return {
      id: 1,
      title: '당신의 타고난 기질',
      subtitle: '일간으로 보는 본연의 나',
      content: ['일간 정보를 찾을 수 없습니다.'],
    };
  }

  const greeting = name ? `${name}님은` : '당신은';

  return {
    id: 1,
    title: '당신의 타고난 기질',
    subtitle: `${desc.name} - ${desc.title}`,
    content: [
      `${greeting} ${desc.nature}의 에너지를 타고났습니다.`,
      '',
      desc.description,
      '',
      '【 강점 】',
      ...desc.pros.map(p => `• ${p}`),
      '',
      '【 주의할 점 】',
      ...desc.cons.map(c => `• ${c}`),
    ],
    highlight: desc.keywords.join(' · '),
    advice: desc.advice,
  };
}

/**
 * Chapter 2: 인생의 큰 흐름 (대운 분석)
 */
function generateChapter2(
  daewoon: DaewoonData[],
  currentAge: number,
  daewoonDirection: string
): ReportChapter {
  // 현재 대운 찾기
  const currentDaewoonIndex = daewoon.findIndex((dw, i) => {
    const nextAge = daewoon[i + 1]?.age || 999;
    return currentAge >= dw.age && currentAge < nextAge;
  });

  const currentDW = daewoon[currentDaewoonIndex];
  const prevDW = daewoon[currentDaewoonIndex - 1];
  const nextDW = daewoon[currentDaewoonIndex + 1];

  const direction = daewoonDirection === 'sunhaeng' ? '순행' : '역행';

  const content: string[] = [
    `당신의 대운은 ${direction}으로 흐르고 있습니다.`,
    '',
  ];

  if (currentDW) {
    const sibsin = currentDW.cheonGan.sibsin.name;
    const unseong = currentDW.jiJi.unseong.name;

    content.push(
      `【 현재 대운: ${currentDW.ganji} (${currentDW.age}세~${currentDW.age + 9}세) 】`,
      '',
      `지금은 ${sibsin}(${currentDW.cheonGan.sibsin.hanja})의 에너지가 흐르는 시기입니다.`,
      SIBSIN_MEANINGS[sibsin] || '',
      '',
      `12운성으로는 ${unseong}(${currentDW.jiJi.unseong.hanja})의 시기입니다.`,
      UNSEONG_MEANINGS[unseong] || '',
    );
  }

  if (prevDW) {
    content.push(
      '',
      `【 지나온 대운: ${prevDW.ganji} 】`,
      `${prevDW.age}세부터 ${prevDW.age + 9}세까지는 ${prevDW.cheonGan.sibsin.name}의 시기였습니다.`,
    );
  }

  if (nextDW) {
    content.push(
      '',
      `【 다가올 대운: ${nextDW.ganji} 】`,
      `${nextDW.age}세부터는 ${nextDW.cheonGan.sibsin.name}의 에너지가 펼쳐집니다.`,
      `미리 준비한다면 더 좋은 결과를 얻을 수 있습니다.`,
    );
  }

  return {
    id: 2,
    title: '인생의 큰 흐름',
    subtitle: '대운으로 보는 10년 주기',
    content,
    highlight: currentDW ? `현재: ${currentDW.ganji} (${currentDW.cheonGan.sibsin.name})` : undefined,
    advice: '대운은 10년 단위로 바뀌는 큰 흐름입니다. 현재의 에너지를 이해하고 흐름에 맞춰 움직이세요.',
  };
}

/**
 * Chapter 3: 올해의 이야기 (세운 분석)
 */
function generateChapter3(
  ilgan: string,
  sewoonGanji: string,
  sewoonSibsin: { name: string; hanja: string },
  sewoonUnseong: { name: string; hanja: string },
  year: number
): ReportChapter {
  const sibsin = sewoonSibsin.name;
  const unseong = sewoonUnseong.name;

  return {
    id: 3,
    title: '올해의 이야기',
    subtitle: `${year}년 ${sewoonGanji}의 해`,
    content: [
      `${year}년은 ${sewoonGanji}의 해입니다.`,
      '',
      `당신에게 이 해는 ${sibsin}(${sewoonSibsin.hanja})의 에너지가 작용합니다.`,
      '',
      SIBSIN_MEANINGS[sibsin] || '',
      '',
      `12운성으로는 ${unseong}(${sewoonUnseong.hanja})의 시기입니다.`,
      '',
      UNSEONG_MEANINGS[unseong] || '',
      '',
      '올해의 키워드를 기억하고, 그에 맞는 계획을 세워보세요.',
    ],
    highlight: `${year}년: ${sibsin} · ${unseong}`,
    advice: '세운은 1년의 큰 흐름입니다. 올해의 에너지를 파악하고 중요한 결정에 참고하세요.',
  };
}

/**
 * Chapter 4: 이번 달의 포커스 (월운 분석)
 */
function generateChapter4(
  wolwoonGanji: string,
  wolwoonSibsin: { name: string; hanja: string },
  wolwoonUnseong: { name: string; hanja: string },
  month: number
): ReportChapter {
  const sibsin = wolwoonSibsin.name;
  const unseong = wolwoonUnseong.name;

  return {
    id: 4,
    title: '이번 달의 포커스',
    subtitle: `${month}월 ${wolwoonGanji}의 달`,
    content: [
      `이번 달은 ${wolwoonGanji}의 에너지가 흐릅니다.`,
      '',
      `당신에게는 ${sibsin}(${wolwoonSibsin.hanja})의 영향이 미칩니다.`,
      '',
      SIBSIN_MEANINGS[sibsin] || '',
      '',
      `12운성은 ${unseong}(${wolwoonUnseong.hanja})입니다.`,
      '',
      UNSEONG_MEANINGS[unseong] || '',
    ],
    highlight: `${month}월: ${sibsin}`,
    advice: '월운은 한 달의 세부적인 흐름입니다. 이번 달 중요한 일정이 있다면 참고하세요.',
  };
}

/**
 * Chapter 5: 종합 조언
 */
function generateChapter5(
  ilgan: string,
  pillars: { year: PillarData; month: PillarData; day: PillarData; hour: PillarData },
  name?: string
): ReportChapter {
  const desc = ilganDescriptions[ilgan];
  const greeting = name ? `${name}님` : '당신';

  // 오행 분석
  const ohaengCount: Record<string, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };

  [pillars.year, pillars.month, pillars.day, pillars.hour].forEach(p => {
    if (p.cheonGan.ohaeng) ohaengCount[p.cheonGan.ohaeng]++;
    if (p.jiJi.ohaeng) ohaengCount[p.jiJi.ohaeng]++;
  });

  const maxOhaeng = Object.entries(ohaengCount).reduce((a, b) => (a[1] > b[1] ? a : b));
  const minOhaeng = Object.entries(ohaengCount).reduce((a, b) => (a[1] < b[1] ? a : b));

  const content: string[] = [
    `${greeting}의 사주를 종합적으로 살펴보았습니다.`,
    '',
    '【 오행 밸런스 】',
    `가장 강한 기운: ${OHAENG_KOREAN[maxOhaeng[0]]} (${maxOhaeng[1]}개)`,
    `보완이 필요한 기운: ${OHAENG_KOREAN[minOhaeng[0]]} (${minOhaeng[1]}개)`,
    '',
  ];

  if (desc) {
    content.push(
      '【 일간의 메시지 】',
      '',
      desc.advice,
      '',
      `긍정적인 상태: "${desc.positiveTitle}"`,
      desc.positiveCondition,
      '',
      `주의할 상태: "${desc.negativeTitle}"`,
      desc.negativeCondition,
    );
  }

  content.push(
    '',
    '【 마무리 】',
    '',
    '사주는 정해진 운명이 아니라 가능성의 지도입니다.',
    '자신의 강점을 살리고 약점을 보완하며,',
    '주어진 시간의 흐름을 지혜롭게 활용하시기 바랍니다.',
    '',
    '달빛정원의 시간관리자가 항상 응원합니다.',
  );

  return {
    id: 5,
    title: '종합 조언',
    subtitle: '당신을 위한 메시지',
    content,
    highlight: desc ? desc.keywords.slice(0, 3).join(' · ') : undefined,
    advice: '이 리포트가 당신의 삶에 작은 등불이 되기를 바랍니다.',
  };
}

/**
 * 전체 리포트 생성
 */
export function generateReport(
  pillars: { year: PillarData; month: PillarData; day: PillarData; hour: PillarData },
  daewoon: DaewoonData[],
  daewoonDirection: string,
  birthInfo: { year: number; month: number; day: number; hour: number; minute: number },
  currentAge: number,
  sewoonData: { ganji: string; sibsin: { name: string; hanja: string }; unseong: { name: string; hanja: string } },
  wolwoonData: { ganji: string; sibsin: { name: string; hanja: string }; unseong: { name: string; hanja: string } },
  name?: string
): ReportData {
  const ilgan = pillars.day.cheonGan.char;
  const year = new Date().getFullYear();
  const month = new Date().getMonth() + 1;

  return {
    name,
    birthInfo: `${birthInfo.year}년 ${birthInfo.month}월 ${birthInfo.day}일 ${birthInfo.hour}시 ${birthInfo.minute}분`,
    chapters: [
      generateChapter1(ilgan, name),
      generateChapter2(daewoon, currentAge, daewoonDirection),
      generateChapter3(ilgan, sewoonData.ganji, sewoonData.sibsin, sewoonData.unseong, year),
      generateChapter4(wolwoonData.ganji, wolwoonData.sibsin, wolwoonData.unseong, month),
      generateChapter5(ilgan, pillars, name),
    ],
    generatedAt: new Date(),
  };
}
