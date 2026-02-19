// 유명인 사주 데이터
// 생년월일시 정보는 공개된 정보 기준

export interface CelebrityData {
  id: string;
  name: string;
  nameEn?: string;
  category: 'actor' | 'singer' | 'athlete' | 'business' | 'politician' | 'creator';
  description: string;
  birthDate: {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    isLunar?: boolean;
  };
  gender: 'male' | 'female';
  imageUrl?: string;
  achievement?: string;
}

export const CATEGORY_LABELS: Record<string, string> = {
  actor: '배우',
  singer: '가수',
  athlete: '운동선수',
  business: '기업인',
  politician: '정치인',
  creator: '창작자',
};

export const CATEGORY_EMOJIS: Record<string, string> = {
  actor: '🎬',
  singer: '🎤',
  athlete: '🏆',
  business: '💼',
  politician: '🏛️',
  creator: '🎨',
};

// 유명인 데이터 (공개된 생년월일 기준, 시간은 미상인 경우 12시로 설정)
export const CELEBRITIES: CelebrityData[] = [
  // 배우
  {
    id: 'lee-byung-hun',
    name: '이병헌',
    nameEn: 'Lee Byung-hun',
    category: 'actor',
    description: '대한민국 대표 배우, 할리우드 진출',
    birthDate: { year: 1970, month: 7, day: 12, hour: 12, minute: 0 },
    gender: 'male',
    achievement: 'G.I. Joe, 터미네이터 제니시스',
  },
  {
    id: 'jun-ji-hyun',
    name: '전지현',
    nameEn: 'Jun Ji-hyun',
    category: 'actor',
    description: '엽기적인 그녀, 별에서 온 그대',
    birthDate: { year: 1981, month: 10, day: 30, hour: 12, minute: 0 },
    gender: 'female',
    achievement: '한류 여배우의 대명사',
  },
  {
    id: 'song-kang-ho',
    name: '송강호',
    nameEn: 'Song Kang-ho',
    category: 'actor',
    description: '천만 배우, 기생충',
    birthDate: { year: 1967, month: 1, day: 17, hour: 12, minute: 0 },
    gender: 'male',
    achievement: '기생충 아카데미 수상',
  },
  {
    id: 'son-ye-jin',
    name: '손예진',
    nameEn: 'Son Ye-jin',
    category: 'actor',
    description: '멜로퀸, 사랑의 불시착',
    birthDate: { year: 1982, month: 1, day: 11, hour: 12, minute: 0 },
    gender: 'female',
    achievement: '클래식, 내 머리 속의 지우개',
  },
  {
    id: 'ma-dong-seok',
    name: '마동석',
    nameEn: 'Ma Dong-seok',
    category: 'actor',
    description: '범죄도시, 마블 이터널스',
    birthDate: { year: 1971, month: 3, day: 1, hour: 12, minute: 0 },
    gender: 'male',
    achievement: '범죄도시 시리즈',
  },

  // 가수
  {
    id: 'bts-rm',
    name: 'RM',
    nameEn: 'Kim Nam-joon',
    category: 'singer',
    description: 'BTS 리더, 래퍼',
    birthDate: { year: 1994, month: 9, day: 12, hour: 12, minute: 0 },
    gender: 'male',
    achievement: 'UN 연설, 빌보드 1위',
  },
  {
    id: 'iu',
    name: '아이유',
    nameEn: 'Lee Ji-eun',
    category: 'singer',
    description: '국민 여동생, 싱어송라이터',
    birthDate: { year: 1993, month: 5, day: 16, hour: 12, minute: 0 },
    gender: 'female',
    achievement: '좋은 날, 밤편지',
  },
  {
    id: 'blackpink-jennie',
    name: '제니',
    nameEn: 'Jennie Kim',
    category: 'singer',
    description: 'BLACKPINK 멤버, 솔로 가수',
    birthDate: { year: 1996, month: 1, day: 16, hour: 12, minute: 0 },
    gender: 'female',
    achievement: 'SOLO, 코첼라 무대',
  },
  {
    id: 'psy',
    name: '싸이',
    nameEn: 'PSY',
    category: 'singer',
    description: '강남스타일, 세계적인 아티스트',
    birthDate: { year: 1977, month: 12, day: 31, hour: 12, minute: 0 },
    gender: 'male',
    achievement: '강남스타일 유튜브 기록',
  },
  {
    id: 'bts-v',
    name: '뷔',
    nameEn: 'Kim Tae-hyung',
    category: 'singer',
    description: 'BTS 멤버, 비주얼',
    birthDate: { year: 1995, month: 12, day: 30, hour: 12, minute: 0 },
    gender: 'male',
    achievement: 'Sweet Night, 레이어스',
  },

  // 운동선수
  {
    id: 'son-heung-min',
    name: '손흥민',
    nameEn: 'Son Heung-min',
    category: 'athlete',
    description: '토트넘 홋스퍼 FC 선수',
    birthDate: { year: 1992, month: 7, day: 8, hour: 12, minute: 0 },
    gender: 'male',
    achievement: 'EPL 득점왕',
  },
  {
    id: 'kim-yuna',
    name: '김연아',
    nameEn: 'Kim Yuna',
    category: 'athlete',
    description: '피겨 여왕, 올림픽 금메달',
    birthDate: { year: 1990, month: 9, day: 5, hour: 12, minute: 0 },
    gender: 'female',
    achievement: '밴쿠버 올림픽 금메달',
  },
  {
    id: 'ryu-hyun-jin',
    name: '류현진',
    nameEn: 'Ryu Hyun-jin',
    category: 'athlete',
    description: 'MLB 투수',
    birthDate: { year: 1987, month: 3, day: 25, hour: 12, minute: 0 },
    gender: 'male',
    achievement: 'ERA 타이틀',
  },
  {
    id: 'park-ji-sung',
    name: '박지성',
    nameEn: 'Park Ji-sung',
    category: 'athlete',
    description: '맨체스터 유나이티드 레전드',
    birthDate: { year: 1981, month: 2, day: 25, hour: 12, minute: 0 },
    gender: 'male',
    achievement: 'EPL 4회 우승',
  },

  // 기업인
  {
    id: 'lee-jae-yong',
    name: '이재용',
    nameEn: 'Lee Jae-yong',
    category: 'business',
    description: '삼성전자 회장',
    birthDate: { year: 1968, month: 6, day: 23, hour: 12, minute: 0 },
    gender: 'male',
    achievement: '삼성그룹 경영',
  },
  {
    id: 'kim-beom-su',
    name: '김범수',
    nameEn: 'Kim Beom-su',
    category: 'business',
    description: '카카오 창업자',
    birthDate: { year: 1966, month: 3, day: 16, hour: 12, minute: 0 },
    gender: 'male',
    achievement: '카카오 창업',
  },

  // 창작자
  {
    id: 'bong-joon-ho',
    name: '봉준호',
    nameEn: 'Bong Joon-ho',
    category: 'creator',
    description: '기생충 감독, 아카데미 수상',
    birthDate: { year: 1969, month: 9, day: 14, hour: 12, minute: 0 },
    gender: 'male',
    achievement: '기생충 아카데미 4관왕',
  },
  {
    id: 'park-chan-wook',
    name: '박찬욱',
    nameEn: 'Park Chan-wook',
    category: 'creator',
    description: '올드보이 감독',
    birthDate: { year: 1963, month: 8, day: 23, hour: 12, minute: 0 },
    gender: 'male',
    achievement: '칸 심사위원대상',
  },
];

// 카테고리별 유명인 필터
export function getCelebritiesByCategory(category: string): CelebrityData[] {
  if (category === 'all') return CELEBRITIES;
  return CELEBRITIES.filter((c) => c.category === category);
}

// ID로 유명인 찾기
export function getCelebrityById(id: string): CelebrityData | undefined {
  return CELEBRITIES.find((c) => c.id === id);
}

// 같은 일주 찾기 (일간+일지가 같은 유명인)
export function findSameIljuCelebrities(ilju: string): CelebrityData[] {
  // 이 함수는 사주 계산 후 비교해야 하므로 컴포넌트에서 처리
  return [];
}
