'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { OHAENG_COLORS, OHAENG_KOREAN } from '@/types/saju';
import type { PillarData } from '@/types/saju';
import {
  getRealtimeFortuneData,
  getSiJinName,
  getSiJinTimeRange,
  type RealtimeFortuneData,
  type FortuneElement,
  type SimpleInteraction,
} from '@/lib/realtime-fortune';

interface RealtimeFortuneProps {
  ilgan: string;       // 사용자의 일간
  userJiji: string[];  // 사용자의 4주 지지 배열
  pillars: {
    year: PillarData;
    month: PillarData;
    day: PillarData;
    hour: PillarData;
  };
}

// 운세 카드 컴포넌트
function FortuneCard({
  label,
  element,
  interactions,
  isHighlighted = false,
}: {
  label: string;
  element: FortuneElement;
  interactions: string[];
  isHighlighted?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`
        relative p-4 rounded-xl border backdrop-blur-sm
        ${isHighlighted
          ? 'bg-purple-600/20 border-purple-400/50'
          : 'bg-slate-800/30 border-slate-700/50'
        }
      `}
    >
      <div className="text-xs text-slate-400 mb-2">{label}</div>

      {/* 간지 표시 */}
      <div className="flex justify-center gap-2 mb-3">
        <div className="text-center">
          <span
            className="text-2xl font-bold"
            style={{ color: OHAENG_COLORS[element.ganOhaeng] }}
          >
            {element.gan}
          </span>
          <div className="text-[10px]" style={{ color: OHAENG_COLORS[element.ganOhaeng] }}>
            {OHAENG_KOREAN[element.ganOhaeng]}
          </div>
        </div>
        <div className="text-center">
          <span
            className="text-2xl font-bold"
            style={{ color: OHAENG_COLORS[element.jiOhaeng] }}
          >
            {element.ji}
          </span>
          <div className="text-[10px]" style={{ color: OHAENG_COLORS[element.jiOhaeng] }}>
            {OHAENG_KOREAN[element.jiOhaeng]}
          </div>
        </div>
      </div>

      {/* 십신/12운성 */}
      {element.sibsin && (
        <div className="text-center text-xs text-slate-300 mb-1">
          {element.sibsin.name}
        </div>
      )}
      {element.unseong && (
        <div className="text-center text-xs text-purple-300">
          {element.unseong.name}
        </div>
      )}

      {/* 상호작용 표시 */}
      {interactions.length > 0 && (
        <div className="mt-2 flex flex-wrap justify-center gap-1">
          {interactions.slice(0, 2).map((int, i) => (
            <span
              key={i}
              className={`
                text-[10px] px-1.5 py-0.5 rounded
                ${int.includes('충') || int.includes('형')
                  ? 'bg-red-500/30 text-red-300'
                  : 'bg-green-500/30 text-green-300'
                }
              `}
            >
              {int}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
}

// 에너지 게이지 컴포넌트
function EnergyGauge({ score, description }: { score: number; description: string }) {
  const getScoreColor = (score: number) => {
    if (score >= 70) return 'from-green-500 to-emerald-400';
    if (score >= 50) return 'from-yellow-500 to-amber-400';
    if (score >= 30) return 'from-orange-500 to-red-400';
    return 'from-red-600 to-red-400';
  };

  return (
    <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-purple-300">지금 이 순간의 에너지</span>
        <motion.span
          key={score}
          initial={{ scale: 1.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-2xl font-bold text-white"
        >
          {score}
        </motion.span>
      </div>

      {/* 게이지 바 */}
      <div className="h-3 bg-slate-700 rounded-full overflow-hidden mb-3">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className={`h-full bg-gradient-to-r ${getScoreColor(score)} rounded-full`}
        />
      </div>

      {/* 설명 */}
      <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
    </div>
  );
}

// 현재 시간 표시 컴포넌트
function CurrentTimeDisplay({
  currentTime,
  nextSiChange,
  siJinName,
  timeRange,
}: {
  currentTime: Date;
  nextSiChange: Date;
  siJinName: string;
  timeRange: string;
}) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const getTimeUntilChange = () => {
    const diff = nextSiChange.getTime() - currentTime.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours > 0) {
      return `${hours}시간 ${mins}분 후 시운 변경`;
    }
    return `${mins}분 후 시운 변경`;
  };

  return (
    <div className="text-center mb-6">
      <div className="text-3xl font-mono text-white mb-1">
        {formatTime(currentTime)}
      </div>
      <div className="text-sm text-purple-300">
        {siJinName} ({timeRange})
      </div>
      <div className="text-xs text-slate-500 mt-1">
        {getTimeUntilChange()}
      </div>
    </div>
  );
}

// 메인 컴포넌트
export default function RealtimeFortune({
  ilgan,
  userJiji,
  pillars,
}: RealtimeFortuneProps) {
  const [fortuneData, setFortuneData] = useState<RealtimeFortuneData | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // 1초마다 시간 업데이트
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 운세 데이터 계산 (분 단위로 업데이트)
  useEffect(() => {
    const data = getRealtimeFortuneData(ilgan, userJiji, currentTime);
    setFortuneData(data);
  }, [ilgan, userJiji, Math.floor(currentTime.getTime() / 60000)]);

  if (!fortuneData) {
    return (
      <div className="text-center text-slate-400 py-8">
        운세 데이터 로딩 중...
      </div>
    );
  }

  // 상호작용 텍스트 변환
  const getInteractionTexts = (interactions: SimpleInteraction[]) => {
    if (!interactions || interactions.length === 0) return [];
    return interactions.map(int => {
      if (int.type === 'chung') return '충';
      if (int.type === 'yukhap') return '육합';
      if (int.type === 'samhap') return '삼합';
      if (int.type === 'banghap') return '방합';
      return int.label;
    });
  };

  return (
    <section className="mb-10">
      <h2 className="text-lg font-semibold text-purple-300 mb-4 text-center">
        실시간 운세
      </h2>

      {/* 현재 시간 */}
      <CurrentTimeDisplay
        currentTime={currentTime}
        nextSiChange={fortuneData.nextSiChange}
        siJinName={getSiJinName(currentTime.getHours())}
        timeRange={getSiJinTimeRange(currentTime.getHours())}
      />

      {/* 에너지 점수 */}
      <div className="mb-6">
        <EnergyGauge
          score={fortuneData.energyScore}
          description={fortuneData.energyDescription}
        />
      </div>

      {/* 4운 카드 */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <FortuneCard
          label={`${currentTime.getFullYear()}년 세운`}
          element={fortuneData.sewoon}
          interactions={getInteractionTexts(fortuneData.interactions.sewoon)}
        />
        <FortuneCard
          label={`${currentTime.getMonth() + 1}월 월운`}
          element={fortuneData.wolwoon}
          interactions={getInteractionTexts(fortuneData.interactions.wolwoon)}
        />
        <FortuneCard
          label={`${currentTime.getDate()}일 일운`}
          element={fortuneData.ilwoon}
          interactions={getInteractionTexts(fortuneData.interactions.ilwoon)}
        />
        <FortuneCard
          label={`${getSiJinName(currentTime.getHours())} 시운`}
          element={fortuneData.siwoon}
          interactions={getInteractionTexts(fortuneData.interactions.siwoon)}
          isHighlighted
        />
      </div>

      {/* 범례 */}
      <div className="flex justify-center gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded bg-green-500/50" />
          <span>합 (좋음)</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded bg-red-500/50" />
          <span>충/형 (주의)</span>
        </div>
      </div>
    </section>
  );
}
