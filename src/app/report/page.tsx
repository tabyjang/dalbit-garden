'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { PillarData, DaewoonData } from '@/types/saju';
import { generateReport, type ReportData } from '@/lib/report-generator';
import { getSewoonPillars, getMonthGanjiByDateKST, getSibsinByIlganAndTarget, getUnseongByIlganAndJiji } from '@/lib/saju/manse';
import ReportViewer from '@/components/saju/ReportViewer';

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

export default function ReportPage() {
  const router = useRouter();
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = sessionStorage.getItem('sajuResult');
    if (!stored) {
      router.push('/');
      return;
    }

    try {
      const data = JSON.parse(stored) as SajuData;
      const { pillars, daewoon, daewoonDirection, birthInfo, name } = data;

      // 현재 나이 계산
      const currentAge = new Date().getFullYear() - birthInfo.year + 1;

      // 세운 데이터 생성
      const ilgan = pillars.day.cheonGan.char;
      const year = new Date().getFullYear();
      const sewoonPillars = getSewoonPillars(year, 1, ilgan);
      const sewoonData = {
        ganji: sewoonPillars[0].ganji,
        sibsin: sewoonPillars[0].cheonGan.sibsin,
        unseong: sewoonPillars[0].jiJi.unseong,
      };

      // 월운 데이터 생성
      const now = new Date();
      const monthData = getMonthGanjiByDateKST(now);
      const wolwoonData = {
        ganji: monthData.monthGanji,
        sibsin: getSibsinByIlganAndTarget(ilgan, monthData.monthGanji[0]),
        unseong: getUnseongByIlganAndJiji(ilgan, monthData.monthGanji[1]),
      };

      // 리포트 생성
      const generatedReport = generateReport(
        pillars,
        daewoon,
        daewoonDirection,
        birthInfo,
        currentAge,
        sewoonData,
        wolwoonData,
        name
      );

      setReport(generatedReport);
    } catch (e) {
      console.error('리포트 생성 오류:', e);
      router.push('/');
    } finally {
      setLoading(false);
    }
  }, [router]);

  const handleClose = () => {
    router.push('/result');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-purple-300">리포트를 생성하는 중...</p>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">리포트를 불러올 수 없습니다.</p>
          <button
            onClick={() => router.push('/')}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg"
          >
            처음으로
          </button>
        </div>
      </div>
    );
  }

  return <ReportViewer report={report} onClose={handleClose} />;
}
