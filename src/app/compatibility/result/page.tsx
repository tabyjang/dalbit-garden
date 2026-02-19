'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { analyzeCompatibility } from '@/lib/saju/compatibility';
import type { CompatibilityResult } from '@/lib/saju/compatibility/types';
import type { SajuInfo, Pillar, Gan, Ji } from '@/lib/saju/types';
import type { PillarData } from '@/types/saju';
import { OHAENG_COLORS, OHAENG_KOREAN } from '@/types/saju';

interface StoredSajuData {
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

// PillarData를 Pillar 형식으로 변환
function convertToPillar(pillarData: PillarData, label: string): Pillar {
  const cheonGan: Gan = {
    char: pillarData.cheonGan.char,
    ohaeng: pillarData.cheonGan.ohaeng as 'wood' | 'fire' | 'earth' | 'metal' | 'water',
    sibsin: pillarData.cheonGan.sibsin,
  };

  const jiJi: Ji = {
    char: pillarData.jiJi.char,
    ohaeng: pillarData.jiJi.ohaeng as 'wood' | 'fire' | 'earth' | 'metal' | 'water',
    sibsin: pillarData.jiJi.sibsin,
    jijanggan: pillarData.jiJi.jijanggan.map(jj => ({
      char: jj.char,
      ohaeng: jj.ohaeng as 'wood' | 'fire' | 'earth' | 'metal' | 'water',
      sibsin: jj.sibsin,
    })),
    unseong: pillarData.jiJi.unseong,
  };

  return {
    cheonGan,
    jiJi,
    label,
    ganji: pillarData.ganji,
  };
}

// StoredSajuData를 SajuInfo로 변환
function convertToSajuInfo(data: StoredSajuData): SajuInfo {
  return {
    name: data.name,
    pillars: {
      year: convertToPillar(data.pillars.year, '년주'),
      month: convertToPillar(data.pillars.month, '월주'),
      day: convertToPillar(data.pillars.day, '일주'),
      hour: convertToPillar(data.pillars.hour, '시주'),
    },
    gender: data.gender,
    daewoon: data.daewoonDirection,
    daewoonNumber: data.daewoonNumber,
    daewoonPillars: [],
    birthRegion: '',
    birthDate: data.birthInfo,
  };
}

// 등급 색상
const gradeColors: Record<string, { bg: string; text: string; border: string }> = {
  'S+': { bg: 'bg-gradient-to-r from-yellow-500 to-amber-500', text: 'text-yellow-900', border: 'border-yellow-400' },
  'S': { bg: 'bg-gradient-to-r from-purple-500 to-pink-500', text: 'text-white', border: 'border-purple-400' },
  'A': { bg: 'bg-gradient-to-r from-blue-500 to-cyan-500', text: 'text-white', border: 'border-blue-400' },
  'B': { bg: 'bg-gradient-to-r from-green-500 to-emerald-500', text: 'text-white', border: 'border-green-400' },
  'C': { bg: 'bg-gradient-to-r from-orange-500 to-amber-500', text: 'text-white', border: 'border-orange-400' },
  'D': { bg: 'bg-gradient-to-r from-gray-500 to-slate-500', text: 'text-white', border: 'border-gray-400' },
};

// 등급 메시지
const gradeMessages: Record<string, string> = {
  'S+': '천생연분! 최고의 궁합입니다',
  'S': '매우 좋은 궁합! 서로에게 힘이 됩니다',
  'A': '좋은 궁합! 함께하면 시너지가 납니다',
  'B': '무난한 궁합! 노력하면 좋아질 수 있습니다',
  'C': '주의가 필요한 궁합! 서로 이해가 필요합니다',
  'D': '어려운 궁합! 많은 노력이 필요합니다',
};

// 사주 미니 카드
function MiniPillarCard({ pillar }: { pillar: PillarData }) {
  return (
    <div className="flex flex-col items-center">
      <span
        className="text-lg font-bold"
        style={{ color: OHAENG_COLORS[pillar.cheonGan.ohaeng] }}
      >
        {pillar.cheonGan.char}
      </span>
      <span
        className="text-lg font-bold"
        style={{ color: OHAENG_COLORS[pillar.jiJi.ohaeng] }}
      >
        {pillar.jiJi.char}
      </span>
    </div>
  );
}

export default function CompatibilityResultPage() {
  const router = useRouter();
  const [personAData, setPersonAData] = useState<StoredSajuData | null>(null);
  const [personBData, setPersonBData] = useState<StoredSajuData | null>(null);

  useEffect(() => {
    const storedA = sessionStorage.getItem('compatibilityPersonA');
    const storedB = sessionStorage.getItem('compatibilityPersonB');

    if (!storedA || !storedB) {
      router.push('/compatibility');
      return;
    }

    try {
      setPersonAData(JSON.parse(storedA));
      setPersonBData(JSON.parse(storedB));
    } catch {
      router.push('/compatibility');
    }
  }, [router]);

  // 궁합 분석
  const compatibilityResult = useMemo<CompatibilityResult | null>(() => {
    if (!personAData || !personBData) return null;

    const sajuA = convertToSajuInfo(personAData);
    const sajuB = convertToSajuInfo(personBData);

    return analyzeCompatibility(sajuA, sajuB, 'romantic');
  }, [personAData, personBData]);

  if (!personAData || !personBData || !compatibilityResult) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-purple-300">로딩 중...</div>
      </div>
    );
  }

  const { score, analyses } = compatibilityResult;
  const gradeStyle = gradeColors[score.grade];
  const normalizedScore = Math.round((score.total / 150) * 100);

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* 헤더 */}
        <header className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white mb-2">궁합 분석 결과</h1>
          <p className="text-purple-200 text-sm">
            {personAData.name || '나'} & {personBData.name || '상대'}
          </p>
        </header>

        {/* 메인 점수 카드 */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6 p-6 bg-slate-800/50 rounded-2xl border border-slate-700/50"
        >
          {/* 두 사람 사주 비교 */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="text-center">
              <div className="text-sm text-blue-300 mb-2">{personAData.name || '나'}</div>
              <div className="flex gap-1 bg-slate-900/50 p-2 rounded-lg">
                <MiniPillarCard pillar={personAData.pillars.year} />
                <MiniPillarCard pillar={personAData.pillars.month} />
                <MiniPillarCard pillar={personAData.pillars.day} />
                <MiniPillarCard pillar={personAData.pillars.hour} />
              </div>
            </div>

            <div className="text-3xl text-pink-400">💕</div>

            <div className="text-center">
              <div className="text-sm text-pink-300 mb-2">{personBData.name || '상대'}</div>
              <div className="flex gap-1 bg-slate-900/50 p-2 rounded-lg">
                <MiniPillarCard pillar={personBData.pillars.year} />
                <MiniPillarCard pillar={personBData.pillars.month} />
                <MiniPillarCard pillar={personBData.pillars.day} />
                <MiniPillarCard pillar={personBData.pillars.hour} />
              </div>
            </div>
          </div>

          {/* 등급 및 점수 */}
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: 'spring' }}
              className={`inline-block px-6 py-3 rounded-full ${gradeStyle.bg} ${gradeStyle.text} font-bold text-2xl mb-3`}
            >
              {score.grade} 등급
            </motion.div>

            <div className="text-4xl font-bold text-white mb-2">
              {normalizedScore}점
            </div>
            <div className="text-sm text-slate-400 mb-4">
              (원점수: {score.total}/150)
            </div>

            <p className="text-purple-200">{gradeMessages[score.grade]}</p>
          </div>
        </motion.div>

        {/* 점수 breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6 p-4 bg-slate-800/30 rounded-xl border border-slate-700/50"
        >
          <h3 className="text-sm font-semibold text-purple-300 mb-3">점수 상세</h3>
          <div className="space-y-2">
            {[
              { label: '일간 관계', score: score.breakdown.ilgan, max: 20, desc: analyses.ilgan.description },
              { label: '지지 합충', score: score.breakdown.jiji, max: 30, desc: analyses.jiji.summary },
              { label: '오행 균형', score: score.breakdown.ohaeng, max: 40, desc: analyses.ohaeng.analysis },
              { label: '십신 관계', score: score.breakdown.sibsin, max: 10, desc: analyses.sibsin.interpretation },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">{item.label}</span>
                  <span className="text-slate-400">{item.score}/{item.max}</span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(item.score / item.max) * 100}%` }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
              </div>
            ))}

            {/* 보너스 점수 */}
            {(score.guiinBonus > 0 || score.personalIljuBonus > 0) && (
              <div className="mt-3 pt-3 border-t border-slate-700/50">
                <div className="text-xs text-purple-300 mb-2">보너스 점수</div>
                {score.guiinBonus > 0 && (
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">천을귀인 보너스</span>
                    <span className="text-green-400">+{score.guiinBonus}</span>
                  </div>
                )}
                {score.personalIljuBonus > 0 && (
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">일주 보너스</span>
                    <span className="text-green-400">+{score.personalIljuBonus}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>

        {/* 장점 */}
        {score.strengths.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-4 p-4 bg-green-900/20 rounded-xl border border-green-500/30"
          >
            <h3 className="text-sm font-semibold text-green-400 mb-2 flex items-center gap-2">
              <span>✨</span> 장점
            </h3>
            <ul className="space-y-1">
              {score.strengths.map((s, i) => (
                <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                  <span className="text-green-400">•</span>
                  {s}
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* 주의점 */}
        {score.challenges.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-4 p-4 bg-orange-900/20 rounded-xl border border-orange-500/30"
          >
            <h3 className="text-sm font-semibold text-orange-400 mb-2 flex items-center gap-2">
              <span>⚠️</span> 주의점
            </h3>
            <ul className="space-y-1">
              {score.challenges.map((c, i) => (
                <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                  <span className="text-orange-400">•</span>
                  {c}
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* 조언 */}
        {score.advice.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mb-6 p-4 bg-purple-900/20 rounded-xl border border-purple-500/30"
          >
            <h3 className="text-sm font-semibold text-purple-300 mb-2 flex items-center gap-2">
              <span>💡</span> 조언
            </h3>
            <ul className="space-y-1">
              {score.advice.map((a, i) => (
                <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                  <span className="text-purple-400">•</span>
                  {a}
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* 버튼 */}
        <div className="flex gap-4">
          <button
            onClick={() => router.push('/compatibility')}
            className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
          >
            다시 분석하기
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
          © 2026 달빛정원의 시간관리자
        </footer>
      </div>
    </main>
  );
}
