
import React, { useState, useEffect } from 'react';
import { 
  X, ChevronLeft, ChevronRight, Maximize2, 
  TrendingUp, ShieldAlert, Link2, PlayCircle, 
  Target, Zap, Calendar, Monitor, Layout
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

  // 簡報結構定義 - 確保內容抓取更健壯
  const slides = [
    {
      type: 'cover',
      title: 'Alpha Insight 投資戰略報告',
      subtitle: result.strategicVerdict || '深度產業解構與多源交叉分析',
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
      title: '風險評評估 (Risk Matrix)',
      content: result.hiddenRisks,
      icon: <ShieldAlert className="text-amber-500" />
    },
    {
      type: 'content',
      title: '聯動鏈發現 (Mapping)',
      content: result.unsaidPlayers,
      icon: <Link2 className="text-purple-500" />
    },
    {
      type: 'content',
      title: '實戰攻略 (Investor Playbook)',
      content: result.investorPlaybook,
      icon: <Zap className="text-emerald-500" />
    },
    {
      type: 'charts',
      title: '市場預測與數據可視化',
      icon: <Monitor className="text-blue-400" />
    },
    {
      type: 'verdict',
      title: '戰略總結 (Strategic Verdict)',
      content: result.strategicVerdict,
      icon: <Zap size={48} className="text-blue-500 fill-blue-500/20" />
    }
  ];

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        nextSlide();
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
      }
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
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center p-4 lg:p-8 overflow-hidden select-none">
      {/* 頂部控制欄 */}
      <div className="absolute top-0 inset-x-0 h-16 bg-slate-900/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-8 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-1.5 rounded-lg shadow-lg shadow-blue-900/20">
            <Layout size={18} className="text-white" />
          </div>
          <span className="text-sm font-bold tracking-widest text-slate-200 uppercase">Alpha Deck System</span>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-1.5">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  currentSlide === idx ? 'bg-blue-500 w-8' : 'bg-slate-700 hover:bg-slate-500'
                }`}
              />
            ))}
          </div>
          <div className="h-4 w-[1px] bg-slate-800" />
          <div className="flex items-center gap-4">
            <button onClick={toggleFullscreen} className="text-slate-400 hover:text-white transition-colors" title="全螢幕">
              <Maximize2 size={18} />
            </button>
            <button onClick={onClose} className="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white px-3 py-1 rounded-lg text-xs font-bold transition-all border border-red-500/20">
              CLOSE
            </button>
          </div>
        </div>
      </div>

      {/* 簡報主體區域 (16:9) */}
      <div className="w-full max-w-[1280px] aspect-video bg-slate-900 rounded-[2.5rem] border border-white/10 shadow-[0_40px_100px_rgba(0,0,0,0.8)] overflow-hidden relative flex flex-col group">
        
        {/* 背景裝飾 */}
        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div className="absolute top-[-15%] right-[-10%] w-[60%] h-[60%] bg-blue-600/20 blur-[150px] rounded-full animate-pulse" />
          <div className="absolute bottom-[-15%] left-[-10%] w-[60%] h-[60%] bg-purple-600/10 blur-[150px] rounded-full" />
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff05_1px,transparent_1px)] [background-size:20px_20px]" />
        </div>

        {/* 內容渲染 */}
        <div className="flex-1 p-10 lg:p-16 relative z-10 flex flex-col justify-center">
          
          {slides[currentSlide].type === 'cover' && (
            <div className="text-center space-y-10 animate-in zoom-in-95 fade-in duration-700">
              <div className="flex justify-center">
                <div className="p-8 bg-blue-600/10 rounded-[2rem] border border-blue-500/20 shadow-inner">
                  {slides[currentSlide].icon}
                </div>
              </div>
              <div className="space-y-4">
                <h1 className="text-5xl lg:text-7xl font-black text-white tracking-tighter leading-tight drop-shadow-sm">
                  {slides[currentSlide].title}
                </h1>
                <div className="h-1.5 w-32 bg-blue-500 mx-auto rounded-full shadow-[0_0_20px_rgba(59,130,246,0.5)]" />
              </div>
              <p className="text-xl lg:text-3xl text-slate-300 max-w-4xl mx-auto font-medium leading-relaxed italic opacity-90">
                "{slides[currentSlide].subtitle}"
              </p>
              <div className="pt-16 flex items-center justify-center gap-10 text-slate-500 font-mono text-xs tracking-[0.3em] uppercase">
                <div className="flex items-center gap-2"><Calendar size={14} /> {new Date().toLocaleDateString('zh-TW')}</div>
                <div className="flex items-center gap-2 px-3 py-1 border border-slate-800 rounded-md">CONFIDENTIAL</div>
              </div>
            </div>
          )}

          {slides[currentSlide].type === 'content' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 h-full items-start animate-in slide-in-from-right-12 fade-in duration-500">
              <div className="lg:col-span-4 flex flex-col gap-8 pt-4">
                <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center border border-white/10 shadow-2xl backdrop-blur-md">
                  {/* Fix: Cast icon to React.ReactElement with size prop to resolve TypeScript error */}
                  {React.cloneElement(slides[currentSlide].icon as React.ReactElement<{ size?: number }>, { size: 40 })}
                </div>
                <div className="space-y-2">
                  <h2 className="text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
                    {slides[currentSlide].title}
                  </h2>
                  <div className="h-2 w-24 bg-blue-600 rounded-full shadow-lg shadow-blue-900/40" />
                </div>
                <div className="mt-auto hidden lg:block text-slate-600 font-mono text-xs uppercase tracking-widest">
                  Alpha Deck / Slide {currentSlide + 1}
                </div>
              </div>
              <div className="lg:col-span-8 bg-slate-800/40 backdrop-blur-xl rounded-[2.5rem] p-8 lg:p-12 border border-white/5 overflow-y-auto max-h-[65vh] shadow-inner custom-scrollbar">
                <MarkdownRenderer content={slides[currentSlide].content || ''} />
              </div>
            </div>
          )}

          {slides[currentSlide].type === 'charts' && (
            <div className="h-full flex flex-col animate-in fade-in zoom-in-95 duration-700">
              <div className="flex items-center gap-5 mb-8">
                <div className="w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center border border-blue-500/20 shadow-lg">
                  <Monitor size={28} className="text-blue-400" />
                </div>
                <h2 className="text-4xl lg:text-5xl font-black text-white tracking-tight">{slides[currentSlide].title}</h2>
              </div>
              <div className="flex-1 bg-slate-800/30 backdrop-blur-md rounded-[2.5rem] p-10 border border-white/5 shadow-inner">
                <InvestmentCharts 
                  priceHistory={result.priceHistory} 
                  comparisonData={result.comparisonData} 
                />
              </div>
            </div>
          )}

          {slides[currentSlide].type === 'verdict' && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-16 animate-in slide-in-from-bottom-12 duration-700">
              <div className="relative">
                <div className="absolute -inset-12 bg-blue-600/30 blur-[60px] rounded-full animate-pulse" />
                <div className="relative z-10 p-10 bg-blue-600 rounded-full shadow-[0_0_50px_rgba(59,130,246,0.5)]">
                  {slides[currentSlide].icon}
                </div>
              </div>
              <div className="space-y-8 max-w-5xl">
                <h2 className="text-2xl font-bold text-blue-400 uppercase tracking-[0.5em] opacity-80">Strategic Verdict</h2>
                <p className="text-4xl lg:text-7xl font-black text-white leading-[1.2] tracking-tight drop-shadow-2xl">
                  {slides[currentSlide].content}
                </p>
              </div>
              <div className="pt-8">
                <div className="inline-block px-6 py-2 border-y border-white/10 text-slate-500 font-mono text-sm tracking-widest uppercase">
                  End of Presentation
                </div>
              </div>
            </div>
          )}

        </div>

        {/* 導航按鈕 - 增強可見度 */}
        <button 
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 p-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl transition-all border border-white/5 backdrop-blur-sm z-30"
          title="Previous Slide"
        >
          <ChevronLeft size={28} />
        </button>
        <button 
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-4 bg-blue-600/80 hover:bg-blue-500 text-white rounded-2xl transition-all shadow-xl shadow-blue-900/40 z-30 border border-blue-400/20"
          title="Next Slide"
        >
          <ChevronRight size={28} />
        </button>

        {/* 底部行動裝置導覽點 */}
        <div className="absolute bottom-6 inset-x-0 flex justify-center gap-2 md:hidden">
          {slides.map((_, idx) => (
            <div key={idx} className={`w-2 h-2 rounded-full ${currentSlide === idx ? 'bg-blue-500' : 'bg-slate-700'}`} />
          ))}
        </div>
      </div>

      <div className="mt-6 text-slate-500 text-[10px] font-mono tracking-[0.4em] uppercase opacity-50 flex items-center gap-3">
        <span>Arrow Keys to Navigate</span>
        <span className="w-1 h-1 bg-slate-700 rounded-full" />
        <span>Space to Advance</span>
        <span className="w-1 h-1 bg-slate-700 rounded-full" />
        <span>ESC to Exit</span>
      </div>
    </div>
  );
};

export default PresentationMode;
