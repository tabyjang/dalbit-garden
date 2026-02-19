'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { getCelebrityById, CATEGORY_LABELS, CATEGORY_EMOJIS, CELEBRITIES } from '@/lib/saju/celebrity';
import { OHAENG_COLORS, OHAENG_KOREAN } from '@/types/saju';
import type { PillarData } from '@/types/saju';

interface SajuData {
  pillars: {
    year: PillarData;
    month: PillarData;
    day: PillarData;
    hour: PillarData;
  };
  daewoon: unknown[];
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
}

// 오행 배경색
const getOhaengBgColor = (ohaeng: string) => {
  const colors: Record<string, string> = {
    wood: 'bg-green-900/30 border-green-500/50',
    fire: 'bg-red-900/30 border-red-500/50',
    earth: 'bg-yellow-900/30 border-yellow-500/50',
    metal: 'bg-gray-700/30 border-gray-400/50',
    water: 'bg-blue-900/30 border-blue-500/50',
  };
  return colors[ohaeng] || 'bg-slate-800/30 border-slate-500/50';
};

// 미니 사주 카드
function MiniPillarCard({ pillar }: { pillar: PillarData }) {
  return (
    <div className="flex flex-col items-center p-2 rounded-lg border bg-slate-800/30 border-slate-600/50">
      <span className="text-xs text-slate-400 mb-1">{pillar.label}</span>
      <span
        className="text-xl font-bold"
        style={{ color: OHAENG_COLORS[pillar.cheonGan.ohaeng] }}
      >
        {pillar.cheonGan.char}
      </span>
      <span
        className="text-xl font-bold"
        style={{ color: OHAENG_COLORS[pillar.jiJi.ohaeng] }}
      >
        {pillar.jiJi.char}
      </span>
    </div>
  );
}

// 같은 일주 유명인 찾기
function findSameIljuCelebrities(targetIlju: string, currentId: string) {
  // 다른 유명인들의 일주와 비교 (실제로는 API 호출 필요)
  // 여기서는 데모용으로 랜덤하게 표시
  return CELEBRITIES.filter((c) => c.id !== currentId).slice(0, 3);
}

