'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

interface BirthLocation {
  name: string;
  offsetMinutes: number;
}

export default function SajuInputForm() {
  const router = useRouter();
  const [locations, setLocations] = useState<BirthLocation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    year: new Date().getFullYear() - 30,
    month: 1,
    day: 1,
    hour: 12,
    minute: 0,
    gender: 'male' as 'male' | 'female',
    birthRegion: '서울',
    isLunar: false,
    isYajasi: false,
    isHourUnknown: false,
  });

  useEffect(() => {
    fetch('/api/saju')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setLocations(data.data);
        }
      })
      .catch(err => {
        console.error('지역 목록 로드 실패:', err);
      });
  }, []);

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month, 0).getDate();
  };

  const daysInMonth = getDaysInMonth(formData.year, formData.month);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/saju', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!result.success) {
        setError(result.error || '사주 계산에 실패했습니다.');
        setIsLoading(false);
        return;
      }

      sessionStorage.setItem('sajuResult', JSON.stringify(result.data));
      sessionStorage.setItem('sajuInput', JSON.stringify(formData));
      router.push('/result');
    } catch (err) {
      console.error('요청 오류:', err);
      setError('서버와 통신 중 오류가 발생했습니다.');
      setIsLoading(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      onSubmit={handleSubmit}
      className="space-y-5 bg-slate-800/40 backdrop-blur-sm p-6 md:p-8 rounded-2xl border border-purple-500/20"
    >
      {/* 이름 */}
      <div>
        <label className="block text-purple-200 text-sm mb-2">
          이름 (선택)
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={e => setFormData({ ...formData, name: e.target.value })}
          placeholder="이름을 입력하세요"
          className="w-full px-4 py-3 bg-slate-900/50 border border-purple-500/30 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-400 transition-colors"
        />
      </div>

      {/* 성별 */}
      <div>
        <label className="block text-purple-200 text-sm mb-2">
          성별 <span className="text-pink-400">*</span>
        </label>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setFormData({ ...formData, gender: 'male' })}
            className={`flex-1 py-3 rounded-lg border transition-all font-medium ${
              formData.gender === 'male'
                ? 'bg-blue-600/80 border-blue-400 text-white'
                : 'bg-slate-900/50 border-purple-500/30 text-slate-400 hover:border-purple-400'
            }`}
          >
            남성
          </button>
          <button
            type="button"
            onClick={() => setFormData({ ...formData, gender: 'female' })}
            className={`flex-1 py-3 rounded-lg border transition-all font-medium ${
              formData.gender === 'female'
                ? 'bg-pink-600/80 border-pink-400 text-white'
                : 'bg-slate-900/50 border-purple-500/30 text-slate-400 hover:border-purple-400'
            }`}
          >
            여성
          </button>
        </div>
      </div>

      {/* 생년월일 */}
      <div>
        <label className="block text-purple-200 text-sm mb-2">
          생년월일 <span className="text-pink-400">*</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          <select
            value={formData.year}
            onChange={e => setFormData({ ...formData, year: Number(e.target.value) })}
            className="px-3 py-3 bg-slate-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-400 transition-colors"
          >
            {Array.from({ length: 111 }, (_, i) => 1940 + i).map(year => (
              <option key={year} value={year}>{year}년</option>
            ))}
          </select>
          <select
            value={formData.month}
            onChange={e => setFormData({ ...formData, month: Number(e.target.value) })}
            className="px-3 py-3 bg-slate-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-400 transition-colors"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
              <option key={month} value={month}>{month}월</option>
            ))}
          </select>
          <select
            value={formData.day}
            onChange={e => setFormData({ ...formData, day: Number(e.target.value) })}
            className="px-3 py-3 bg-slate-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-400 transition-colors"
          >
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => (
              <option key={day} value={day}>{day}일</option>
            ))}
          </select>
        </div>
      </div>

      {/* 태어난 시간 */}
      <div>
        <label className="block text-purple-200 text-sm mb-2">
          태어난 시간
        </label>
        <div className="flex items-center gap-2">
          <select
            value={formData.hour}
            onChange={e => setFormData({ ...formData, hour: Number(e.target.value) })}
            disabled={formData.isHourUnknown}
            className="flex-1 px-3 py-3 bg-slate-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-400 disabled:opacity-50 transition-colors"
          >
            {Array.from({ length: 24 }, (_, i) => i).map(hour => (
              <option key={hour} value={hour}>{hour}시</option>
            ))}
          </select>
          <select
            value={formData.minute}
            onChange={e => setFormData({ ...formData, minute: Number(e.target.value) })}
            disabled={formData.isHourUnknown}
            className="flex-1 px-3 py-3 bg-slate-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-400 disabled:opacity-50 transition-colors"
          >
            {Array.from({ length: 60 }, (_, i) => i).map(min => (
              <option key={min} value={min}>{min}분</option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 mt-2 text-slate-400 text-sm cursor-pointer hover:text-slate-300 transition-colors">
          <input
            type="checkbox"
            checked={formData.isHourUnknown}
            onChange={e => setFormData({ ...formData, isHourUnknown: e.target.checked })}
            className="rounded border-purple-500/30 bg-slate-900/50"
          />
          시간을 모릅니다
        </label>
      </div>

      {/* 출생지역 */}
      <div>
        <label className="block text-purple-200 text-sm mb-2">
          출생지역 <span className="text-pink-400">*</span>
        </label>
        <select
          value={formData.birthRegion}
          onChange={e => setFormData({ ...formData, birthRegion: e.target.value })}
          className="w-full px-3 py-3 bg-slate-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-400 transition-colors"
        >
          {locations.length > 0 ? (
            locations.map(loc => (
              <option key={loc.name} value={loc.name}>{loc.name}</option>
            ))
          ) : (
            <option value="서울">서울</option>
          )}
        </select>
      </div>

      {/* 옵션 */}
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <label className="flex items-center gap-2 text-slate-400 text-sm cursor-pointer hover:text-slate-300 transition-colors">
          <input
            type="checkbox"
            checked={formData.isLunar}
            onChange={e => setFormData({ ...formData, isLunar: e.target.checked })}
            className="rounded border-purple-500/30 bg-slate-900/50"
          />
          음력으로 입력
        </label>
        <label className="flex items-center gap-2 text-slate-400 text-sm cursor-pointer hover:text-slate-300 transition-colors">
          <input
            type="checkbox"
            checked={formData.isYajasi}
            onChange={e => setFormData({ ...formData, isYajasi: e.target.checked })}
            className="rounded border-purple-500/30 bg-slate-900/50"
          />
          야자시 적용
        </label>
      </div>

      {/* 에러 메시지 */}
      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm"
        >
          {error}
        </motion.div>
      )}

      {/* 제출 버튼 */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            분석 중...
          </span>
        ) : (
          '무료로 사주 분석하기'
        )}
      </button>
    </motion.form>
  );
}
