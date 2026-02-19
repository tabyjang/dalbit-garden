'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { analyzeGeokguk, getStrengthLabel } from '@/lib/saju/geokguk/analyzer';
import { geokgukDescriptions } from '@/lib/saju/geokguk/descriptions';
import type { PillarData } from '@/types/saju';

interface GeokgukAnalysisProps {
  pillars: {
    year: PillarData;
    month: PillarData;
    day: PillarData;
    hour: PillarData;
  };
}

// 강도 색상
const strengthColors = {
  strong: { bg: 'bg-green-900/30', border: 'border-green-500/50', text: 'text-green-400' },
  medium: { bg: 'bg-yellow-900/30', border: 'border-yellow-500/50', text: 'text-yellow-400' },
  weak: { bg: 'bg-red-900/30', border: 'border-red-500/50', text: 'text-red-400' },
};

export default function GeokgukAnalysis({ pillars }: GeokgukAnalysisProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // 격국 분석
  const geokgukResult = useMemo(() => {
    return analyzeGeokguk(pillars);
  }, [pillars]);

  // 격국 설명 데이터
  const description = useMemo(() => {
    return geokgukDescriptions[geokgukResult.geokguk];
  }, [geokgukResult.geokguk]);

  const strengthStyle = strengthColors[geokgukResult.strength];

  return (
    <section className="mb-10">
      <h2 className="text-lg font-semibold text-purple-300 mb-4 text-center">
        격국 분석
      </h2>

      {/* 격국 카드 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="bg-slate-800/30 rounded-xl p-5 border border-slate-700/50"
      >
        {/* 헤더: 격국 이름 + 강도 */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-white">
              {geokgukResult.displayName}
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              {geokgukResult.type === 'naegyeok' ? '내격' : '외격'}
            </p>
          </div>

          {/* 강도 뱃지 */}
          <div className={`px-3 py-1 rounded-full ${strengthStyle.bg} border ${strengthStyle.border}`}>
            <span className={`text-sm font-medium ${strengthStyle.text}`}>
              {getStrengthLabel(geokgukResult.strength)}
            </span>
          </div>
        </div>

        {/* 판단 근거 */}
        <div className="text-sm text-slate-300 mb-4 p-3 bg-slate-900/30 rounded-lg">
          {geokgukResult.basis}
        </div>

        {/* 파격 경고 */}
        {geokgukResult.isPagyeok && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-4 p-3 bg-orange-900/30 border border-orange-500/50 rounded-lg"
          >
            <div className="flex items-center gap-2">
              <span className="text-orange-400 text-lg">⚠️</span>
              <div>
                <span className="text-orange-300 font-medium">파격 가능성</span>
                {geokgukResult.pagyeokReason && (
                  <p className="text-sm text-orange-300/70 mt-1">
                    {geokgukResult.pagyeokReason}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* 격국 설명 (있을 경우) */}
        {description && (
          <>
            {/* 핵심 타이틀 */}
            <div className="mb-4">
              <div className="text-purple-300 font-medium mb-2">
                {description.title}
              </div>
              <div className="flex flex-wrap gap-2">
                {description.keywords.map((keyword, i) => (
                  <span
                    key={i}
                    className="px-2 py-1 text-xs bg-purple-900/30 text-purple-300 rounded-full border border-purple-500/30"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>

            {/* 사회적 역할 */}
            <div className="mb-4 p-3 bg-gradient-to-r from-purple-900/20 to-pink-900/20 rounded-lg border border-purple-500/20">
              <div className="text-xs text-slate-400 mb-1">사회적 역할</div>
              <p className="text-sm text-slate-200">{description.socialRole}</p>
            </div>

            {/* 상세보기 토글 */}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-full py-2 text-purple-300 text-sm hover:text-purple-200 transition-colors flex items-center justify-center gap-1"
            >
              {isExpanded ? '접기' : '상세 설명 보기'}
              <motion.span
                animate={{ rotate: isExpanded ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                ▼
              </motion.span>
            </button>

            {/* 상세 설명 (접기/펼치기) */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="pt-4 space-y-4">
                    {/* 설명 텍스트 */}
                    <div>
                      <div className="text-xs text-slate-400 mb-2">격국 설명</div>
                      <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                        {description.description}
                      </p>
                    </div>

                    {/* 장점 / 단점 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* 장점 */}
                      <div className="p-3 bg-green-900/20 rounded-lg border border-green-500/20">
                        <div className="text-xs text-green-400 mb-2 font-medium">장점</div>
                        <ul className="space-y-1">
                          {description.characteristics.pros.slice(0, 4).map((pro, i) => (
                            <li key={i} className="text-xs text-slate-300 flex items-start gap-1">
                              <span className="text-green-400 mt-0.5">✓</span>
                              {pro}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* 단점 */}
                      <div className="p-3 bg-red-900/20 rounded-lg border border-red-500/20">
                        <div className="text-xs text-red-400 mb-2 font-medium">주의점</div>
                        <ul className="space-y-1">
                          {description.characteristics.cons.slice(0, 4).map((con, i) => (
                            <li key={i} className="text-xs text-slate-300 flex items-start gap-1">
                              <span className="text-red-400 mt-0.5">!</span>
                              {con}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* 적합한 직업 */}
                    <div>
                      <div className="text-xs text-slate-400 mb-2">적합한 분야</div>
                      <div className="flex flex-wrap gap-2">
                        {description.suitableJobs.slice(0, 6).map((job, i) => (
                          <span
                            key={i}
                            className="px-2 py-1 text-xs bg-slate-700/50 text-slate-300 rounded border border-slate-600/50"
                          >
                            {job}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* 조언 */}
                    <div className="p-4 bg-gradient-to-r from-purple-900/30 to-pink-900/30 rounded-lg border border-purple-500/30">
                      <div className="text-xs text-purple-300 mb-2 font-medium">조언</div>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        {description.advice}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}

        {/* 격국 설명이 없을 경우 */}
        {!description && (
          <div className="text-center text-slate-400 py-4">
            격국 상세 설명을 준비 중입니다.
          </div>
        )}
      </motion.div>
    </section>
  );
}
