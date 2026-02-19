'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Cell,
} from 'recharts';
import { OHAENG_COLORS, OHAENG_KOREAN } from '@/types/saju';
import type { PillarData } from '@/types/saju';

interface OhaengBalanceProps {
  pillars: {
    year: PillarData;
    month: PillarData;
    day: PillarData;
    hour: PillarData;
  };
}

// 오행별 보완 추천
const OHAENG_RECOMMENDATIONS: Record<string, {
  colors: string[];
  directions: string;
  foods: string[];
  activities: string[];
}> = {
  wood: {
    colors: ['초록색', '청색'],
    directions: '동쪽',
    foods: ['신맛 음식', '녹색 채소', '나물'],
    activities: ['산책', '등산', '원예'],
  },
  fire: {
    colors: ['빨간색', '보라색', '분홍색'],
    directions: '남쪽',
    foods: ['쓴맛 음식', '붉은 과일', '고추'],
    activities: ['운동', '열정적인 활동', '창작'],
  },
  earth: {
    colors: ['노란색', '갈색', '베이지'],
    directions: '중앙',
    foods: ['단맛 음식', '곡류', '감자'],
    activities: ['명상', '안정적인 일상', '요리'],
  },
  metal: {
    colors: ['흰색', '은색', '금색'],
    directions: '서쪽',
    foods: ['매운맛 음식', '흰 채소', '무'],
    activities: ['호흡 운동', '악기 연주', '정리정돈'],
  },
  water: {
    colors: ['검정색', '남색', '파란색'],
    directions: '북쪽',
    foods: ['짠맛 음식', '해산물', '검은콩'],
    activities: ['수영', '독서', '명상'],
  },
};

// 오행 순서 (상생 순서)
const OHAENG_ORDER: Array<keyof typeof OHAENG_COLORS> = ['wood', 'fire', 'earth', 'metal', 'water'];

