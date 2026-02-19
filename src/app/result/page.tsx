'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { OHAENG_COLORS, OHAENG_KOREAN } from '@/types/saju';
import type { PillarData, DaewoonData } from '@/types/saju';
import DaewoonTimeline from '@/components/saju/DaewoonTimeline';
import RealtimeFortune from '@/components/saju/RealtimeFortune';
import OhaengBalance from '@/components/saju/OhaengBalance';
import GeokgukAnalysis from '@/components/saju/GeokgukAnalysis';
import SinsalAnalysis from '@/components/saju/SinsalAnalysis';

interface SajuData {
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
}

// 오행 배경색 (반투명)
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

// 천간/지지 카드 컴포넌트
function GanJiCard({ char, ohaeng, label }: { char: string; ohaeng: string; label: string }) {
  const color = OHAENG_COLORS[ohaeng] || '#888';
  const korean = OHAENG_KOREAN[ohaeng] || ohaeng;

  return (
    <div
      className={`flex flex-col items-center justify-center p-3 rounded-lg border ${getOhaengBgColor(ohaeng)}`}
    >
      <span className="text-xs text-slate-400 mb-1">{label}</span>
      <span
        className="text-3xl font-bold"
        style={{ color }}
      >
        {char}
      </span>
      <span className="text-xs mt-1" style={{ color }}>
        {korean}
      </span>
    </div>
  );
}

// 사주 기둥 컴포넌트 (세로 배치)
function PillarCard({ pillar }: { pillar: PillarData }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-purple-300 text-sm font-medium mb-1">{pillar.label}</span>

      {/* 천간 */}
      <GanJiCard
        char={pillar.cheonGan.char}
        ohaeng={pillar.cheonGan.ohaeng}
        label="천간"
      />

      {/* 지지 */}
      <GanJiCard
        char={pillar.jiJi.char}
        ohaeng={pillar.jiJi.ohaeng}
        label="지지"
      />

      {/* 십신 정보 */}
      <div className="text-center mt-2">
        <div className="text-xs text-slate-400">
          {pillar.cheonGan.sibsin.name}
        </div>
        <div className="text-xs text-slate-500">
          {pillar.jiJi.sibsin.name}
        </div>
      </div>

      {/* 12운성 */}
      <div className="text-xs text-purple-400">
        {pillar.jiJi.unseong.name}
      </div>
    </div>
  );
}


export default function ResultPage() {
  const router = useRouter();
  const [sajuData, setSajuData] = useState<SajuData | null>(null);
  const [currentAge, setCurrentAge] = useState(0);

  useEffect(() => {
    // sessionStorage에서 결과 로드
    const stored = sessionStorage.getItem('sajuResult');
    if (!stored) {
      router.push('/');
      return;
    }

    try {
      const data = JSON.parse(stored) as SajuData;
      setSajuData(data);

      // 현재 나이 계산
      const birthYear = data.birthInfo.year;
      const age = new Date().getFullYear() - birthYear + 1; // 한국식 나이
      setCurrentAge(age);
    } catch (e) {
      console.error('결과 파싱 오류:', e);
      router.push('/');
    }
  }, [router]);

  if (!sajuData) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-purple-300">로딩 중...</div>
      </div>
    );
  }

  const { pillars, daewoon, gender, daewoonDirection, birthInfo, name } = sajuData;

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* 헤더 */}
        <header className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">
            {name ? `${name}님의 사주` : '사주 분석 결과'}
          </h1>
          <p className="text-purple-200 text-sm">
            {birthInfo.year}년 {birthInfo.month}월 {birthInfo.day}일 {birthInfo.hour}시 {birthInfo.minute}분
            ({gender === 'male' ? '남' : '여'})
          </p>
        </header>

        {/* 사주 4주 (세로 카드 배치) */}
        <section className="mb-10">
          <h2 className="text-lg font-semibold text-purple-300 mb-4 text-center">
            사주팔자
          </h2>
          <div className="grid grid-cols-4 gap-4">
            <PillarCard pillar={pillars.hour} />
            <PillarCard pillar={pillars.day} />
            <PillarCard pillar={pillars.month} />
            <PillarCard pillar={pillars.year} />
          </div>
        </section>

        {/* 지장간 상세 */}
        <section className="mb-10 p-4 bg-slate-800/30 rounded-lg border border-slate-700/50">
          <h3 className="text-sm font-semibold text-purple-300 mb-3">지장간</h3>
          <div className="grid grid-cols-4 gap-4 text-center">
            {[pillars.hour, pillars.day, pillars.month, pillars.year].map((p, i) => (
              <div key={i} className="text-xs">
                <div className="text-slate-400 mb-1">{p.label}</div>
                <div className="flex justify-center gap-1">
                  {p.jiJi.jijanggan.map((jj, j) => (
                    <span
                      key={j}
                      className="px-1"
                      style={{ color: OHAENG_COLORS[jj.ohaeng] }}
                    >
                      {jj.char}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 오행 밸런스 */}
        <OhaengBalance pillars={pillars} />

        {/* 격국 분석 */}
        <GeokgukAnalysis pillars={pillars} />

        {/* 신살 분석 */}
        <SinsalAnalysis pillars={pillars} />

        {/* 대운 타임라인 */}
        <DaewoonTimeline
          daewoon={daewoon}
          currentAge={currentAge}
          daewoonDirection={daewoonDirection}
        />

        {/* 실시간 운세 */}
        <RealtimeFortune
          ilgan={pillars.day.cheonGan.char}
          userJiji={[
            pillars.year.jiJi.char,
            pillars.month.jiJi.char,
            pillars.day.jiJi.char,
            pillars.hour.jiJi.char,
          ]}
          pillars={pillars}
        />

        {/* 액션 버튼 */}
        <div className="flex flex-col gap-3">
          <div className="flex gap-4">
            <button
              onClick={() => router.push('/')}
              className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
            >
              다시 분석하기
            </button>
            <button
              onClick={() => router.push('/report')}
              className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-lg transition-all"
            >
              상세 리포트 보기
            </button>
          </div>
          <button
            onClick={() => router.push('/compatibility')}
            className="w-full py-3 bg-gradient-to-r from-pink-600 to-red-600 hover:from-pink-500 hover:to-red-500 text-white rounded-lg transition-all flex items-center justify-center gap-2"
          >
            <span>💑</span> 궁합 분석하기
          </button>
          <button
            onClick={() => router.push('/celebrity')}
            className="w-full py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white rounded-lg transition-all flex items-center justify-center gap-2"
          >
            <span>⭐</span> 유명인 사주 갤러리
          </button>
        </div>

        {/* 푸터 */}
        <footer className="text-center mt-10 text-slate-500 text-xs">
          © 2026 달빛정원의 시간관리자
        </footer>
      </div>
    </main>
  );
}
