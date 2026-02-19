'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

interface PersonData {
  name: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  gender: 'male' | 'female';
  birthRegion: string;
  isLunar: boolean;
  isYajasi: boolean;
  isHourUnknown: boolean;
}

const defaultPerson = (name: string, gender: 'male' | 'female'): PersonData => ({
  name,
  year: 1995,
  month: 1,
  day: 1,
  hour: 12,
  minute: 0,
  gender,
  birthRegion: '서울 부근',
  isLunar: false,
  isYajasi: false,
  isHourUnknown: false,
});

const regions = [
  '서울 부근', '부산 부근', '대구 부근', '인천 부근', '대전 부근',
  '광주 부근', '전주 부근', '춘천 부근', '제주 부근', '목포 부근',
  '강릉 부근', '포항 부근', '경주 부근', '중국 연길'
];

// 개인 입력 폼 컴포넌트
function PersonForm({
  person,
  setPerson,
  label,
  color,
}: {
  person: PersonData;
  setPerson: (p: PersonData) => void;
  label: string;
  color: string;
}) {
  const currentYear = new Date().getFullYear();

  return (
    <div className={`p-4 rounded-xl border ${color}`}>
      <h3 className="text-lg font-semibold text-white mb-4">{label}</h3>

      {/* 이름 */}
      <div className="mb-3">
        <label className="block text-sm text-slate-400 mb-1">이름</label>
        <input
          type="text"
          value={person.name}
          onChange={(e) => setPerson({ ...person, name: e.target.value })}
          placeholder="이름 입력"
          className="w-full px-3 py-2 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
        />
      </div>

      {/* 성별 */}
      <div className="mb-3">
        <label className="block text-sm text-slate-400 mb-1">성별</label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPerson({ ...person, gender: 'male' })}
            className={`flex-1 py-2 rounded-lg transition-colors ${
              person.gender === 'male'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            남성
          </button>
          <button
            type="button"
            onClick={() => setPerson({ ...person, gender: 'female' })}
            className={`flex-1 py-2 rounded-lg transition-colors ${
              person.gender === 'female'
                ? 'bg-pink-600 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            여성
          </button>
        </div>
      </div>

      {/* 생년월일 */}
      <div className="mb-3">
        <label className="block text-sm text-slate-400 mb-1">생년월일</label>
        <div className="grid grid-cols-3 gap-2">
          <select
            value={person.year}
            onChange={(e) => setPerson({ ...person, year: parseInt(e.target.value) })}
            className="px-2 py-2 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
          >
            {Array.from({ length: 111 }, (_, i) => currentYear - 80 + i).map((y) => (
              <option key={y} value={y}>{y}년</option>
            ))}
          </select>
          <select
            value={person.month}
            onChange={(e) => setPerson({ ...person, month: parseInt(e.target.value) })}
            className="px-2 py-2 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>{m}월</option>
            ))}
          </select>
          <select
            value={person.day}
            onChange={(e) => setPerson({ ...person, day: parseInt(e.target.value) })}
            className="px-2 py-2 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
          >
            {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>{d}일</option>
            ))}
          </select>
        </div>
      </div>

      {/* 시간 */}
      <div className="mb-3">
        <label className="block text-sm text-slate-400 mb-1">태어난 시간</label>
        <div className="flex gap-2 items-center">
          <select
            value={person.hour}
            onChange={(e) => setPerson({ ...person, hour: parseInt(e.target.value) })}
            disabled={person.isHourUnknown}
            className="flex-1 px-2 py-2 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500 disabled:opacity-50"
          >
            {Array.from({ length: 24 }, (_, i) => i).map((h) => (
              <option key={h} value={h}>{h}시</option>
            ))}
          </select>
          <select
            value={person.minute}
            onChange={(e) => setPerson({ ...person, minute: parseInt(e.target.value) })}
            disabled={person.isHourUnknown}
            className="flex-1 px-2 py-2 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500 disabled:opacity-50"
          >
            {Array.from({ length: 60 }, (_, i) => i).map((m) => (
              <option key={m} value={m}>{m}분</option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 mt-2 cursor-pointer">
          <input
            type="checkbox"
            checked={person.isHourUnknown}
            onChange={(e) => setPerson({ ...person, isHourUnknown: e.target.checked })}
            className="rounded border-slate-600 bg-slate-800"
          />
          <span className="text-xs text-slate-400">시간을 모릅니다</span>
        </label>
      </div>

      {/* 출생지역 */}
      <div className="mb-3">
        <label className="block text-sm text-slate-400 mb-1">출생지역</label>
        <select
          value={person.birthRegion}
          onChange={(e) => setPerson({ ...person, birthRegion: e.target.value })}
          className="w-full px-2 py-2 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
        >
          {regions.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      {/* 옵션 */}
      <div className="flex gap-4 text-xs text-slate-400">
        <label className="flex items-center gap-1 cursor-pointer">
          <input
            type="checkbox"
            checked={person.isLunar}
            onChange={(e) => setPerson({ ...person, isLunar: e.target.checked })}
            className="rounded border-slate-600 bg-slate-800"
          />
          음력
        </label>
        <label className="flex items-center gap-1 cursor-pointer">
          <input
            type="checkbox"
            checked={person.isYajasi}
            onChange={(e) => setPerson({ ...person, isYajasi: e.target.checked })}
            className="rounded border-slate-600 bg-slate-800"
          />
          야자시
        </label>
      </div>
    </div>
  );
}

export default function CompatibilityPage() {
  const router = useRouter();
  const [personA, setPersonA] = useState<PersonData>(defaultPerson('', 'male'));
  const [personB, setPersonB] = useState<PersonData>(defaultPerson('', 'female'));
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // 두 사람의 사주 계산
      const [resA, resB] = await Promise.all([
        fetch('/api/saju', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(personA),
        }),
        fetch('/api/saju', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(personB),
        }),
      ]);

      const dataA = await resA.json();
      const dataB = await resB.json();

      if (!dataA.success || !dataB.success) {
        throw new Error(dataA.error || dataB.error || '사주 계산 실패');
      }

      // sessionStorage에 데이터 저장
      sessionStorage.setItem('compatibilityPersonA', JSON.stringify({
        ...dataA.data,
        name: personA.name || '나',
      }));
      sessionStorage.setItem('compatibilityPersonB', JSON.stringify({
        ...dataB.data,
        name: personB.name || '상대',
      }));

      // 결과 페이지로 이동
      router.push('/compatibility/result');
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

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
            💑
          </motion.div>
          <h1 className="text-2xl font-bold text-white mb-2">궁합 분석</h1>
          <p className="text-purple-200 text-sm">
            두 사람의 사주를 비교하여 궁합을 분석합니다
          </p>
        </header>

        {/* 입력 폼 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <PersonForm
              person={personA}
              setPerson={setPersonA}
              label="나의 정보"
              color="bg-blue-900/20 border-blue-500/30"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <PersonForm
              person={personB}
              setPerson={setPersonB}
              label="상대방 정보"
              color="bg-pink-900/20 border-pink-500/30"
            />
          </motion.div>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-4 p-3 bg-red-900/30 border border-red-500/50 rounded-lg text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* 분석 버튼 */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleAnalyze}
          disabled={isLoading}
          className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold rounded-xl shadow-lg shadow-purple-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-spin">⏳</span>
              분석 중...
            </span>
          ) : (
            '궁합 분석하기'
          )}
        </motion.button>

        {/* 뒤로가기 */}
        <button
          onClick={() => router.push('/')}
          className="w-full mt-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
        >
          메인으로 돌아가기
        </button>

        {/* 안내 */}
        <p className="mt-6 text-center text-xs text-slate-500">
          궁합 분석은 재미와 참고용으로만 활용해 주세요.
        </p>
      </div>
    </main>
  );
}
