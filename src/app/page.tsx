'use client';

import { motion } from 'framer-motion';
import SajuInputForm from '@/components/landing/SajuInputForm';

// 기능 카드 데이터
const features = [
  {
    icon: '🌙',
    title: '정밀한 사주 분석',
    description: '절기 기준 월주, 진태양시 보정까지 적용한 정확한 사주팔자 계산',
    color: 'sage',
  },
  {
    icon: '⏰',
    title: '실시간 운세',
    description: '세운, 월운, 일운, 시운까지 실시간으로 확인하는 지금 이 순간의 기운',
    color: 'gold',
  },
  {
    icon: '📖',
    title: '스토리텔링 리포트',
    description: '당신만을 위한 5개 챕터의 깊이 있는 사주 해석 리포트',
    color: 'sage',
  },
  {
    icon: '🎯',
    title: '대운 타임라인',
    description: '10년 단위 인생의 큰 흐름을 한눈에 파악하는 대운 타임라인',
    color: 'gold',
  },
];

// 배경 파티클 컴포넌트
function BackgroundParticles() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {/* 달빛 효과 - 골드 톤 */}
      <div className="absolute top-20 right-10 w-32 h-32 md:w-48 md:h-48 rounded-full bg-gradient-to-br from-amber-200/20 to-transparent blur-3xl" />
      <div className="absolute top-40 right-20 w-20 h-20 md:w-32 md:h-32 rounded-full bg-amber-100/10 blur-2xl" />

      {/* 세이지 그린 오버레이 */}
      <div className="absolute top-1/3 left-10 w-40 h-40 rounded-full bg-emerald-500/5 blur-3xl" />

      {/* 별빛 효과 */}
      {[...Array(25)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-amber-200/40 rounded-full star"
          style={{
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
          }}
          animate={{
            opacity: [0.2, 0.8, 0.2],
            scale: [1, 1.3, 1],
          }}
          transition={{
            duration: 2 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
        />
      ))}

      {/* 하단 그라데이션 */}
      <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-slate-900/80 to-transparent" />
    </div>
  );
}

// 기능 카드 컴포넌트
function FeatureCard({ icon, title, description, color, index }: {
  icon: string;
  title: string;
  description: string;
  color: string;
  index: number;
}) {
  const borderColor = color === 'sage'
    ? 'border-emerald-500/30 hover:border-emerald-400/50'
    : 'border-amber-500/30 hover:border-amber-400/50';
  const iconBg = color === 'sage'
    ? 'bg-emerald-500/10'
    : 'bg-amber-500/10';

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className={`glass-card p-6 border ${borderColor} transition-all hover:transform hover:-translate-y-1`}
    >
      <div className={`text-3xl mb-4 w-14 h-14 ${iconBg} rounded-xl flex items-center justify-center`}>
        {icon}
      </div>
      <h3 className="text-white font-semibold mb-2 text-lg">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
    </motion.div>
  );
}

export default function LandingPage() {
  const scrollToForm = () => {
    document.getElementById('saju-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="min-h-screen bg-dalbit-gradient relative">
      <BackgroundParticles />

      {/* 히어로 섹션 */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-3xl mx-auto"
        >
          {/* 로고/타이틀 */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mb-8"
          >
            <div className="relative inline-block">
              <span className="text-6xl md:text-7xl">🌙</span>
              <div className="absolute -inset-4 bg-amber-400/20 rounded-full blur-xl -z-10" />
            </div>
          </motion.div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight font-serif">
            <span className="bg-gradient-to-r from-amber-200 via-amber-100 to-amber-200 bg-clip-text text-transparent">
              달빛정원의
            </span>
            <br />
            <span className="text-white">시간관리자</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-300/90 mb-10 max-w-xl mx-auto leading-relaxed">
            당신의 생년월일시에 담긴 우주의 메시지를 해독합니다.
            <br className="hidden md:block" />
            지금 이 순간, 당신의 시간을 읽어보세요.
          </p>

          {/* CTA 버튼 - 세이지 그린 */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={scrollToForm}
            className="btn-dalbit text-lg px-10 py-4"
          >
            무료로 시작하기
          </motion.button>

          {/* 스크롤 인디케이터 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="mt-16"
          >
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-amber-400/60"
            >
              <svg className="w-6 h-6 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* 기능 소개 섹션 */}
      <section className="relative py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3 font-serif">
              무엇이 다른가요?
            </h2>
            <p className="text-slate-400">
              청월당을 초월하는 정밀함과 아름다움
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {features.map((feature, index) => (
              <FeatureCard key={feature.title} {...feature} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* 입력 폼 섹션 */}
      <section id="saju-form" className="relative py-20 px-4">
        <div className="max-w-lg mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-8"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3 font-serif">
              나의 사주 분석하기
            </h2>
            <p className="text-slate-400 text-sm">
              생년월일시를 입력하고 무료로 분석받으세요
            </p>
          </motion.div>

          <SajuInputForm />
        </div>
      </section>

      {/* 푸터 */}
      <footer className="relative py-12 px-4 border-t border-slate-700/30">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🌙</span>
              <span className="text-white font-semibold font-serif">달빛정원의 시간관리자</span>
            </div>

            <div className="flex flex-wrap justify-center gap-6 text-sm text-slate-500">
              <button className="hover:text-amber-300 transition-colors">이용약관</button>
              <button className="hover:text-amber-300 transition-colors">개인정보처리방침</button>
              <button className="hover:text-amber-300 transition-colors">문의하기</button>
            </div>

            <div className="text-slate-600 text-sm">
              © 2026 달빛정원. All rights reserved.
            </div>
          </div>

          <div className="mt-8 text-center text-xs text-slate-600">
            본 서비스는 재미와 참고용으로 제공되며, 중요한 결정의 근거로 사용하지 마세요.
          </div>
        </div>
      </footer>
    </main>
  );
}
