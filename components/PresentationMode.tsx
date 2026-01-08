
import React, { useState, useEffect } from 'react';
import { 
  X, ChevronLeft, ChevronRight, Maximize2, 
  TrendingUp, ShieldAlert, Link2, PlayCircle, 
  Target, Zap, Calendar, Download, Monitor
} from 'lucide-react';
import { AnalysisResult } from '../types';
import MarkdownRenderer from './MarkdownRenderer';
import InvestmentCharts from './InvestmentCharts';

interface PresentationModeProps {
  result: AnalysisResult;
  onClose: () => void;
}

const PresentationMode: React.FC<PresentationModeProps> = ({ result, onClose }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // 簡報結構定義
  const slides = [
    {
      type: 'cover',
      title: '產業解構與投資戰略報告',
      subtitle: result.strategicVerdict,
      icon: <Target size={64} className="text-blue-500" />
    },
    {
      type: 'content',
      title: '核心洞察 (Key Insights)',
      content: result.keyInsights,
      icon: <TrendingUp className="text-blue-400" />
    },
    {
      type: 'content',
      title: '潛在風險與二階效應',
      content: result.hiddenRisks,
      icon: <ShieldAlert className="text-amber-500" />
    },
    {
      type: 'content',
      title: '聯動鏈發現 (Supply Chain)',
      content: result.unsaidPlayers,
      icon: <Link2 className="text-purple-500" />
    },
    {
      type: 'content',
      title: '操盤指南：核心持股策略',
      content: result.investorPlaybook.split('B. 衛星戰術策略')[0],
      icon: <Zap className="text-emerald-500" />
    },
    {
      type: 'charts',
      title: '數據可視化與市場預期',
      icon: <Monitor className="text-blue-400" />
    },
    {
      type: 'verdict',
      title: '分析師總結與金句',
      content: result.strategicVerdict,
      icon: <Zap size={48} className="text-blue-500 fill-blue-500/20" />
    }
  ];

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center p-4 lg:p-12 overflow-hidden select-none">
      {/* 頂部控制欄 */}
      <div className="absolute top-0 inset-x-0 h-16 bg-slate-900/50 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-8 z-10">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-1.5 rounded-md">
            <Monitor size={16} className="text-white" />
          </div>
          <span className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase">Alpha Deck Presentation</span>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
            <span className="text-blue-400 font-bold">{currentSlide + 1}</span>
            <span className="opacity-30">/</span>
            <span>{slides.length}</span>
          </div>
          <div className="h-4 w-[1px] bg-slate-800" />
          <div className="flex items-center gap-3">
            <button onClick={toggleFullscreen} className="text-slate-400 hover:text-white transition-colors">
              <Maximize2 size={20} />
            </button>
            <button onClick={onClose} className="bg-white/5 hover:bg-white/10 text-white p-2 rounded-full transition-all">
              <X size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* 簡報主體區域 (16:9) */}
      <div className="w-full max-w-[1400px] aspect-video bg-slate-900 rounded-3xl border border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden relative flex flex-col group">
        
        {/* 背景裝飾 */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-[-10%] right-[-10%] w-1/2 h-1/2 bg-blue-600/30 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] left-[-10%] w-1/2 h-1/2 bg-purple-600/20 blur-[120px] rounded-full" />
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
        </div>

        {/* 簡報進度條 */}
        <div className="absolute bottom-0 left-0 h-1.5 bg-blue-600/20 w-full z-20">
          <div 
            className="h-full bg-blue-500 transition-all duration-500 ease-out shadow-[0_0_10px_#3b82f6]" 
            style={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }} 
          />
        </div>

        {/* 內容渲染 */}
        <div className="flex-1 p-12 lg:p-20 relative z-10 flex flex-col justify-center">
          
          {slides[currentSlide].type === 'cover' && (
            <div className="text-center space-y-8 animate-in zoom-in duration-700">
              <div className="flex justify-center mb-6">
                <div className="p-6 bg-blue-600/10 rounded-full border border-blue-500/20 shadow-2xl shadow-blue-500/10">
                  {slides[currentSlide].icon}
                </div>
              </div>
              <h1 className="text-5xl lg:text-7xl font-black text-white tracking-tight leading-tight">
                {slides[currentSlide].title}
              </h1>
              <div className="h-1 w-24 bg-blue-500 mx-auto rounded-full" />
              <p className="text-xl lg:text-2xl text-slate-400 max-w-3xl mx-auto font-medium leading-relaxed">
                {slides[currentSlide].subtitle}
              </p>
              <div className="pt-12 flex items-center justify-center gap-8 text-slate-500 font-mono text-sm tracking-widest uppercase">
                <div className="flex items-center gap-2"><Calendar size={14} /> {new Date().toLocaleDateString('zh-TW')}</div>
                <div className="flex items-center gap-2"><Target size={14} /> PRO EDITION</div>
              </div>
            </div>
          )}

          {slides[currentSlide].type === 'content' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 h-full items-start animate-in slide-in-from-right-8 duration-500">
              <div className="lg:col-span-4 flex flex-col gap-6">
                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 shadow-xl">
                  {React.cloneElement(slides[currentSlide].icon as React.ReactElement, { size: 32 })}
                </div>
                <h2 className="text-4xl lg:text-5xl font-black text-white leading-tight">
                  {slides[currentSlide].title}
                </h2>
                <div className="h-1.5 w-20 bg-blue-600 rounded-full" />
              </div>
              <div className="lg:col-span-8 bg-black/20 backdrop-blur-sm rounded-3xl p-8 lg:p-12 border border-white/5 overflow-y-auto max-h-[80vh] custom-scrollbar">
                <MarkdownRenderer content={slides[currentSlide].content || ''} />
              </div>
            </div>
          )}

          {slides[currentSlide].type === 'charts' && (
            <div className="h-full flex flex-col animate-in fade-in duration-1000">
              <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center border border-blue-500/20">
                  <Monitor size={24} className="text-blue-400" />
                </div>
                <h2 className="text-4xl font-black text-white">{slides[currentSlide].title}</h2>
              </div>
              <div className="flex-1 bg-black/20 rounded-3xl p-8 border border-white/5">
                <InvestmentCharts 
                  priceHistory={result.priceHistory} 
                  comparisonData={result.comparisonData} 
                />
              </div>
            </div>
          )}

          {slides[currentSlide].type === 'verdict' && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-12 animate-in slide-in-from-bottom-12 duration-700">
              <div className="relative">
                <div className="absolute -inset-8 bg-blue-600/20 blur-[40px] rounded-full animate-pulse" />
                {slides[currentSlide].icon}
              </div>
              <div className="space-y-6 max-w-4xl">
                <h2 className="text-3xl font-bold text-blue-400 uppercase tracking-[0.3em]">Strategic Verdict</h2>
                <p className="text-4xl lg:text-6xl font-black text-white leading-[1.3] drop-shadow-2xl">
                  「 {slides[currentSlide].content} 」
                </p>
              </div>
              <div className="pt-10">
                <button 
                  onClick={onClose}
                  className="px-8 py-4 bg-white text-slate-900 font-black rounded-2xl hover:bg-blue-400 transition-all shadow-[0_20px_40px_rgba(255,255,255,0.1)]"
                >
                  結束簡報模式
                </button>
              </div>
            </div>
          )}

        </div>

        {/* 側邊導航按鈕 (僅在大螢幕顯示) */}
        <button 
          onClick={prevSlide}
          className="absolute left-6 top-1/2 -translate-y-1/2 p-4 bg-white/5 hover:bg-white/10 text-white rounded-full transition-all opacity-0 group-hover:opacity-100 border border-white/10"
        >
          <ChevronLeft size={32} />
        </button>
        <button 
          onClick={nextSlide}
          className="absolute right-6 top-1/2 -translate-y-1/2 p-4 bg-white/10 hover:bg-blue-600 text-white rounded-full transition-all opacity-0 group-hover:opacity-100 border border-white/20 shadow-xl"
        >
          <ChevronRight size={32} />
        </button>
      </div>

      <div className="mt-8 text-slate-600 text-[10px] font-mono tracking-widest uppercase">
        Use arrow keys or space to navigate slides • Press ESC to exit
      </div>
    </div>
  );
};

export default PresentationMode;
