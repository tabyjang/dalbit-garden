'use client';

import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { OHAENG_COLORS, OHAENG_KOREAN } from '@/types/saju';
import type { DaewoonData } from '@/types/saju';

interface DaewoonTimelineProps {
  daewoon: DaewoonData[];
  currentAge: number;
  daewoonDirection: 'sunhaeng' | 'yeokhaeng';
}

interface DaewoonModalProps {
  daewoon: DaewoonData;
  onClose: () => void;
}

// 대운 상세 모달
function DaewoonModal({ daewoon, onClose }: DaewoonModalProps) {
  // ESC 키로 닫기
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-slate-800 border border-purple-500/30 rounded-2xl p-6 max-w-sm w-full mx-4 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white">
            {daewoon.age}세 대운
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 대운 간지 */}
        <div className="flex justify-center gap-4 mb-6">
          <div className="text-center">
            <span className="text-xs text-slate-400 block mb-1">천간</span>
            <span
              className="text-4xl font-bold"
              style={{ color: OHAENG_COLORS[daewoon.cheonGan.ohaeng] }}
            >
              {daewoon.cheonGan.char}
            </span>
            <span
              className="text-sm block mt-1"
              style={{ color: OHAENG_COLORS[daewoon.cheonGan.ohaeng] }}
            >
              {OHAENG_KOREAN[daewoon.cheonGan.ohaeng]}
            </span>
          </div>
          <div className="text-center">
            <span className="text-xs text-slate-400 block mb-1">지지</span>
            <span
              className="text-4xl font-bold"
              style={{ color: OHAENG_COLORS[daewoon.jiJi.ohaeng] }}
            >
              {daewoon.jiJi.char}
            </span>
            <span
              className="text-sm block mt-1"
              style={{ color: OHAENG_COLORS[daewoon.jiJi.ohaeng] }}
            >
              {OHAENG_KOREAN[daewoon.jiJi.ohaeng]}
            </span>
          </div>
        </div>

        {/* 십신 정보 */}
        <div className="bg-slate-900/50 rounded-lg p-4 mb-4">
          <h4 className="text-sm font-medium text-purple-300 mb-2">십신</h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-slate-400">천간: </span>
              <span className="text-white">{daewoon.cheonGan.sibsin.name}</span>
              <span className="text-slate-500 ml-1">({daewoon.cheonGan.sibsin.hanja})</span>
            </div>
            <div>
              <span className="text-slate-400">지지: </span>
              <span className="text-white">{daewoon.jiJi.sibsin.name}</span>
              <span className="text-slate-500 ml-1">({daewoon.jiJi.sibsin.hanja})</span>
            </div>
          </div>
        </div>

        {/* 12운성 */}
        <div className="bg-slate-900/50 rounded-lg p-4 mb-4">
          <h4 className="text-sm font-medium text-purple-300 mb-2">12운성</h4>
          <div className="text-sm">
            <span className="text-white">{daewoon.jiJi.unseong.name}</span>
            <span className="text-slate-500 ml-1">({daewoon.jiJi.unseong.hanja})</span>
          </div>
        </div>

        {/* 지장간 */}
        <div className="bg-slate-900/50 rounded-lg p-4 mb-6">
          <h4 className="text-sm font-medium text-purple-300 mb-2">지장간</h4>
          <div className="flex gap-3">
            {daewoon.jiJi.jijanggan.map((jj, i) => (
              <div key={i} className="text-center">
                <span
                  className="text-lg font-bold"
                  style={{ color: OHAENG_COLORS[jj.ohaeng] }}
                >
                  {jj.char}
                </span>
                <span className="text-xs text-slate-400 block">
                  {jj.sibsin.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 기간 안내 */}
        <div className="text-center text-sm text-slate-400">
          {daewoon.age}세 ~ {daewoon.age + 9}세 (10년간)
        </div>
      </motion.div>
    </motion.div>
  );
}

// 대운 카드 컴포넌트
function DaewoonCard({
  daewoon,
  isActive,
  isPast,
  onClick,
}: {
  daewoon: DaewoonData;
  isActive: boolean;
  isPast: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`
        relative flex flex-col items-center p-3 rounded-xl min-w-[72px]
        transition-all duration-300 cursor-pointer
        ${isActive
          ? 'bg-purple-600/40 border-2 border-purple-400 shadow-lg shadow-purple-500/30'
          : isPast
            ? 'bg-slate-800/30 border border-slate-700/30 opacity-60'
            : 'bg-slate-800/50 border border-slate-600/50 hover:border-purple-500/50'
        }
      `}
    >
      {/* 현재 대운 빛나는 효과 */}
      {isActive && (
        <motion.div
          className="absolute inset-0 rounded-xl bg-purple-400/20"
          animate={{
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}

      {/* 나이 */}
      <span className={`text-xs mb-1 ${isActive ? 'text-purple-200' : 'text-slate-400'}`}>
        {daewoon.age}세
      </span>

      {/* 천간 */}
      <span
        className="text-xl font-bold relative z-10"
        style={{ color: OHAENG_COLORS[daewoon.cheonGan.ohaeng] }}
      >
        {daewoon.cheonGan.char}
      </span>

      {/* 지지 */}
      <span
        className="text-xl font-bold relative z-10"
        style={{ color: OHAENG_COLORS[daewoon.jiJi.ohaeng] }}
      >
        {daewoon.jiJi.char}
      </span>

      {/* 현재 표시 */}
      {isActive && (
        <span className="text-[10px] text-purple-300 mt-1">현재</span>
      )}
    </motion.button>
  );
}

// 메인 타임라인 컴포넌트
export default function DaewoonTimeline({
  daewoon,
  currentAge,
  daewoonDirection,
}: DaewoonTimelineProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selectedDaewoon, setSelectedDaewoon] = useState<DaewoonData | null>(null);

  // 현재 대운 인덱스 찾기
  const currentDaewoonIndex = daewoon.findIndex((dw, i) => {
    const nextAge = daewoon[i + 1]?.age || 999;
    return currentAge >= dw.age && currentAge < nextAge;
  });

  // 현재 대운으로 자동 스크롤
  useEffect(() => {
    if (scrollRef.current && currentDaewoonIndex >= 0) {
      const container = scrollRef.current;
      const cardWidth = 84; // min-w-[72px] + gap
      const scrollPosition = currentDaewoonIndex * cardWidth - container.clientWidth / 2 + cardWidth / 2;

      container.scrollTo({
        left: Math.max(0, scrollPosition),
        behavior: 'smooth',
      });
    }
  }, [currentDaewoonIndex]);

  if (!daewoon || daewoon.length === 0) {
    return (
      <div className="text-center text-slate-400 py-8">
        대운 정보가 없습니다.
      </div>
    );
  }

  return (
    <section className="mb-10">
      {/* 헤더 */}
      <div className="text-center mb-4">
        <h2 className="text-lg font-semibold text-purple-300">
          대운 ({daewoonDirection === 'sunhaeng' ? '순행' : '역행'})
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          현재 나이: <span className="text-purple-300 font-medium">{currentAge}세</span>
          {currentDaewoonIndex >= 0 && (
            <span className="ml-2">
              ({daewoon[currentDaewoonIndex].age}세 대운 진행 중)
            </span>
          )}
        </p>
      </div>

      {/* 타임라인 */}
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto pb-4 px-2 scroll-smooth snap-x snap-mandatory"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(139, 92, 246, 0.3) transparent',
        }}
      >
        {daewoon.map((dw, index) => {
          const isActive = index === currentDaewoonIndex;
          const isPast = currentDaewoonIndex >= 0 && index < currentDaewoonIndex;

          return (
            <div key={index} className="snap-center">
              <DaewoonCard
                daewoon={dw}
                isActive={isActive}
                isPast={isPast}
                onClick={() => setSelectedDaewoon(dw)}
              />
            </div>
          );
        })}
      </div>

      {/* 범례 */}
      <div className="flex justify-center gap-6 mt-4 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-slate-700/50 opacity-60" />
          <span>지난 대운</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-purple-500/50 border border-purple-400" />
          <span>현재 대운</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-slate-700/50" />
          <span>미래 대운</span>
        </div>
      </div>

      {/* 상세 모달 */}
      <AnimatePresence>
        {selectedDaewoon && (
          <DaewoonModal
            daewoon={selectedDaewoon}
            onClose={() => setSelectedDaewoon(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
