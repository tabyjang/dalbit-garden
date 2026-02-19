/**
 * 사주 엔진 래퍼
 * 기존 manse.ts를 안전하게 호출하는 어댑터
 */

import {
  getSajuFromDate,
  getSajuInfoFromCharacters,
  birthLocations,
} from './saju/manse';
import type { SajuInput, SajuResponse, PillarData, DaewoonData } from '@/types/saju';
import type { SajuInfo, Pillar, DaewoonPillar } from './saju/types';

// 연도 범위 상수
const MIN_YEAR = 1940;
const MAX_YEAR = 2050;

/**
 * 입력값 검증
 */
function validateInput(input: SajuInput): string | null {
  // 연도 범위 체크
  if (input.year < MIN_YEAR || input.year > MAX_YEAR) {
    return `연도는 ${MIN_YEAR}년부터 ${MAX_YEAR}년 사이로 입력해주세요.`;
  }

  // 월 범위 체크
  if (input.month < 1 || input.month > 12) {
    return '월은 1월부터 12월 사이로 입력해주세요.';
  }

  // 일 범위 체크
  const daysInMonth = new Date(input.year, input.month, 0).getDate();
  if (input.day < 1 || input.day > daysInMonth) {
    return `${input.month}월의 일자는 1일부터 ${daysInMonth}일 사이로 입력해주세요.`;
  }

  // 시간 범위 체크
  if (input.hour < 0 || input.hour > 23) {
    return '시간은 0시부터 23시 사이로 입력해주세요.';
  }

  return null;
}

/**
 * 지역별 시간 보정값 조회
 */
function getTimeOffset(regionName: string): number {
  const region = birthLocations.find(loc => loc.name === regionName);
  return region?.offsetMinutes ?? 32; // 기본값: 서울
}

/**
 * Pillar를 PillarData로 변환
 */
function convertPillar(pillar: Pillar): PillarData {
  return {
    label: pillar.label,
    ganji: pillar.ganji,
    cheonGan: {
      char: pillar.cheonGan.char,
      ohaeng: pillar.cheonGan.ohaeng,
      sibsin: pillar.cheonGan.sibsin,
    },
    jiJi: {
      char: pillar.jiJi.char,
      ohaeng: pillar.jiJi.ohaeng,
      sibsin: pillar.jiJi.sibsin,
      jijanggan: pillar.jiJi.jijanggan.map(jj => ({
        char: jj.char,
        ohaeng: jj.ohaeng,
        sibsin: jj.sibsin,
      })),
      unseong: pillar.jiJi.unseong,
    },
  };
}

/**
 * DaewoonPillar를 DaewoonData로 변환
 */
function convertDaewoon(daewoon: DaewoonPillar): DaewoonData {
  return {
    age: daewoon.age,
    ganji: daewoon.ganji,
    cheonGan: {
      char: daewoon.cheonGan.char,
      ohaeng: daewoon.cheonGan.ohaeng,
      sibsin: daewoon.cheonGan.sibsin,
    },
    jiJi: {
      char: daewoon.jiJi.char,
      ohaeng: daewoon.jiJi.ohaeng,
      sibsin: daewoon.jiJi.sibsin,
      jijanggan: daewoon.jiJi.jijanggan.map(jj => ({
        char: jj.char,
        ohaeng: jj.ohaeng,
        sibsin: jj.sibsin,
      })),
      unseong: daewoon.jiJi.unseong,
    },
  };
}

/**
 * 사주 계산 메인 함수
 */
export function calculateSaju(input: SajuInput): SajuResponse {
  // 1. 입력값 검증
  const validationError = validateInput(input);
  if (validationError) {
    return {
      success: false,
      error: validationError,
    };
  }

  try {
    // 2. 날짜 객체 생성 (KST)
    const birthDate = new Date(
      input.year,
      input.month - 1,
      input.day,
      input.hour,
      input.minute
    );

    // 3. 시간 보정값 조회
    const timeOffset = getTimeOffset(input.birthRegion);

    // 4. 사주 계산
    const { characters, daewoon, daewoonNumber } = getSajuFromDate(
      birthDate,
      input.gender,
      timeOffset,
      input.isYajasi,
      input.isHourUnknown
    );

    // 5. SajuInfo 생성
    const sajuInfo: SajuInfo = getSajuInfoFromCharacters(
      characters,
      input.gender,
      daewoon,
      daewoonNumber,
      {
        year: input.year,
        month: input.month,
        day: input.day,
        hour: input.hour,
        minute: input.minute,
      },
      input.birthRegion,
      input.isHourUnknown,
      input.name
    );

    // 6. 응답 변환
    return {
      success: true,
      data: {
        pillars: {
          year: convertPillar(sajuInfo.pillars.year),
          month: convertPillar(sajuInfo.pillars.month),
          day: convertPillar(sajuInfo.pillars.day),
          hour: convertPillar(sajuInfo.pillars.hour),
        },
        daewoon: sajuInfo.daewoonPillars.map(convertDaewoon),
        gender: sajuInfo.gender,
        daewoonDirection: sajuInfo.daewoon,
        daewoonNumber: sajuInfo.daewoonNumber,
        birthInfo: sajuInfo.birthDate,
        name: sajuInfo.name,
      },
    };
  } catch (error) {
    console.error('사주 계산 오류:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : '사주 계산 중 오류가 발생했습니다.',
    };
  }
}

/**
 * 지역 목록 조회
 */
export function getBirthLocations(): { name: string; offsetMinutes: number }[] {
  return birthLocations;
}