export default function CelebrityDetailPage() {
  const router = useRouter();
  const params = useParams();
  const celebrityId = params.id as string;

  const [celebritySaju, setCelebritySaju] = useState<SajuData | null>(null);
  const [mySaju, setMySaju] = useState<SajuData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const celebrity = useMemo(() => getCelebrityById(celebrityId), [celebrityId]);

  // 내 사주 로드
  useEffect(() => {
    const saved = sessionStorage.getItem('sajuResult');
    if (saved) {
      try {
        setMySaju(JSON.parse(saved));
      } catch {
        // 무시
      }
    }
  }, []);

  // 유명인 사주 계산
  useEffect(() => {
    async function fetchCelebritySaju() {
      if (!celebrity) {
        setError('유명인을 찾을 수 없습니다');
        setIsLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/saju', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: celebrity.name,
            year: celebrity.birthDate.year,
            month: celebrity.birthDate.month,
            day: celebrity.birthDate.day,
            hour: celebrity.birthDate.hour,
            minute: celebrity.birthDate.minute,
            gender: celebrity.gender,
            birthRegion: '서울 부근',
            isLunar: false,
            isYajasi: false,
            isHourUnknown: false,
          }),
        });

        const data = await res.json();

        if (!data.success) {
          throw new Error(data.error || '사주 계산 실패');
        }

        setCelebritySaju(data.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : '알 수 없는 오류');
      } finally {
        setIsLoading(false);
      }
    }

    fetchCelebritySaju();
  }, [celebrity]);

  // 일주 비교
  const iljuComparison = useMemo(() => {
    if (!mySaju || !celebritySaju) return null;

    const myIlju = mySaju.pillars.day.ganji;
    const celebIlju = celebritySaju.pillars.day.ganji;

    const isSameIlju = myIlju === celebIlju;

    // 일간 비교
    const myIlgan = mySaju.pillars.day.cheonGan.char;
    const celebIlgan = celebritySaju.pillars.day.cheonGan.char;
    const isSameIlgan = myIlgan === celebIlgan;

    return {
      isSameIlju,
      isSameIlgan,
      myIlju,
      celebIlju,
    };
  }, [mySaju, celebritySaju]);

  if (!celebrity) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">유명인을 찾을 수 없습니다</p>
          <button
            onClick={() => router.push('/celebrity')}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg"
          >
            갤러리로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-purple-300">사주 분석 중...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button
            onClick={() => router.push('/celebrity')}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg"
          >
            갤러리로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* 프로필 헤더 */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          {/* 프로필 이미지 */}
          <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-4xl">
            {celebrity.gender === 'male' ? '👨' : '👩'}
          </div>

          <h1 className="text-2xl font-bold text-white mb-1">{celebrity.name}</h1>
          {celebrity.nameEn && (
            <p className="text-slate-400 text-sm mb-2">{celebrity.nameEn}</p>
          )}

          <span className="inline-block px-3 py-1 bg-purple-900/30 text-purple-300 text-sm rounded-full mb-3">
            {CATEGORY_EMOJIS[celebrity.category]} {CATEGORY_LABELS[celebrity.category]}
          </span>

          <p className="text-purple-200 text-sm">{celebrity.description}</p>
          {celebrity.achievement && (
            <p className="text-slate-400 text-xs mt-1">{celebrity.achievement}</p>
          )}

          <p className="text-slate-500 text-xs mt-2">
            {celebrity.birthDate.year}. {celebrity.birthDate.month}. {celebrity.birthDate.day}
            ({celebrity.gender === 'male' ? '남' : '여'})
          </p>
        </motion.header>

        {/* 사주팔자 */}
        {celebritySaju && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-6 p-4 bg-slate-800/30 rounded-xl border border-slate-700/50"
          >
            <h2 className="text-lg font-semibold text-purple-300 mb-4 text-center">
              {celebrity.name}님의 사주팔자
            </h2>
            <div className="grid grid-cols-4 gap-2">
              <MiniPillarCard pillar={celebritySaju.pillars.hour} />
              <MiniPillarCard pillar={celebritySaju.pillars.day} />
              <MiniPillarCard pillar={celebritySaju.pillars.month} />
              <MiniPillarCard pillar={celebritySaju.pillars.year} />
            </div>

            {/* 일주 정보 */}
            <div className="mt-4 text-center">
              <span className="text-slate-400 text-sm">일주: </span>
              <span className="text-white font-medium">
                {celebritySaju.pillars.day.ganji}
              </span>
              <span className="text-slate-500 text-xs ml-2">
                ({celebritySaju.pillars.day.cheonGan.char}{celebritySaju.pillars.day.jiJi.char})
              </span>
            </div>
          </motion.section>
        )}

        {/* 내 사주와 비교 */}
        {mySaju && celebritySaju && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-6 p-4 bg-purple-900/30 rounded-xl border border-purple-500/30"
          >
            <h2 className="text-lg font-semibold text-purple-300 mb-4 text-center">
              내 사주와 비교
            </h2>

            <div className="flex items-center justify-center gap-4 mb-4">
              {/* 내 사주 */}
              <div className="text-center">
                <div className="text-sm text-blue-300 mb-2">{mySaju.name || '나'}</div>
                <div className="flex gap-1 bg-slate-900/50 p-2 rounded-lg">
                  {[mySaju.pillars.hour, mySaju.pillars.day, mySaju.pillars.month, mySaju.pillars.year].map((p, i) => (
                    <div key={i} className="flex flex-col items-center">
                      <span className="text-sm" style={{ color: OHAENG_COLORS[p.cheonGan.ohaeng] }}>
                        {p.cheonGan.char}
                      </span>
                      <span className="text-sm" style={{ color: OHAENG_COLORS[p.jiJi.ohaeng] }}>
                        {p.jiJi.char}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-2xl">⚡</div>

              {/* 유명인 사주 */}
              <div className="text-center">
                <div className="text-sm text-pink-300 mb-2">{celebrity.name}</div>
                <div className="flex gap-1 bg-slate-900/50 p-2 rounded-lg">
                  {[celebritySaju.pillars.hour, celebritySaju.pillars.day, celebritySaju.pillars.month, celebritySaju.pillars.year].map((p, i) => (
                    <div key={i} className="flex flex-col items-center">
                      <span className="text-sm" style={{ color: OHAENG_COLORS[p.cheonGan.ohaeng] }}>
                        {p.cheonGan.char}
                      </span>
                      <span className="text-sm" style={{ color: OHAENG_COLORS[p.jiJi.ohaeng] }}>
                        {p.jiJi.char}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 비교 결과 */}
            {iljuComparison && (
              <div className="space-y-2">
                {iljuComparison.isSameIlju && (
                  <div className="p-3 bg-green-900/30 rounded-lg border border-green-500/30 text-center">
                    <span className="text-green-400 font-medium">
                      🎉 같은 일주! ({iljuComparison.myIlju})
                    </span>
                    <p className="text-xs text-slate-300 mt-1">
                      {celebrity.name}님과 같은 일주를 가지고 있습니다!
                    </p>
                  </div>
                )}

                {!iljuComparison.isSameIlju && iljuComparison.isSameIlgan && (
                  <div className="p-3 bg-blue-900/30 rounded-lg border border-blue-500/30 text-center">
                    <span className="text-blue-400 font-medium">
                      ✨ 같은 일간!
                    </span>
                    <p className="text-xs text-slate-300 mt-1">
                      {celebrity.name}님과 같은 일간(타고난 기질)을 가지고 있습니다.
                    </p>
                  </div>
                )}

                {!iljuComparison.isSameIlju && !iljuComparison.isSameIlgan && (
                  <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-600/30 text-center">
                    <p className="text-slate-400 text-sm">
                      일주: {iljuComparison.myIlju} vs {iljuComparison.celebIlju}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* 궁합 분석 버튼 */}
            <button
              onClick={() => {
                // 유명인 사주를 상대방으로 저장
                sessionStorage.setItem('compatibilityPersonA', JSON.stringify({
                  ...mySaju,
                  name: mySaju.name || '나',
                }));
                sessionStorage.setItem('compatibilityPersonB', JSON.stringify({
                  ...celebritySaju,
                  name: celebrity.name,
                }));
                router.push('/compatibility/result');
              }}
              className="w-full mt-4 py-3 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white rounded-lg transition-all"
            >
              💑 {celebrity.name}님과 궁합 분석하기
            </button>
          </motion.section>
        )}

        {/* 내 사주가 없는 경우 */}
        {!mySaju && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-6 p-4 bg-purple-900/30 rounded-xl border border-purple-500/30"
          >
            <p className="text-sm text-purple-200 text-center mb-3">
              내 사주와 비교하려면 먼저 사주 분석이 필요합니다
            </p>
            <button
              onClick={() => router.push('/')}
              className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors"
            >
              내 사주 분석하기
            </button>
          </motion.div>
        )}

        {/* 같은 일주 유명인 (데모) */}
        {celebritySaju && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-6"
          >
            <h3 className="text-sm font-semibold text-slate-400 mb-3">다른 유명인도 살펴보세요</h3>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {CELEBRITIES.filter((c) => c.id !== celebrityId)
                .slice(0, 5)
                .map((c) => (
                  <button
                    key={c.id}
                    onClick={() => router.push(`/celebrity/${c.id}`)}
                    className="flex-shrink-0 px-3 py-2 bg-slate-800/50 rounded-lg border border-slate-700/50 hover:border-purple-500/50 transition-all"
                  >
                    <span className="text-white text-sm">{c.name}</span>
                    <span className="text-slate-500 text-xs ml-1">
                      {CATEGORY_EMOJIS[c.category]}
                    </span>
                  </button>
                ))}
            </div>
          </motion.section>
        )}

        {/* 버튼 */}
        <div className="flex gap-4">
          <button
            onClick={() => router.push('/celebrity')}
            className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
          >
            갤러리로 돌아가기
          </button>
          <button
            onClick={() => router.push('/')}
            className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-lg transition-all"
          >
            메인으로
          </button>
        </div>

        {/* 푸터 */}
        <footer className="text-center mt-8 text-slate-500 text-xs">
          <p>유명인 정보는 공개된 자료 기준입니다.</p>
          <p>출생 시간이 알려지지 않은 경우 12시로 설정되었습니다.</p>
        </footer>
      </div>
    </main>
  );
}
