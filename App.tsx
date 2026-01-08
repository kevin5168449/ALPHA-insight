
import React, { useState, useEffect, useRef } from 'react';
import { 
  TrendingUp, 
  ShieldAlert, 
  Link2, 
  PlayCircle, 
  Zap, 
  History, 
  Plus, 
  Search,
  LayoutDashboard,
  Loader2,
  ChevronRight,
  Target,
  Globe,
  ExternalLink,
  FileText,
  Trash2,
  Upload,
  Layers,
  Link as LinkIcon,
  FileSearch,
  Monitor,
  Sparkles,
  ArrowRight,
  X,
  AlertCircle,
  Activity,
  Flame,
  CheckCircle2
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import { analyzeSources } from './services/geminiService';
import { AnalysisResult, AnalysisHistory, InputSource, MetricNode } from './types';
import MarkdownRenderer from './components/MarkdownRenderer';
import InvestmentCharts from './components/InvestmentCharts';
import PresentationMode from './components/PresentationMode';

// 初始化 PDF Worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs`;

const App: React.FC = () => {
  const [sources, setSources] = useState<InputSource[]>([{ id: '1', name: '文字分析區', content: '', type: 'text' }]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<AnalysisHistory[]>([]);
  const [activeTab, setActiveTab] = useState<'insights' | 'risks' | 'players' | 'playbook'>('insights');
  const [error, setError] = useState<string | null>(null);
  const [showPresentation, setShowPresentation] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('alpha_insight_history_v4');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const addSource = (type: 'text' | 'url' = 'text') => {
    const newId = Date.now().toString();
    setSources([...sources, { 
      id: newId, 
      name: type === 'url' ? '網址連結' : `文字來源 ${sources.length + 1}`, 
      content: '', 
      type 
    }]);
  };

  const removeSource = (id: string) => {
    if (sources.length === 1) {
      setSources([{ id: Date.now().toString(), name: '文字分析區', content: '', type: 'text' }]);
      return;
    }
    setSources(sources.filter(s => s.id !== id));
  };

  const updateSource = (id: string, content: string) => {
    setSources(sources.map(s => s.id === id ? { ...s, content } : s));
  };

  const updateSourceName = (id: string, name: string) => {
    setSources(sources.map(s => s.id === id ? { ...s, name } : s));
  };

  const extractPdfText = async (data: ArrayBuffer): Promise<string> => {
    const loadingTask = pdfjsLib.getDocument({ data });
    const pdf = await loadingTask.promise;
    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item: any) => item.str).join(' ');
      fullText += pageText + '\n';
    }
    return fullText;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      
      if (file.type === 'application/pdf') {
        reader.onload = async (event) => {
          try {
            const arrayBuffer = event.target?.result as ArrayBuffer;
            const content = await extractPdfText(arrayBuffer);
            const newSource: InputSource = {
              id: Date.now().toString() + Math.random(),
              name: file.name,
              content,
              type: 'pdf'
            };
            setSources(prev => {
              if (prev.length === 1 && prev[0].content === '' && prev[0].type === 'text') return [newSource];
              return [...prev, newSource];
            });
          } catch (err) {
            setError(`PDF 解析失敗: ${file.name}`);
          }
        };
        reader.readAsArrayBuffer(file);
      } else {
        reader.onload = (event) => {
          const content = event.target?.result as string;
          const newSource: InputSource = {
            id: Date.now().toString() + Math.random(),
            name: file.name,
            content,
            type: 'file'
          };
          setSources(prev => {
             if (prev.length === 1 && prev[0].content === '' && prev[0].type === 'text') return [newSource];
              return [...prev, newSource];
          });
        };
        reader.readAsText(file);
      }
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async (specificSources?: InputSource[]) => {
    const targetSources = (specificSources || sources).filter(s => {
      if (s.type === 'url') return s.content.trim().startsWith('http');
      return s.content.trim().length > 20;
    });
    
    if (targetSources.length === 0) {
      setError("分析中斷：請提供有效的分析資料（PDF、連結或文字內容）。");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeSources(targetSources);
      setCurrentResult(result);
      
      const isCross = targetSources.length > 1;
      const newHistoryItem: AnalysisHistory = {
        id: Date.now().toString(),
        title: isCross ? `交叉解構 (${targetSources.length} 來源)` : `專項深度: ${targetSources[0].name}`,
        sources: targetSources,
        result,
        date: new Date().toLocaleDateString('zh-TW', { hour: '2-digit', minute: '2-digit' })
      };

      const updatedHistory = [newHistoryItem, ...history].slice(0, 15);
      setHistory(updatedHistory);
      localStorage.setItem('alpha_insight_history_v4', JSON.stringify(updatedHistory));
      setActiveTab('insights');
    } catch (err: any) {
      setError(err.message || '分析引擎遇到問題，請嘗試重試。');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const loadFromHistory = (item: AnalysisHistory) => {
    setCurrentResult(item.result);
    setSources(item.sources);
    setActiveTab('insights');
  };

  return (
    <div className="flex h-screen overflow-hidden text-slate-200 bg-slate-950">
      {showPresentation && currentResult && (
        <PresentationMode result={currentResult} onClose={() => setShowPresentation(false)} />
      )}

      <aside className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col hidden lg:flex">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/40">
            <Layers className="text-white" size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">Alpha Insight</h1>
            <p className="text-[10px] text-blue-400 uppercase tracking-[0.2em] font-black">Professional Station</p>
          </div>
        </div>

        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
              <History size={14} /> 歷史解構報告
            </span>
          </div>
          <div className="space-y-2">
            {history.length === 0 ? (
              <p className="text-sm text-slate-600 px-2 italic">尚無歷史報告</p>
            ) : history.map((item) => (
              <button
                key={item.id}
                onClick={() => loadFromHistory(item)}
                className="w-full text-left p-3 rounded-xl hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-all group"
              >
                <div className="text-xs font-bold text-slate-300 truncate group-hover:text-blue-400">{item.title}</div>
                <div className="text-[10px] text-slate-500 mt-1 font-mono">{item.date}</div>
              </button>
            ))}
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative overflow-hidden">
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-2 text-slate-400">
            <FileSearch size={18} />
            <span className="text-sm font-bold tracking-tight">避險基金級產業解構儀 <span className="text-blue-500/80 mx-2">|</span> Alpha v4.2</span>
          </div>
          <div className="flex items-center gap-4">
            {currentResult && !isAnalyzing && (
              <button onClick={() => setShowPresentation(true)} className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-lg shadow-blue-900/20">
                <Monitor size={14} /> 簡報模式
              </button>
            )}
            <button onClick={() => { setCurrentResult(null); setSources([{ id: '1', name: '文字分析區', content: '', type: 'text' }]); }} className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 transition-all">
              <Plus size={14} /> 新分析
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 lg:p-10 max-w-7xl mx-auto w-full">
          {!currentResult && !isAnalyzing ? (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="max-w-3xl">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles size={20} className="text-blue-400" />
                  <span className="text-xs font-bold text-blue-500 uppercase tracking-[0.3em]">Quantitative Risk Management</span>
                </div>
                <h2 className="text-4xl lg:text-5xl font-black text-white mb-4 tracking-tighter italic">戰略量化與邊際壓力測試</h2>
                <p className="text-slate-400 text-lg leading-relaxed">
                  超越共識，專注於「如果發生黑天鵝，該如何撤退」。請上傳財報、連結或情報文字，我們將為您計算勝率與關鍵失效觸發點。
                </p>
              </div>
              
              <div className="grid grid-cols-1 gap-6">
                {sources.map((source) => (
                  <div key={source.id} className="bg-slate-900 rounded-[2rem] border border-slate-800 shadow-2xl overflow-hidden group hover:border-blue-500/30 transition-all">
                    <div className="px-8 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-800/20">
                      <div className="flex items-center gap-3 flex-1">
                        <div className={`p-2 rounded-lg ${source.type === 'pdf' ? 'bg-red-500/10 text-red-400' : source.type === 'url' ? 'bg-green-500/10 text-green-400' : 'bg-blue-500/10 text-blue-400'}`}>
                          {source.type === 'pdf' ? <FileText size={18} /> : source.type === 'url' ? <LinkIcon size={18} /> : <FileText size={18} />}
                        </div>
                        <input 
                          type="text" 
                          value={source.name}
                          onChange={(e) => updateSourceName(source.id, e.target.value)}
                          className="bg-transparent border-none focus:ring-0 text-sm font-black text-slate-200 w-full placeholder-slate-700 uppercase tracking-widest"
                        />
                      </div>
                      <div className="flex items-center gap-4">
                        <button onClick={() => handleAnalyze([source])} className="text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full bg-blue-600/10 text-blue-400 hover:bg-blue-600 hover:text-white transition-all border border-blue-500/20 flex items-center gap-2">
                          專項解構 <ArrowRight size={12} />
                        </button>
                        <button onClick={() => removeSource(source.id)} className="text-slate-600 hover:text-red-500 p-1 transition-colors">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                    <div className="p-8">
                      {source.type === 'url' ? (
                        <input 
                          type="url"
                          value={source.content}
                          onChange={(e) => updateSource(source.id, e.target.value)}
                          placeholder="請貼上研究連結或新聞網址..."
                          className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-blue-400 outline-none font-medium text-lg"
                        />
                      ) : (
                        <textarea
                          value={source.content}
                          onChange={(e) => updateSource(source.id, e.target.value)}
                          placeholder={source.type === 'pdf' ? "PDF 內容已解讀..." : "貼上情報內容，我們將進行壓力測試..."}
                          className="w-full h-40 bg-transparent border-none focus:ring-0 text-slate-300 resize-none font-mono text-sm leading-relaxed"
                        />
                      )}
                    </div>
                  </div>
                ))}
                
                <div className="flex flex-wrap items-center justify-between gap-6 py-4">
                  <div className="flex items-center gap-3">
                    <button onClick={() => addSource('text')} className="flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold transition-all">
                      <Plus size={16} /> 文字
                    </button>
                    <button onClick={() => addSource('url')} className="flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold transition-all">
                      <LinkIcon size={16} /> 連結
                    </button>
                    <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold transition-all">
                      <Upload size={16} /> PDF
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} multiple accept=".txt,.md,.pdf,.csv" className="hidden" />
                  </div>
                  <button onClick={() => handleAnalyze()} disabled={isAnalyzing} className="flex items-center gap-3 bg-white text-slate-950 px-12 py-5 rounded-[2rem] font-black transition-all shadow-2xl shadow-white/5 transform hover:scale-105 active:scale-95 disabled:opacity-50">
                    <Zap size={20} fill="currentColor" />
                    執行專業交叉解讀
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* 分析結果頂部摘要 */}
                <div className="bg-gradient-to-br from-slate-900 to-slate-950 rounded-[2.5rem] p-10 border border-white/5 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 flex flex-col items-end">
                     <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">戰略成功機率</div>
                     <div className="text-4xl font-black text-blue-400 font-mono">{isAnalyzing ? '--%' : currentResult?.successProbability}</div>
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="px-4 py-1 bg-blue-600 text-white text-[10px] font-black rounded-full uppercase tracking-widest">
                        Strategic Verdict
                      </div>
                    </div>
                    <h2 className="text-3xl md:text-5xl font-black text-white leading-[1.2] tracking-tighter max-w-4xl italic">
                      {isAnalyzing ? "正在掃描二階風險與計算指標..." : currentResult?.strategicVerdict}
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
                  <div className="lg:col-span-1 space-y-3">
                    {[
                      { id: 'insights', label: '核心解構', icon: TrendingUp, color: 'text-blue-400' },
                      { id: 'risks', label: '風險與監測', icon: ShieldAlert, color: 'text-red-500' },
                      { id: 'players', label: '聯動發現', icon: Link2, color: 'text-purple-500' },
                      { id: 'playbook', label: '實戰攻略', icon: PlayCircle, color: 'text-emerald-500' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`w-full flex items-center justify-between p-5 rounded-2xl border transition-all ${
                          activeTab === tab.id 
                            ? 'bg-white text-slate-950 border-white shadow-xl shadow-white/5 scale-105 z-10' 
                            : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <tab.icon size={20} className={activeTab === tab.id ? 'text-slate-950' : tab.color} />
                          <span className="font-black text-sm uppercase tracking-widest">{tab.label}</span>
                        </div>
                        {activeTab === tab.id && <ChevronRight size={18} />}
                      </button>
                    ))}
                  </div>

                  <div className="lg:col-span-3">
                    <div className="bg-slate-900/60 backdrop-blur-xl border border-white/5 rounded-[3rem] p-8 lg:p-12 shadow-2xl relative min-h-[600px]">
                      {isAnalyzing ? (
                        <div className="flex flex-col items-center justify-center h-full py-24 space-y-8 text-center">
                          <Loader2 className="animate-spin text-blue-500" size={64} />
                          <p className="text-xl font-black text-white uppercase tracking-widest">分析引擎運算中...</p>
                        </div>
                      ) : (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                          {activeTab === 'insights' && <MarkdownRenderer content={currentResult?.keyInsights || ''} />}
                          
                          {activeTab === 'risks' && (
                            <div className="space-y-12">
                              {/* KPI 觀測站 */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {currentResult?.metricsWatchlist.map((metric, i) => (
                                  <div key={i} className="p-6 bg-slate-950/50 rounded-3xl border border-slate-800 flex flex-col justify-between">
                                    <div className="flex items-center justify-between mb-4">
                                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{metric.name}</span>
                                      <Activity size={14} className={metric.status === 'normal' ? 'text-emerald-500' : metric.status === 'warning' ? 'text-amber-500' : 'text-red-500'} />
                                    </div>
                                    <div className="space-y-1 mb-4">
                                      <div className="text-2xl font-black text-white">{metric.current}</div>
                                      <div className="text-[10px] text-slate-600 font-bold uppercase">警戒閾值: {metric.threshold}</div>
                                    </div>
                                    <div className="text-[10px] text-slate-400 font-medium leading-tight">
                                      {metric.impact}
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {/* 失效觸發條件 */}
                              <div className="p-8 bg-red-500/5 rounded-3xl border border-red-500/20">
                                <h3 className="text-xl font-black text-red-500 uppercase tracking-widest mb-6 flex items-center gap-3">
                                  <Flame size={24} /> 戰略失效觸發條件 (Exit Triggers)
                                </h3>
                                <MarkdownRenderer content={currentResult?.failureTriggers || ''} />
                              </div>

                              {/* 深度風險分析 */}
                              <div>
                                <h4 className="text-sm font-black text-slate-500 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
                                  <ShieldAlert size={18} className="text-amber-500" /> 隱藏財務與運營風險
                                </h4>
                                <MarkdownRenderer content={currentResult?.hiddenRisks || ''} />
                              </div>
                            </div>
                          )}

                          {activeTab === 'players' && <MarkdownRenderer content={currentResult?.unsaidPlayers || ''} />}
                          
                          {activeTab === 'playbook' && (
                            <div className="space-y-10">
                              <MarkdownRenderer content={currentResult?.investorPlaybook || ''} />
                              <div className="pt-8 border-t border-slate-800">
                                <InvestmentCharts priceHistory={currentResult?.priceHistory || []} comparisonData={currentResult?.comparisonData || []} />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
            </div>
          )}
        </div>

        {error && (
          <div className="fixed bottom-10 right-10 bg-slate-950 border-2 border-red-500/50 text-white p-6 rounded-[2rem] flex items-center gap-4 shadow-2xl z-[200]">
            <AlertCircle className="text-red-500 shrink-0" size={32} />
            <div>
              <p className="text-sm font-black uppercase tracking-widest text-red-500">戰略提示</p>
              <p className="text-xs text-slate-300 mt-1 max-w-xs">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="ml-6 p-2 hover:bg-white/10 rounded-full transition-colors"><X size={20} /></button>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
