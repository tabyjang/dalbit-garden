'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  CELEBRITIES,
  CATEGORY_LABELS,
  CATEGORY_EMOJIS,
  getCelebritiesByCategory,
  type CelebrityData,
} from '@/lib/saju/celebrity';

// 카테고리 탭
const CATEGORIES = [
  { key: 'all', label: '전체', emoji: '✨' },
  { key: 'actor', label: '배우', emoji: '🎬' },
  { key: 'singer', label: '가수', emoji: '🎤' },
  { key: 'athlete', label: '운동선수', emoji: '🏆' },
  { key: 'business', label: '기업인', emoji: '💼' },
  { key: 'creator', label: '창작자', emoji: '🎨' },
];

// 프로필 카드 컴포넌트
function CelebrityCard({ celebrity }: { celebrity: CelebrityData }) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => router.push(`/celebrity/${celebrity.id}`)}
      className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 cursor-pointer hover:border-purple-500/50 transition-all"
    >
      {/* 프로필 이미지 placeholder */}
      <div className="w-20 h-20 mx-auto mb-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-3xl">
        {celebrity.gender === 'male' ? '👨' : '👩'}
      </div>

      {/* 이름 */}
      <h3 className="text-lg font-bold text-white text-center mb-1">
        {celebrity.name}
      </h3>

      {/* 영문 이름 */}
      {celebrity.nameEn && (
        <p className="text-xs text-slate-400 text-center mb-2">
          {celebrity.nameEn}
        </p>
      )}

      {/* 카테고리 뱃지 */}
      <div className="flex justify-center mb-2">
        <span className="px-2 py-1 bg-purple-900/30 text-purple-300 text-xs rounded-full">
          {CATEGORY_EMOJIS[celebrity.category]} {CATEGORY_LABELS[celebrity.category]}
        </span>
      </div>

      {/* 설명 */}
      <p className="text-sm text-slate-300 text-center line-clamp-2">
        {celebrity.description}
      </p>

      {/* 생년월일 */}
      <p className="text-xs text-slate-500 text-center mt-2">
        {celebrity.birthDate.year}. {celebrity.birthDate.month}. {celebrity.birthDate.day}
      </p>
    </motion.div>
  );
}

export default function CelebrityGalleryPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [hasSavedSaju, setHasSavedSaju] = useState(false);

  // 저장된 사주 확인
  useEffect(() => {
    const saved = sessionStorage.getItem('sajuResult');
    setHasSavedSaju(!!saved);
  }, []);

  // 필터링된 유명인 목록
  const filteredCelebrities = useMemo(() => {
    let result = getCelebritiesByCategory(selectedCategory);

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.nameEn?.toLowerCase().includes(query) ||
          c.description.toLowerCase().includes(query)
      );
    }

    return result;
  }, [selectedCategory, searchQuery]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* 헤더 */}
        <header className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-4xl mb-2"
          >
            ⭐
          </motion.div>
          <h1 className="text-2xl font-bold text-white mb-2">유명인 사주 갤러리</h1>
          <p className="text-purple-200 text-sm">
            유명인들의 사주를 살펴보고 내 사주와 비교해보세요
          </p>
        </header>

        {/* 검색 */}
        <div className="mb-6">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="이름으로 검색..."
            className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        {/* 카테고리 탭 */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                selectedCategory === cat.key
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
              }`}
            >
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>

        {/* 유명인 그리드 */}
        {filteredCelebrities.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
            {filteredCelebrities.map((celebrity, index) => (
              <motion.div
                key={celebrity.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <CelebrityCard celebrity={celebrity} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-slate-400">
            <span className="text-4xl mb-4 block">🔍</span>
            검색 결과가 없습니다
          </div>
        )}

        {/* 안내 */}
        {!hasSavedSaju && (
          <div className="mb-6 p-4 bg-purple-900/30 rounded-xl border border-purple-500/30">
            <p className="text-sm text-purple-200 text-center">
              💡 내 사주와 비교하려면 먼저{' '}
              <button
                onClick={() => router.push('/')}
                className="underline text-purple-300 hover:text-purple-100"
              >
                내 사주를 분석
              </button>
              해주세요
            </p>
          </div>
        )}

        {/* 뒤로가기 */}
        <button
          onClick={() => router.push('/')}
          className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
        >
          메인으로 돌아가기
        </button>

        {/* 푸터 */}
        <footer className="text-center mt-8 text-slate-500 text-xs">
          <p>유명인 정보는 공개된 자료 기준이며,</p>
          <p>출생 시간은 미상인 경우 12시로 설정되었습니다.</p>
        </footer>
      </div>
    </main>
  );
}
