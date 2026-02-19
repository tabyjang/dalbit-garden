'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { analyzeSinsal, getGongmangByGanji } from '@/lib/saju/sinsal';
import type { PillarData } from '@/types/saju';
import type { SajuInfo, Pillar, Gan, Ji } from '@/lib/saju/types';

interface SinsalAnalysisProps {
  pillars: {
    year: PillarData;
    month: PillarData;
    day: PillarData;
    hour: PillarData;
  };
}

// 신살 설명 데이터
const SINSAL_DESCRIPTIONS: Record<string, {
  type: 'gilsin' | 'hyungsin';
  emoji: string;
  shortDesc: string;
  fullDesc: string;
}> = {
  // 귀인 (길신)
  천을귀인: {
    type: 'gilsin',
    emoji: '👑',
    shortDesc: '어려울 때 귀인의 도움을 받음',
    fullDesc: '천을귀인은 가장 강력한 귀인으로, 어려운 상황에서 귀인의 도움을 받아 위기를 넘기고 성공할 수 있습니다. 사회적 인정과 지위 상승에 큰 도움이 됩니다.',
  },
  학당귀인: {
    type: 'gilsin',
    emoji: '📚',
    shortDesc: '학문과 공부에 재능',
    fullDesc: '학당귀인은 학문과 공부에 재능이 있어 학업 성취가 뛰어납니다. 시험 운이 좋고, 자격증 취득이나 학위 취득에 유리합니다.',
  },
  문곡귀인: {
    type: 'gilsin',
    emoji: '🎭',
    shortDesc: '예술적 재능과 창의력',
    fullDesc: '문곡귀인은 예술적 재능과 창의력이 뛰어납니다. 문학, 음악, 미술 등 예술 분야에서 두각을 나타내며, 글재주가 좋습니다.',
  },
  태극귀인: {
    type: 'gilsin',
    emoji: '☯️',
    shortDesc: '종교, 철학적 깨달음',
    fullDesc: '태극귀인은 종교나 철학에 관심이 많고 깊은 통찰력을 가집니다. 정신적 성장과 깨달음을 통해 인생의 의미를 찾습니다.',
  },
  문창귀인: {
    type: 'gilsin',
    emoji: '✍️',
    shortDesc: '글쓰기와 언어 능력',
    fullDesc: '문창귀인은 글쓰기와 언어 능력이 뛰어납니다. 작가, 기자, 번역가 등 언어를 다루는 직업에서 성공할 수 있습니다.',
  },

  // 록 (길신)
  암록: {
    type: 'gilsin',
    emoji: '💎',
    shortDesc: '숨겨진 재물운',
    fullDesc: '암록은 겉으로 드러나지 않는 숨겨진 재물운입니다. 예상치 못한 곳에서 재물이 들어오거나, 은밀하게 부를 축적할 수 있습니다.',
  },
  금여록: {
    type: 'gilsin',
    emoji: '🪙',
    shortDesc: '재물과 명예가 따름',
    fullDesc: '금여록은 재물과 명예가 함께 따르는 길신입니다. 경제적 안정과 사회적 인정을 동시에 얻을 수 있습니다.',
  },
  건록: {
    type: 'gilsin',
    emoji: '🏠',
    shortDesc: '안정된 생활과 직업운',
    fullDesc: '건록은 안정된 직업과 생활을 의미합니다. 꾸준한 수입과 안정적인 삶을 영위하며, 자립심이 강합니다.',
  },
  협록: {
    type: 'gilsin',
    emoji: '🤝',
    shortDesc: '양쪽의 도움으로 성공',
    fullDesc: '협록은 건록의 양옆에 있는 지지가 모두 있을 때 성립하며, 양쪽의 도움과 협력을 받아 성공할 수 있음을 의미합니다.',
  },

  // 살 (흉신/주의)
  도화살: {
    type: 'hyungsin',
    emoji: '🌸',
    shortDesc: '이성에게 인기, 애정 문제',
    fullDesc: '도화살은 이성에게 인기가 많지만, 이로 인한 애정 문제나 스캔들에 주의해야 합니다. 적절히 활용하면 대인관계나 서비스업에서 유리합니다.',
  },
  홍염살: {
    type: 'hyungsin',
    emoji: '🔥',
    shortDesc: '이성에게 매력, 열정적',
    fullDesc: '홍염살은 이성에게 강한 매력을 발산하며 열정적인 성향입니다. 연애운이 강하지만, 감정 조절에 주의가 필요합니다.',
  },
  괴강살: {
    type: 'hyungsin',
    emoji: '⚔️',
    shortDesc: '강한 성격, 리더십',
    fullDesc: '괴강살은 성격이 강하고 리더십이 있지만, 너무 강한 기질로 인해 주변과 충돌할 수 있습니다. 적절히 조절하면 큰 성공을 이룹니다.',
  },
  양인살: {
    type: 'hyungsin',
    emoji: '🗡️',
    shortDesc: '강한 추진력, 날카로움',
    fullDesc: '양인살은 강한 추진력과 결단력이 있지만, 날카로운 성향으로 인해 건강이나 사고에 주의해야 합니다. 군인, 의사, 운동선수 등에 적합합니다.',
  },
  현침살: {
    type: 'hyungsin',
    emoji: '💉',
    shortDesc: '날카로움, 예리함',
    fullDesc: '현침살은 예리한 판단력과 날카로운 감각을 가지지만, 건강 문제나 수술 등에 주의가 필요합니다. 의료계나 기술직에 재능이 있습니다.',
  },
  역마살: {
    type: 'hyungsin',
    emoji: '🐎',
    shortDesc: '이동, 변동이 많음',
    fullDesc: '역마살은 이동과 변동이 많은 삶을 살게 됩니다. 해외 출장, 여행, 이사 등이 잦으며, 무역이나 여행 관련 직업에 적합합니다.',
  },
};