export default function OhaengBalance({ pillars }: OhaengBalanceProps) {
  // 오행 카운트 계산
  const ohaengData = useMemo(() => {
    const counts: Record<string, number> = {
      wood: 0, fire: 0, earth: 0, metal: 0, water: 0,
    };

    // 4주의 천간/지지 오행 카운트
    [pillars.year, pillars.month, pillars.day, pillars.hour].forEach(p => {
      if (p.cheonGan.ohaeng) counts[p.cheonGan.ohaeng]++;
      if (p.jiJi.ohaeng) counts[p.jiJi.ohaeng]++;
    });

    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    const average = total / 5;

    // 레이더 차트용 데이터
    const radarData = OHAENG_ORDER.map(ohaeng => ({
      ohaeng,
      name: OHAENG_KOREAN[ohaeng],
      value: counts[ohaeng],
      percentage: total > 0 ? (counts[ohaeng] / total) * 100 : 0,
      fullMark: Math.max(...Object.values(counts), 3),
    }));

    // 바 차트용 데이터
    const barData = OHAENG_ORDER.map(ohaeng => ({
      ohaeng,
      name: OHAENG_KOREAN[ohaeng],
      value: counts[ohaeng],
      color: OHAENG_COLORS[ohaeng],
    }));

    // 과다/부족 분석
    const excess = OHAENG_ORDER.filter(o => counts[o] > average + 0.5);
    const deficient = OHAENG_ORDER.filter(o => counts[o] < average - 0.5 || counts[o] === 0);

    // 가장 강한/약한 오행
    const maxOhaeng = OHAENG_ORDER.reduce((a, b) => counts[a] > counts[b] ? a : b);
    const minOhaeng = OHAENG_ORDER.reduce((a, b) => counts[a] < counts[b] ? a : b);

    return {
      counts,
      total,
      average,
      radarData,
      barData,
      excess,
      deficient,
      maxOhaeng,
      minOhaeng,
    };
  }, [pillars]);

  // 보완 추천 (가장 부족한 오행 기준)
  const recommendation = OHAENG_RECOMMENDATIONS[ohaengData.minOhaeng];

  return (
    <section className="mb-10">
      <h2 className="text-lg font-semibold text-purple-300 mb-4 text-center">
        오행 밸런스
      </h2>

      {/* 레이더 차트 */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50 mb-4"
      >
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={ohaengData.radarData} cx="50%" cy="50%" outerRadius="70%">
              <PolarGrid stroke="#4a5568" />
              <PolarAngleAxis
                dataKey="name"
                tick={{ fill: '#a0aec0', fontSize: 12 }}
              />
              <Radar
                name="오행"
                dataKey="value"
                stroke="#8b5cf6"
                fill="#8b5cf6"
                fillOpacity={0.4}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* 바 차트 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.1 }}
        className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50 mb-4"
      >
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ohaengData.barData} layout="vertical">
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fill: '#a0aec0', fontSize: 12 }}
                width={50}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {ohaengData.barData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* 오행 카운트 표시 */}
        <div className="flex justify-center gap-4 mt-3 flex-wrap">
          {ohaengData.barData.map(item => (
            <div key={item.ohaeng} className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-xs text-slate-300">
                {item.name}: {item.value}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* 분석 결과 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2 }}
        className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50 mb-4"
      >
        <h3 className="text-sm font-medium text-purple-300 mb-3">밸런스 분석</h3>

        <div className="space-y-3">
          {/* 강한 오행 */}
          <div className="flex items-start gap-3">
            <div className="w-20 text-xs text-slate-400 shrink-0">강한 기운</div>
            <div className="flex flex-wrap gap-2">
              {ohaengData.excess.length > 0 ? (
                ohaengData.excess.map(o => (
                  <span
                    key={o}
                    className="px-2 py-1 rounded text-xs font-medium"
                    style={{
                      backgroundColor: `${OHAENG_COLORS[o]}33`,
                      color: OHAENG_COLORS[o],
                    }}
                  >
                    {OHAENG_KOREAN[o]} ({ohaengData.counts[o]})
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">균형 상태</span>
              )}
            </div>
          </div>

          {/* 약한 오행 */}
          <div className="flex items-start gap-3">
            <div className="w-20 text-xs text-slate-400 shrink-0">약한 기운</div>
            <div className="flex flex-wrap gap-2">
              {ohaengData.deficient.length > 0 ? (
                ohaengData.deficient.map(o => (
                  <span
                    key={o}
                    className="px-2 py-1 rounded text-xs font-medium border"
                    style={{
                      borderColor: OHAENG_COLORS[o],
                      color: OHAENG_COLORS[o],
                    }}
                  >
                    {OHAENG_KOREAN[o]} ({ohaengData.counts[o]})
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">균형 상태</span>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* 보완 추천 */}
      {ohaengData.deficient.length > 0 && recommendation && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-r from-purple-900/30 to-pink-900/30 rounded-xl p-4 border border-purple-500/20"
        >
          <h3 className="text-sm font-medium text-purple-300 mb-3">
            {OHAENG_KOREAN[ohaengData.minOhaeng]} 보완 추천
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <div className="text-slate-400 mb-1">추천 색상</div>
              <div className="text-slate-200">{recommendation.colors.join(', ')}</div>
            </div>
            <div>
              <div className="text-slate-400 mb-1">행운의 방향</div>
              <div className="text-slate-200">{recommendation.directions}</div>
            </div>
            <div>
              <div className="text-slate-400 mb-1">추천 음식</div>
              <div className="text-slate-200">{recommendation.foods.slice(0, 2).join(', ')}</div>
            </div>
            <div>
              <div className="text-slate-400 mb-1">추천 활동</div>
              <div className="text-slate-200">{recommendation.activities.slice(0, 2).join(', ')}</div>
            </div>
          </div>
        </motion.div>
      )}
    </section>
  );
}
