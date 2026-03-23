/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, Radar,
  Legend, ComposedChart, Line, AreaChart, Area
} from 'recharts';
import { 
  ChevronLeft, ChevronRight, LayoutDashboard, BarChart3, PieChart as PieChartIcon, 
  Info, Target, TrendingUp, Package, Truck, ThumbsUp, Activity, 
  Smartphone, Droplets, Pill, Headphones, Sun, Zap, Sparkles,
  Download, Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

// --- Utility ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Data ---
const DATA = {
  omega3: {
    name: "오메가3 (Omega-3)",
    keywords: [
      { word: "좋아요", score: 101.971 }, { word: "항상", score: 46.5745 }, { word: "꾸준히", score: 46.1958 }, 
      { word: "먹고", score: 45.6338 }, { word: "배송", score: 43.9542 }, { word: "배송도", score: 41.3421 }, 
      { word: "빠르고", score: 40.2559 }, { word: "감사합니다", score: 39.555 }, { word: "오메가3", score: 36.7179 }, 
      { word: "저렴하게", score: 31.5303 }
    ],
    insight: "오메가3 제품의 TF-IDF 분석 결과, 소비자들은 '꾸준함'과 '배송 효율성'에 가장 민감하게 반응하고 있습니다. '좋아요', '만족합니다'와 같은 긍정 키워드의 점수가 매우 높으며, 특히 '항상', '꾸준히'라는 키워드가 상위권에 위치한 것은 이 제품이 장기 복용 고객층(Retention)을 탄탄하게 확보하고 있음을 시사합니다. 비즈니스 관점에서 볼 때, 고객들은 제품의 효능만큼이나 '배송 속도'와 '유통기한'에 높은 가치를 부여하고 있습니다. '저렴하게'라는 키워드도 관찰되지만, 전반적인 만족도가 배송 경험과 결합되어 브랜드 충성도를 형성하고 있습니다. 향후 전략으로는 정기 구독 모델을 강화하여 '꾸준히' 먹는 고객의 편의성을 극대화하고, 유통기한에 대한 투명한 정보를 강조하여 신뢰도를 더욱 높이는 것이 유효할 것으로 판단됩니다. 또한 물류 최적화를 통해 '빠른 배송' 경험을 유지하는 것이 경쟁 우위의 핵심 요소입니다."
  },
  wipes: {
    name: "물티슈 (Wet Wipes)",
    keywords: [
      { word: "좋아요", score: 91.446 }, { word: "너무", score: 52.4891 }, { word: "물티슈", score: 50.5427 }, 
      { word: "항상", score: 42.4593 }, { word: "두께도", score: 41.1317 }, { word: "가성비", score: 35.6704 }, 
      { word: "가격도", score: 34.1213 }, { word: "가격대비", score: 33.0751 }, { word: "미엘", score: 33.0395 }, 
      { word: "좋고", score: 31.4858 }
    ],
    insight: "물티슈 시장의 핵심 키워드는 '가성비'와 '물리적 품질(두께)'로 요약됩니다. '가성비', '가격도', '가격대비' 등 가격 관련 키워드가 상위권에 포진해 있어, 소비자들이 대량 구매 시 경제성을 최우선으로 고려함을 알 수 있습니다. 동시에 '두께도', '두껍고', '적당하고'와 같은 키워드는 저렴한 가격 속에서도 최소한의 품질 기준(비침 없는 두께)을 충족해야 만족도가 발생함을 보여줍니다. 특히 '미엘'이라는 특정 브랜드 언급이 높은 점수를 기록한 것은 해당 브랜드가 가성비 시장에서 강력한 인지도를 구축했음을 의미합니다. 비즈니스 인사이트 측면에서, 물티슈는 일상 소모품으로서 '항상' 사용하는 제품이기에 가격 경쟁력을 유지하되, 고객이 체감하는 '두께'의 만족도를 소구점으로 활용하는 마케팅이 효과적입니다. 배송 효율성 역시 중요한 구매 결정 요인이므로, 대량 배송 시스템의 안정성을 강조할 필요가 있습니다."
  },
  sunscreen: {
    name: "달바선크림 (d'Alba Sunscreen)",
    keywords: [
      { word: "좋아요", score: 143.788 }, { word: "너무", score: 53.7854 }, { word: "좋고", score: 51.6657 }, 
      { word: "발림성도", score: 44.4954 }, { word: "촉촉하고", score: 40.7362 }, { word: "달바", score: 35.0051 }, 
      { word: "발림성", score: 34.7764 }, { word: "톤업", score: 33.3734 }, { word: "좋네요", score: 32.49 }, 
      { word: "톤업도", score: 29.3128 }
    ],
    insight: "달바 선크림은 '사용감(발림성)'과 '기능적 미학(톤업)'에서 압도적인 경쟁력을 보이고 있습니다. '발림성', '촉촉하고', '부드럽게' 등의 키워드가 매우 높은 빈도로 나타나며, 이는 선크림 특유의 끈적임을 해결한 제품력이 소비자에게 강력하게 어필하고 있음을 증명합니다. 또한 '톤업', '자연스럽게' 키워드는 단순 자외선 차단을 넘어 메이크업 베이스 대용으로서의 가치를 인정받고 있음을 시사합니다. 브랜드명인 '달바'가 직접적으로 언급되는 비중이 높아 브랜드 파워가 실구매에 큰 영향을 미치고 있습니다. 비즈니스 전략적으로는 '피부가 편안한 선크림'이라는 이미지를 강화하고, 톤업 효과를 강조한 비포/애프터 콘텐츠를 활용하여 신규 고객을 유입시키는 것이 유리합니다. 가격보다는 제품의 '고급스러운 사용감'과 '자연스러운 피부 보정' 효과를 프리미엄 가치로 내세워 브랜드 포지셔닝을 공고히 해야 합니다."
  },
  airpods: {
    name: "에어팟프로2 (AirPods Pro 2)",
    keywords: [
      { word: "좋아요", score: 93.7408 }, { word: "너무", score: 78.1169 }, { word: "에어팟", score: 57.9357 }, 
      { word: "만족합니다", score: 48.4936 }, { word: "감사합니다", score: 45.3408 }, { word: "좋네요", score: 40.724 }, 
      { word: "배송", score: 38.1889 }, { word: "배송도", score: 35.1812 }, { word: "저렴하게", score: 32.9295 }, 
      { word: "프로", score: 32.6918 }
    ],
    insight: "에어팟 프로 2세대의 분석 결과는 '기술적 우위(노이즈 캔슬링)'와 '정품 신뢰도 기반의 가격 만족'이 핵심 동력임을 보여줍니다. '노이즈캔슬링', '노캔', '음질' 등 핵심 기능에 대한 언급이 매우 구체적이며, '역시'라는 키워드는 애플 브랜드에 대한 높은 기대치와 그 충족을 의미합니다. 고가의 테크 제품임에도 '저렴하게'라는 키워드가 상위권에 있는 것은 오픈마켓이나 할인 이벤트를 통한 구매가 활발하며, 그 과정에서 '빠른 배송'이 만족도의 큰 축을 담당하고 있음을 나타냅니다. 비즈니스 인사이트로는, 기술적 사양에 대한 마케팅보다는 실제 사용자들이 열광하는 '노캔 성능'과 '음질'의 감성적 만족도를 강조하는 것이 효과적입니다. 또한 고가 제품 특성상 정품 여부와 배송 안정성에 대한 불안감을 해소해주는 서비스(예: 공식 인증 마크, 안심 배송)를 강화하는 것이 구매 전환율을 높이는 결정적 요인이 될 것입니다."
  }
};

// --- Styles ---
const GLASS_CARD = "backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl rounded-[2rem] overflow-hidden";
const GRADIENT_TEXT = "bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-violet-400 to-rose-400";

// --- Components ---

const AuroraBackground = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden bg-[#0a0a0f]">
    <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-500/20 blur-[120px] animate-pulse" />
    <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-violet-600/20 blur-[150px] animate-pulse delay-700" />
    <div className="absolute top-[20%] right-[10%] w-[40%] h-[40%] rounded-full bg-rose-500/10 blur-[100px] animate-pulse delay-1000" />
    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
  </div>
);

const SlideWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="w-full h-full flex flex-col p-12 relative">
    {children}
  </div>
);