// PillarData를 Pillar 형식으로 변환
function convertToPillar(pillarData: PillarData, label: string): Pillar {
  const cheonGan: Gan = {
    char: pillarData.cheonGan.char,
    ohaeng: pillarData.cheonGan.ohaeng as 'wood' | 'fire' | 'earth' | 'metal' | 'water',
    sibsin: pillarData.cheonGan.sibsin,
  };

  const jiJi: Ji = {
    char: pillarData.jiJi.char,
    ohaeng: pillarData.jiJi.ohaeng as 'wood' | 'fire' | 'earth' | 'metal' | 'water',
    sibsin: pillarData.jiJi.sibsin,
    jijanggan: pillarData.jiJi.jijanggan.map(jj => ({
      char: jj.char,
      ohaeng: jj.ohaeng as 'wood' | 'fire' | 'earth' | 'metal' | 'water',
      sibsin: jj.sibsin,
    })),
    unseong: pillarData.jiJi.unseong,
  };

  return {
    cheonGan,
    jiJi,
    label,
    ganji: pillarData.ganji,
  };
}

export default function SinsalAnalysis({ pillars }: SinsalAnalysisProps) {
  const [expandedSinsal, setExpandedSinsal] = useState<string | null>(null);

  // 신살 분석
  const sinsalResult = useMemo(() => {
    // SajuInfo 형식으로 변환 (analyzeSinsal에 필요)
    const sajuInfo: SajuInfo = {
      pillars: {
        year: convertToPillar(pillars.year, '년주'),
        month: convertToPillar(pillars.month, '월주'),
        day: convertToPillar(pillars.day, '일주'),
        hour: convertToPillar(pillars.hour, '시주'),
      },
      gender: 'male', // 신살 분석에 성별은 영향 없음
      daewoon: 'sunhaeng',
      daewoonNumber: 0,
      daewoonPillars: [],
      birthRegion: '',
      birthDate: { year: 0, month: 0, day: 0, hour: 0, minute: 0 },
    };

    return analyzeSinsal(sajuInfo);
  }, [pillars]);

  // 공망 계산
  const gongmang = useMemo(() => {
    return getGongmangByGanji(pillars.day.ganji);
  }, [pillars.day.ganji]);

  // 길신/흉신 분류
  const { gilsinList, hyungsinList } = useMemo(() => {
    const gilsin: { name: string; locations: string[] }[] = [];
    const hyungsin: { name: string; locations: string[] }[] = [];

    Object.entries(sinsalResult).forEach(([name, locations]) => {
      const info = SINSAL_DESCRIPTIONS[name];
      const item = { name, locations };

      if (info?.type === 'gilsin') {
        gilsin.push(item);
      } else {
        hyungsin.push(item);
      }
    });

    return { gilsinList: gilsin, hyungsinList: hyungsin };
  }, [sinsalResult]);

  const toggleExpand = (name: string) => {
    setExpandedSinsal(expandedSinsal === name ? null : name);
  };

  // 신살 카드 렌더링
  const renderSinsalCard = (
    name: string,
    locations: string[],
    isGilsin: boolean
  ) => {
    const info = SINSAL_DESCRIPTIONS[name];
    const isExpanded = expandedSinsal === name;

    return (
      <motion.div
        key={name}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-3 rounded-lg border cursor-pointer transition-all ${
          isGilsin
            ? 'bg-green-900/20 border-green-500/30 hover:border-green-500/50'
            : 'bg-red-900/20 border-red-500/30 hover:border-red-500/50'
        }`}
        onClick={() => toggleExpand(name)}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">{info?.emoji || '✨'}</span>
            <div>
              <div className={`font-medium ${isGilsin ? 'text-green-300' : 'text-red-300'}`}>
                {name}
              </div>
              <div className="text-xs text-slate-400">
                {locations.join(', ')}
              </div>
            </div>
          </div>
          <motion.span
            animate={{ rotate: isExpanded ? 180 : 0 }}
            className="text-slate-400 text-xs"
          >
            ▼
          </motion.span>
        </div>

        {info && (
          <div className="text-xs text-slate-300 mt-2">
            {info.shortDesc}
          </div>
        )}

        <AnimatePresence>
          {isExpanded && info && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-3 pt-3 border-t border-slate-600/30 text-xs text-slate-300 leading-relaxed">
                {info.fullDesc}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  const hasAnySinsal = gilsinList.length > 0 || hyungsinList.length > 0;

  return (
    <section className="mb-10">
      <h2 className="text-lg font-semibold text-purple-300 mb-4 text-center">
        신살 분석
      </h2>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="bg-slate-800/30 rounded-xl p-5 border border-slate-700/50"
      >
        {/* 공망 표시 */}
        {gongmang.length > 0 && (
          <div className="mb-4 p-3 bg-purple-900/20 rounded-lg border border-purple-500/30">
            <div className="flex items-center gap-2">
              <span className="text-lg">🌑</span>
              <div>
                <div className="text-purple-300 font-medium text-sm">공망 (空亡)</div>
                <div className="text-xs text-slate-400">
                  {gongmang.join(', ')} - 비어있는 지지로, 해당 지지의 기운이 약합니다
                </div>
              </div>
            </div>
          </div>
        )}

        {hasAnySinsal ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 길신 섹션 */}
            {gilsinList.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-green-400">✨</span>
                  <h3 className="text-sm font-medium text-green-400">
                    길신 (좋은 별) - {gilsinList.length}개
                  </h3>
                </div>
                <div className="space-y-2">
                  {gilsinList.map(({ name, locations }) =>
                    renderSinsalCard(name, locations, true)
                  )}
                </div>
              </div>
            )}

            {/* 흉신 섹션 */}
            {hyungsinList.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-red-400">⚠️</span>
                  <h3 className="text-sm font-medium text-red-400">
                    주의할 별 - {hyungsinList.length}개
                  </h3>
                </div>
                <div className="space-y-2">
                  {hyungsinList.map(({ name, locations }) =>
                    renderSinsalCard(name, locations, false)
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-slate-400 py-4">
            특별한 신살이 발견되지 않았습니다.
          </div>
        )}

        {/* 신살 안내 */}
        <div className="mt-4 pt-4 border-t border-slate-700/50">
          <p className="text-xs text-slate-500 text-center">
            신살은 참고용이며, 개인의 노력과 환경에 따라 영향이 달라질 수 있습니다.
            <br />
            길신은 잘 활용하고, 흉신은 주의하며 살아가면 됩니다.
          </p>
        </div>
      </motion.div>
    </section>
  );
}
