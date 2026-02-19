'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ReportData, ReportChapter } from '@/lib/report-generator';

interface ReportViewerProps {
  report: ReportData;
  onClose?: () => void;
}

// 페이지 넘김 애니메이션 variants
const pageVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? '100%' : '-100%',
    opacity: 0,
    rotateY: direction > 0 ? -15 : 15,
  }),
  center: {
    x: 0,
    opacity: 1,
    rotateY: 0,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? '100%' : '-100%',
    opacity: 0,
    rotateY: direction < 0 ? -15 : 15,
  }),
};

const pageTransition = {
  type: 'tween' as const,
  duration: 0.5,
  ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
};

// 챕터 네비게이션 도트
function ChapterDots({
  total,
  current,
  onChange,
}: {
  total: number;
  current: number;
  onChange: (index: number) => void;
}) {
  return (
    <div className="flex justify-center gap-2 py-4">
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          onClick={() => onChange(i)}
          className={`
            w-2.5 h-2.5 rounded-full transition-all duration-300
            ${i === current
              ? 'bg-purple-400 scale-125'
              : 'bg-slate-600 hover:bg-slate-500'
            }
          `}
          aria-label={`챕터 ${i + 1}`}
        />
      ))}
    </div>
  );
}

// 챕터 페이지 컴포넌트
function ChapterPage({ chapter }: { chapter: ReportChapter }) {
  return (
    <div className="min-h-[60vh] flex flex-col">
      {/* 챕터 헤더 */}
      <div className="text-center mb-6">
        <div className="text-purple-400 text-sm mb-1">
          Chapter {chapter.id}
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">
          {chapter.title}
        </h2>
        <p className="text-purple-300 text-sm">
          {chapter.subtitle}
        </p>
      </div>

      {/* 하이라이트 */}
      {chapter.highlight && (
        <div className="bg-purple-600/20 border border-purple-500/30 rounded-lg p-3 mb-6 text-center">
          <span className="text-purple-200 font-medium">
            {chapter.highlight}
          </span>
        </div>
      )}

      {/* 본문 */}
      <div className="flex-1 space-y-3">
        {chapter.content.map((line, i) => {
          // 섹션 타이틀 스타일링
          if (line.startsWith('【') && line.endsWith('】')) {
            return (
              <h3 key={i} className="text-purple-300 font-semibold mt-4 mb-2">
                {line}
              </h3>
            );
          }
          // 빈 줄
          if (line === '') {
            return <div key={i} className="h-2" />;
          }
          // 불릿 포인트
          if (line.startsWith('•')) {
            return (
              <p key={i} className="text-slate-300 text-sm pl-4">
                {line}
              </p>
            );
          }
          // 일반 텍스트
          return (
            <p key={i} className="text-slate-200 text-sm leading-relaxed">
              {line}
            </p>
          );
        })}
      </div>

      {/* 조언 */}
      {chapter.advice && (
        <div className="mt-6 p-4 bg-gradient-to-r from-purple-900/30 to-pink-900/30 rounded-lg border border-purple-500/20">
          <div className="text-xs text-purple-400 mb-1">TIP</div>
          <p className="text-slate-300 text-sm italic">
            {chapter.advice}
          </p>
        </div>
      )}
    </div>
  );
}

// 메인 리포트 뷰어
export default function ReportViewer({ report, onClose }: ReportViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  const chapters = report.chapters;
  const currentChapter = chapters[currentIndex];

  const goToChapter = useCallback((index: number) => {
    if (index < 0 || index >= chapters.length) return;
    setDirection(index > currentIndex ? 1 : -1);
    setCurrentIndex(index);
  }, [currentIndex, chapters.length]);

  const goNext = useCallback(() => {
    if (currentIndex < chapters.length - 1) {
      goToChapter(currentIndex + 1);
    }
  }, [currentIndex, chapters.length, goToChapter]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      goToChapter(currentIndex - 1);
    }
  }, [currentIndex, goToChapter]);

  // 스와이프 핸들링
  const handleDragEnd = (_: unknown, info: { offset: { x: number }; velocity: { x: number } }) => {
    const swipeThreshold = 50;
    const velocityThreshold = 500;

    if (info.offset.x > swipeThreshold || info.velocity.x > velocityThreshold) {
      goPrev();
    } else if (info.offset.x < -swipeThreshold || info.velocity.x < -velocityThreshold) {
      goNext();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-sm overflow-hidden">
      <div className="h-full flex flex-col max-w-2xl mx-auto">
        {/* 헤더 */}
        <header className="flex items-center justify-between p-4 border-b border-slate-700/50">
          <div>
            <h1 className="text-lg font-bold text-white">
              {report.name ? `${report.name}님의 사주 리포트` : '사주 리포트'}
            </h1>
            <p className="text-xs text-slate-400">{report.birthInfo}</p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white transition-colors"
              aria-label="닫기"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </header>

        {/* 챕터 도트 */}
        <ChapterDots
          total={chapters.length}
          current={currentIndex}
          onChange={goToChapter}
        />

        {/* 페이지 콘텐츠 */}
        <div className="flex-1 overflow-hidden relative px-4">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentIndex}
              custom={direction}
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={pageTransition}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={handleDragEnd}
              className="h-full overflow-y-auto pb-8 cursor-grab active:cursor-grabbing"
              style={{ perspective: 1000 }}
            >
              <ChapterPage chapter={currentChapter} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 하단 네비게이션 */}
        <footer className="p-4 border-t border-slate-700/50">
          <div className="flex items-center justify-between">
            <button
              onClick={goPrev}
              disabled={currentIndex === 0}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-lg transition-all
                ${currentIndex === 0
                  ? 'text-slate-600 cursor-not-allowed'
                  : 'text-purple-300 hover:bg-purple-600/20'
                }
              `}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              이전
            </button>

            <span className="text-slate-400 text-sm">
              {currentIndex + 1} / {chapters.length}
            </span>

            <button
              onClick={goNext}
              disabled={currentIndex === chapters.length - 1}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-lg transition-all
                ${currentIndex === chapters.length - 1
                  ? 'text-slate-600 cursor-not-allowed'
                  : 'text-purple-300 hover:bg-purple-600/20'
                }
              `}
            >
              다음
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