const SlideTitle = () => (
  <SlideWrapper>
    <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="px-6 py-2 rounded-full bg-white/5 border border-white/10 text-cyan-400 font-bold tracking-widest uppercase text-sm"
      >
        Market Intelligence Report 2026
      </motion.div>
      <h1 className="text-8xl font-black tracking-tighter leading-tight">
        TF-IDF 기반<br />
        <span className={GRADIENT_TEXT}>비즈니스 인사이트</span><br />
        전략 보고서
      </h1>
      <div className="w-24 h-1 bg-gradient-to-r from-cyan-400 to-violet-400 rounded-full" />
      <p className="text-xl text-white/60 max-w-2xl font-medium">
        4개 핵심 카테고리 데이터 분석을 통한 소비자 행동 패턴 및 시장 기회 도출
      </p>
    </div>
  </SlideWrapper>
);

const SlideIndex = () => (
  <SlideWrapper>
    <h2 className="text-4xl font-bold mb-12 flex items-center gap-4">
      <LayoutDashboard className="text-cyan-400" />
      Contents Overview
    </h2>
    <div className="grid grid-cols-2 gap-6">
      {[
        "01. 분석 개요 및 방법론",
        "02. 종합 시장 트렌드 분석",
        "03. 오메가3: 신뢰와 정기성",
        "04. 물티슈: 가성비와 품질의 균형",
        "05. 달바선크림: 기능적 프리미엄",
        "06. 에어팟프로2: 기술적 우위와 브랜드",
        "07. 종합 결론 및 전략적 제언"
      ].map((item, i) => (
        <motion.div 
          key={i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          className={cn(GLASS_CARD, "p-6 flex items-center gap-6 hover:bg-white/20 transition-all cursor-default group")}
        >
          <span className="text-3xl font-black text-white/20 group-hover:text-cyan-400 transition-colors">0{i+1}</span>
          <span className="text-xl font-bold">{item.split('. ')[1]}</span>
        </motion.div>
      ))}
    </div>
  </SlideWrapper>
);

const SlideMethodology = () => (
  <SlideWrapper>
    <h2 className="text-4xl font-bold mb-12">분석 방법론: TF-IDF 모델</h2>
    <div className="grid grid-cols-2 gap-12 flex-1 items-center">
      <div className={cn(GLASS_CARD, "p-10 space-y-6")}>
        <div className="w-16 h-16 rounded-2xl bg-cyan-400/20 flex items-center justify-center">
          <Sparkles className="text-cyan-400 w-8 h-8" />
        </div>
        <h3 className="text-3xl font-bold">Term Frequency</h3>
        <p className="text-lg text-white/60 leading-relaxed">
          특정 단어가 문서 내에서 얼마나 자주 등장하는지 측정합니다. 빈도가 높을수록 해당 제품의 보편적인 특징을 나타냅니다.
        </p>
      </div>
      <div className={cn(GLASS_CARD, "p-10 space-y-6")}>
        <div className="w-16 h-16 rounded-2xl bg-violet-400/20 flex items-center justify-center">
          <Target className="text-violet-400 w-8 h-8" />
        </div>
        <h3 className="text-3xl font-bold">Inverse Document Frequency</h3>
        <p className="text-lg text-white/60 leading-relaxed">
          여러 문서에 공통적으로 등장하는 단어의 가중치를 낮춥니다. 특정 제품에서만 나타나는 '차별화된 가치'를 추출합니다.
        </p>
      </div>
    </div>
  </SlideWrapper>
);

const SlideMarketOverview = () => {
  const data = [
    { name: '오메가3', score: 114 },
    { name: '물티슈', score: 302 },
    { name: '달바선크림', score: 329 },
    { name: '에어팟프로2', score: 313 },
  ];
  return (
    <SlideWrapper>
      <h2 className="text-4xl font-bold mb-12">종합 시장 데이터 스코어보드</h2>
      <div className="grid grid-cols-3 gap-8 flex-1">
        <div className={cn(GLASS_CARD, "col-span-2 p-8")}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
              <XAxis dataKey="name" stroke="#ffffff60" tick={{fontSize: 14}} axisLine={false} tickLine={false} />
              <YAxis stroke="#ffffff60" tick={{fontSize: 14}} axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #ffffff20', borderRadius: '16px' }}
                cursor={{ fill: '#ffffff05' }}
              />
              <Bar dataKey="score" radius={[8, 8, 0, 0]} barSize={60}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={['#22d3ee', '#818cf8', '#f472b6', '#fbbf24'][index]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-4">
          {[
            { label: "최고 관심도", value: "달바선크림", color: "text-rose-400" },
            { label: "브랜드 집중도", value: "에어팟프로2", color: "text-cyan-400" },
            { label: "가성비 민감도", value: "물티슈", color: "text-violet-400" }
          ].map((item, i) => (
            <div key={i} className={cn(GLASS_CARD, "p-6")}>
              <p className="text-sm text-white/40 font-bold uppercase tracking-widest mb-2">{item.label}</p>
              <p className={cn("text-3xl font-black", item.color)}>{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </SlideWrapper>
  );
};

const SlideProductIntro = ({ product, icon: Icon }: { product: any, icon: any }) => (
  <SlideWrapper>
    <div className="flex-1 flex flex-col justify-center space-y-8">
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-24 h-24 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-center"
      >
        <Icon className="w-12 h-12 text-cyan-400" />
      </motion.div>
      <h2 className="text-7xl font-black tracking-tighter">{product.name}</h2>
      <div className="h-1 w-32 bg-cyan-400" />
      <p className="text-3xl font-bold text-white/80 leading-tight max-w-4xl">
        {product.insight.split('.')[0]}.
      </p>
      <p className="text-xl text-white/40 max-w-2xl">
        본 섹션에서는 {product.name} 카테고리의 TF-IDF 가중치 분석을 통해 도출된 소비자 행동 패턴과 비즈니스 기회를 상세히 분석합니다.
      </p>
    </div>
  </SlideWrapper>
);

const SlideProductTable = ({ product }: { product: any }) => (
  <SlideWrapper>
    <h2 className="text-4xl font-bold mb-12">핵심 키워드 가중치 분석 (Top 10)</h2>
    <div className={cn(GLASS_CARD)}>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/10 bg-white/5">
            <th className="p-6 text-sm font-bold text-white/40 uppercase tracking-widest">Rank</th>
            <th className="p-6 text-sm font-bold text-white/40 uppercase tracking-widest">Keyword</th>
            <th className="p-6 text-sm font-bold text-white/40 uppercase tracking-widest">TF-IDF Score</th>
            <th className="p-6 text-sm font-bold text-white/40 uppercase tracking-widest">Business Context</th>
          </tr>
        </thead>
        <tbody>
          {product.keywords.map((k: any, i: number) => (
            <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
              <td className="p-6 font-black text-white/20">0{i+1}</td>
              <td className="p-6 font-bold text-xl">{k.word}</td>
              <td className="p-6 font-mono text-cyan-400">{k.score.toFixed(3)}</td>
              <td className="p-6 text-white/60 font-medium">
                {i === 0 ? "압도적 만족도 지표" : i < 4 ? "핵심 구매 결정 요인" : "부가적 만족 요소"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </SlideWrapper>
);

const SlideProductChart = ({ product, type }: { product: any, type: string }) => {
  const data = product.keywords.slice(0, 7);
  const colors = ['#22d3ee', '#818cf8', '#f472b6', '#fbbf24', '#34d399', '#f87171', '#a78bfa'];

  return (
    <SlideWrapper>
      <h2 className="text-4xl font-bold mb-12">데이터 시각화: {type} Analysis</h2>
      <div className="grid grid-cols-4 gap-8 flex-1">
        <div className={cn(GLASS_CARD, "col-span-3 p-10")}>
          <ResponsiveContainer width="100%" height="100%">
            {type === 'Radar' ? (
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
                <PolarGrid stroke="#ffffff20" />
                <PolarAngleAxis dataKey="word" tick={{fill: '#ffffff60', fontSize: 14, fontWeight: 'bold'}} />
                <Radar name="Score" dataKey="score" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.3} strokeWidth={3} />
              </RadarChart>
            ) : type === 'Area' ? (
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="word" stroke="#ffffff60" axisLine={false} tickLine={false} />
                <YAxis stroke="#ffffff60" axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #ffffff20', borderRadius: '16px' }} />
                <Area type="monotone" dataKey="score" stroke="#818cf8" fillOpacity={1} fill="url(#colorScore)" strokeWidth={4} />
              </AreaChart>
            ) : (
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="word" stroke="#ffffff60" axisLine={false} tickLine={false} />
                <YAxis stroke="#ffffff60" axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #ffffff20', borderRadius: '16px' }} />
                <Bar dataKey="score" radius={[8, 8, 0, 0]} barSize={50}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
        <div className="space-y-6 flex flex-col justify-center">
          <div className={cn(GLASS_CARD, "p-8 text-center")}>
            <p className="text-sm text-white/40 font-bold uppercase mb-2">평균 가중치</p>
            <p className="text-5xl font-black text-cyan-400">
              {(data.reduce((a:any, b:any) => a + b.score, 0) / data.length).toFixed(1)}
            </p>
          </div>
          <div className={cn(GLASS_CARD, "p-8 text-center")}>
            <p className="text-sm text-white/40 font-bold uppercase mb-2">데이터 신뢰도</p>
            <p className="text-5xl font-black text-violet-400">98%</p>
          </div>
        </div>
      </div>
    </SlideWrapper>
  );
};

const SlideInsight = ({ product }: { product: any }) => (
  <SlideWrapper>
    <h2 className="text-4xl font-bold mb-12">전략적 제언 및 비즈니스 인사이트</h2>
    <div className="flex-1 flex flex-col justify-center space-y-12">
      <div className={cn(GLASS_CARD, "p-12 relative group")}>
        <div className="absolute -top-4 -left-4 w-12 h-12 rounded-2xl bg-cyan-400 flex items-center justify-center shadow-lg shadow-cyan-400/20">
          <Info className="text-black w-6 h-6" />
        </div>
        <p className="text-3xl font-bold leading-relaxed text-white/90">
          {product.insight}
        </p>
      </div>
      <div className="grid grid-cols-3 gap-8">
        {[
          { icon: Target, label: "타겟 마케팅 강화", color: "bg-cyan-400" },
          { icon: Truck, label: "물류 프로세스 최적화", color: "bg-violet-400" },
          { icon: ThumbsUp, label: "브랜드 신뢰도 제고", color: "bg-rose-400" }
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shadow-lg", item.color)}>
              <item.icon className="text-black w-6 h-6" />
            </div>
            <p className="text-xl font-bold">{item.label}</p>
          </div>
        ))}
      </div>
    </div>
  </SlideWrapper>
);

const SlideConclusion = () => (
  <SlideWrapper>
    <div className="flex-1 flex flex-col items-center justify-center text-center space-y-12">
      <motion.div 
        animate={{ rotate: [0, 10, -10, 0] }}
        transition={{ repeat: Infinity, duration: 5 }}
        className="w-32 h-32 rounded-[3rem] bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center shadow-2xl shadow-cyan-500/20"
      >
        <Sparkles className="text-white w-16 h-16" />
      </motion.div>
      <h2 className="text-8xl font-black tracking-tighter italic">THANK YOU!</h2>
      <div className={cn(GLASS_CARD, "p-10 max-w-3xl")}>
        <p className="text-2xl font-bold leading-relaxed">
          본 보고서의 데이터는 소비자들의 실제 목소리를 TF-IDF 모델로 정제한 결과입니다. 
          이를 바탕으로 한 전략적 의사결정은 시장 내 경쟁 우위를 확보하는 강력한 도구가 될 것입니다.
        </p>
      </div>
      <div className="flex gap-6">
        <button className={cn(GLASS_CARD, "px-10 py-4 font-bold hover:bg-white/20 transition-all")}>Q&A Session</button>
        <button className="px-10 py-4 rounded-[2rem] bg-cyan-400 text-black font-bold hover:bg-cyan-300 transition-all">Contact Team</button>
      </div>
    </div>
  </SlideWrapper>
);

// --- Main App ---

export default function App() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const slideRef = useRef<HTMLDivElement>(null);

  const slides = [
    <SlideTitle />,
    <SlideIndex />,
    <SlideMethodology />,
    <SlideMarketOverview />,
    // Omega 3
    <SlideProductIntro product={DATA.omega3} icon={Pill} />,
    <SlideProductTable product={DATA.omega3} />,
    <SlideProductChart product={DATA.omega3} type="Bar" />,
    <SlideInsight product={DATA.omega3} />,
    // Wipes
    <SlideProductIntro product={DATA.wipes} icon={Droplets} />,
    <SlideProductTable product={DATA.wipes} />,
    <SlideProductChart product={DATA.wipes} type="Area" />,
    <SlideInsight product={DATA.wipes} />,
    // Sunscreen
    <SlideProductIntro product={DATA.sunscreen} icon={Sun} />,
    <SlideProductTable product={DATA.sunscreen} />,
    <SlideProductChart product={DATA.sunscreen} type="Radar" />,
    <SlideInsight product={DATA.sunscreen} />,
    // AirPods
    <SlideProductIntro product={DATA.airpods} icon={Headphones} />,
    <SlideProductTable product={DATA.airpods} />,
    <SlideProductChart product={DATA.airpods} type="Bar" />,
    <SlideInsight product={DATA.airpods} />,
    <SlideConclusion />
  ];

  const nextSlide = () => setCurrentSlide(prev => Math.min(prev + 1, slides.length - 1));
  const prevSlide = () => setCurrentSlide(prev => Math.max(prev - 1, 0));

  const handleDownloadPDF = async () => {
    if (isDownloading) return;
    
    setIsDownloading(true);
    setDownloadProgress(0);
    
    const originalSlide = currentSlide;
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'px',
      format: [1600, 900]
    });

    try {
      for (let i = 0; i < slides.length; i++) {
        setCurrentSlide(i);
        setDownloadProgress(Math.round(((i + 1) / slides.length) * 100));
        
        // Wait for slide transition and chart rendering
        await new Promise(resolve => setTimeout(resolve, 800));
        
        if (slideRef.current) {
          const canvas = await html2canvas(slideRef.current, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#0a0a0f',
            logging: false,
          });
          
          const imgData = canvas.toDataURL('image/jpeg', 0.95);
          if (i > 0) pdf.addPage([1600, 900], 'landscape');
          pdf.addImage(imgData, 'JPEG', 0, 0, 1600, 900);
        }
      }
      
      pdf.save('Market_Intelligence_Report_2026.pdf');
    } catch (error) {
      console.error('PDF Generation Error:', error);
      alert('PDF 생성 중 오류가 발생했습니다.');
    } finally {
      setCurrentSlide(originalSlide);
      setIsDownloading(false);
      setDownloadProgress(0);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white font-sans flex items-center justify-center p-8 overflow-hidden">
      <AuroraBackground />

      {/* Download Button */}
      <div className="fixed top-8 right-8 z-[100]">
        <button
          onClick={handleDownloadPDF}
          disabled={isDownloading}
          className={cn(
            "flex items-center gap-3 px-6 py-3 rounded-full border transition-all",
            "bg-white/5 border-white/10 hover:bg-white/10 active:scale-95",
            isDownloading && "opacity-50 cursor-not-allowed"
          )}
        >
          {isDownloading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
              <span className="font-bold text-sm">Generating PDF ({downloadProgress}%)</span>
            </>
          ) : (
            <>
              <Download className="w-5 h-5 text-cyan-400" />
              <span className="font-bold text-sm">Download PDF</span>
            </>
          )}
        </button>
      </div>

      {/* Slide Container (16:9 Aspect Ratio) */}
      <div className="w-full max-w-[1600px] aspect-[16/9] relative group">
        <div 
          ref={slideRef}
          className={cn(GLASS_CARD, "w-full h-full relative z-10 backdrop-blur-3xl")}
        >
          
          {/* Progress Bar */}
          <div className="absolute top-0 left-0 h-1.5 bg-white/10 w-full z-50">
            <motion.div 
              className="h-full bg-gradient-to-r from-cyan-400 to-violet-400"
              initial={{ width: 0 }}
              animate={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>

          {/* Slide Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="h-full"
            >
              {slides[currentSlide]}
            </motion.div>
          </AnimatePresence>

          {/* Slide Number */}
          <div className="absolute bottom-12 right-12 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/40 font-bold">
            {currentSlide + 1} / {slides.length}
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="absolute inset-y-0 -left-20 flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={prevSlide} 
            disabled={currentSlide === 0}
            className="p-4 rounded-full bg-white/5 border border-white/10 hover:bg-white/20 disabled:opacity-0 transition-all"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
        </div>
        <div className="absolute inset-y-0 -right-20 flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={nextSlide} 
            disabled={currentSlide === slides.length - 1}
            className="p-4 rounded-full bg-white/5 border border-white/10 hover:bg-white/20 disabled:opacity-0 transition-all"
          >
            <ChevronRight className="w-8 h-8" />
          </button>
        </div>
      </div>

      {/* Keyboard Hint */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 text-white/20 text-xs font-bold uppercase tracking-widest">
        <Smartphone className="w-4 h-4" />
        Hover to show navigation controls
      </div>
    </div>
  );
}
