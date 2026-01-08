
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
  Monitor
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import { analyzeMultiSource } from './services/geminiService';
import { AnalysisResult, AnalysisHistory, InputSource } from './types';
import MarkdownRenderer from './components/MarkdownRenderer';
import InvestmentCharts from './components/InvestmentCharts';
import PresentationMode from './components/PresentationMode';

// 初始化 PDF Worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs`;

const App: React.FC = () => {
  const [sources, setSources] = useState<InputSource[]>([{ id: '1', name: '主要分析資料', content: '', type: 'text' }]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<AnalysisHistory[]>([]);
  const [activeTab, setActiveTab] = useState<'insights' | 'risks' | 'players' | 'playbook'>('insights');
  const [error, setError] = useState<string | null>(null);
  const [showPresentation, setShowPresentation] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('alpha_insight_history_v3');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const addSource = (type: 'text' | 'url' = 'text') => {
    const newId = Date.now().toString();
    setSources([...sources, { 
      id: newId, 
      name: type === 'url' ? '請輸入標的網址' : `資料來源 ${sources.length + 1}`, 
      content: '', 
      type 
    }]);
  };

  const removeSource = (id: string) => {
    if (sources.length === 1) return;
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
            setSources(prev => [...prev, newSource]);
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
          setSources(prev => [...prev, newSource]);
        };
        reader.readAsText(file);
      }
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async () => {
    const validSources = sources.filter(s => 
      (s.type === 'url' && s.content.startsWith('http')) || s.content.trim().length > 5
    );
    
    if (validSources.length === 0) {
      setError("請提供有效的內容或 URL 進行交叉分析。");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeMultiSource(validSources);
      setCurrentResult(result);
      
      const newHistoryItem: AnalysisHistory = {
        id: Date.now().toString(),
        title: validSources.length > 1 
          ? `深度聯動分析 (${validSources.length} 來源)` 
          : validSources[0].name,
        sources: validSources,
        result,
        date: new Date().toLocaleDateString('zh-TW', { hour: '2-digit', minute: '2-digit' })
      };

      const updatedHistory = [newHistoryItem, ...history].slice(0, 10);
      setHistory(updatedHistory);
      localStorage.setItem('alpha_insight_history_v3', JSON.stringify(updatedHistory));
      setActiveTab('insights');
    } catch (err: any) {
      setError(err.message || '分析過程中發生錯誤');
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
    <div className="flex h-screen overflow-hidden text-slate-200">
      {/* 簡報模式 Overlay */}
      {showPresentation && currentResult && (
        <PresentationMode 
          result={currentResult} 
          onClose={() => setShowPresentation(false)} 
        />
      )}

      {/* Sidebar */}
      <aside className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col hidden lg:flex">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-900/40">
            <Layers className="text-white" size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">Alpha Insight</h1>
            <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Pro Intel Workstation</p>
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
                className="w-full text-left p-3 rounded-lg hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-all group"
              >
                <div className="text-sm font-medium text-slate-300 truncate group-hover:text-blue-400">{item.title}</div>
                <div className="text-xs text-slate-500 mt-1">{item.date}</div>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-slate-950">
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-2 text-slate-400">
            <FileSearch size={18} />
            <span className="text-sm font-medium">多維度產業分析工作台</span>
          </div>
          
          <div className="flex items-center gap-4">
            {currentResult && !isAnalyzing && (
              <button 
                onClick={() => setShowPresentation(true)}
                className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/30 font-bold text-xs transition-all shadow-lg shadow-blue-900/10"
              >
                <Monitor size={14} /> 進入簡報展示模式
              </button>
            )}
            <button 
              onClick={() => { setCurrentResult(null); setSources([{ id: '1', name: '主要分析資料', content: '', type: 'text' }]); }}
              className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1 px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 transition-all"
            >
              <Plus size={14} /> 重置
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 max-w-6xl mx-auto w-full">
          {!currentResult && !isAnalyzing ? (
            <div className="space-y-8 max-w-4xl mx-auto">
              <div className="text-center">
                <h2 className="text-4xl font-black text-white mb-4 tracking-tight">PDF 與即時網頁交叉分析</h2>
                <p className="text-slate-400 text-lg">
                  支援 PDF 財報解析與網址即時追蹤，AI 將從多份異質數據中提煉出關鍵阿爾法 (Alpha)。
                </p>
              </div>
              
              <div className="space-y-4">
                {sources.map((source, index) => (
                  <div key={source.id} className="bg-slate-900 rounded-2xl border border-slate-800 shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="px-6 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-800/30">
                      <div className="flex items-center gap-2 flex-1">
                        {source.type === 'pdf' ? <FileText size={16} className="text-red-400" /> : 
                         source.type === 'url' ? <LinkIcon size={16} className="text-green-400" /> :
                         <FileText size={16} className="text-blue-400" />}
                        <input 
                          type="text" 
                          value={source.name}
                          onChange={(e) => updateSourceName(source.id, e.target.value)}
                          className="bg-transparent border-none focus:ring-0 text-sm font-bold text-slate-300 w-full"
                          placeholder="來源標註..."
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-widest bg-slate-700 text-slate-300`}>
                          {source.type}
                        </span>
                        <button onClick={() => removeSource(source.id)} className="text-slate-500 hover:text-red-400 p-1">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    {source.type === 'url' ? (
                      <div className="p-6 bg-slate-900/50">
                        <input 
                          type="url"
                          value={source.content}
                          onChange={(e) => updateSource(source.id, e.target.value)}
                          placeholder="請輸入網址，例如: https://news.google.com/..."
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-blue-400 focus:ring-1 focus:ring-blue-500 transition-all outline-none"
                        />
                        <p className="mt-2 text-[10px] text-slate-500 italic flex items-center gap-1">
                          <Zap size={10} /> 系統將使用 Google Search 工具同步該網址之最新資訊。
                        </p>
                      </div>
                    ) : (
                      <textarea
                        value={source.content}
                        onChange={(e) => updateSource(source.id, e.target.value)}
                        placeholder={source.type === 'pdf' ? "PDF 內容已提取於此，可手動補充..." : "貼上文字內容..."}
                        className="w-full h-40 bg-transparent border-none focus:ring-0 text-slate-300 p-6 resize-none placeholder-slate-600 font-mono text-sm leading-relaxed"
                      />
                    )}
                  </div>
                ))}
                
                <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
                  <div className="flex items-center gap-2">
                    <button onClick={() => addSource('text')} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700 hover:bg-blue-500/10 text-slate-300 text-xs font-bold transition-all">
                      <Plus size={14} /> 新增文字
                    </button>
                    <button onClick={() => addSource('url')} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700 hover:bg-green-500/10 text-slate-300 text-xs font-bold transition-all">
                      <LinkIcon size={14} /> 加入網址
                    </button>
                    <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700 hover:bg-red-500/10 text-slate-300 text-xs font-bold transition-all">
                      <Upload size={14} /> 上傳 PDF/文件
                    </button>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload} 
                      multiple 
                      accept=".txt,.md,.pdf,.csv"
                      className="hidden" 
                    />
                  </div>
                  
                  <button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="flex items-center gap-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-10 py-4 rounded-2xl font-black transition-all shadow-2xl shadow-blue-900/40 transform hover:scale-105 active:scale-95"
                  >
                    <Zap size={20} fill="currentColor" />
                    執行深度交叉分析
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
               {/* 來源圖標摘要 */}
               {!isAnalyzing && (
                 <div className="flex flex-wrap gap-2 mb-4">
                   {sources.map((s, i) => (
                     <div key={i} className={`px-3 py-1 bg-slate-900 border rounded-lg flex items-center gap-2 text-xs ${s.type === 'pdf' ? 'border-red-500/30' : s.type === 'url' ? 'border-green-500/30' : 'border-slate-800'}`}>
                       {s.type === 'pdf' ? <FileText size={12} className="text-red-400" /> : 
                        s.type === 'url' ? <LinkIcon size={12} className="text-green-400" /> :
                        <FileText size={12} className="text-blue-400" />}
                       <span className="text-slate-400 max-w-[150px] truncate">{s.name}</span>
                     </div>
                   ))}
                 </div>
               )}

                <div className="bg-gradient-to-br from-blue-900/40 via-slate-900 to-slate-900 rounded-2xl p-8 border border-blue-500/30 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-10">
                    <Layers size={120} />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs font-bold rounded-full border border-blue-500/30 uppercase tracking-widest">
                        Cross-Analysis Intelligence
                      </span>
                    </div>
                    <h2 className="text-2xl md:text-4xl font-black text-white leading-tight">
                      {isAnalyzing ? "正在檢索即時數據並解析 PDF..." : currentResult?.strategicVerdict}
                    </h2>
                    <div className="mt-6 flex flex-wrap gap-4">
                       <div className="bg-slate-800/80 backdrop-blur-sm px-4 py-2 rounded-lg border border-slate-700 flex items-center gap-2">
                         <Target className="text-blue-400" size={16} />
                         <span className="text-sm font-medium">混合樣本：{sources.length} 組</span>
                       </div>
                       {!isAnalyzing && (
                         <div className="flex items-center gap-2">
                           <button onClick={() => setShowPresentation(true)} className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-500 transition-colors text-sm font-bold flex items-center gap-2">
                             <Monitor size={16} /> 展示報告簡報
                           </button>
                           <button onClick={() => setCurrentResult(null)} className="px-4 py-2 rounded-lg border border-slate-700 hover:bg-slate-800 transition-colors text-sm font-medium">
                             修正資料源
                           </button>
                         </div>
                       )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                  <div className="lg:col-span-1 space-y-2">
                    {[
                      { id: 'insights', label: '多維洞察', icon: TrendingUp },
                      { id: 'risks', label: '交叉風險', icon: ShieldAlert },
                      { id: 'players', label: '聯動鏈發現', icon: Link2 },
                      { id: 'playbook', label: '操盤指南', icon: PlayCircle },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                          activeTab === tab.id 
                            ? 'bg-blue-600/10 border-blue-500/50 text-blue-400 shadow-lg shadow-blue-900/20' 
                            : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <tab.icon size={18} />
                          <span className="font-bold">{tab.label}</span>
                        </div>
                        {activeTab === tab.id && <ChevronRight size={18} />}
                      </button>
                    ))}

                    {currentResult?.sources && currentResult.sources.length > 0 && (
                      <div className="mt-8 p-4 bg-slate-900/50 rounded-xl border border-slate-800">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
                          <Globe size={14} /> AI 即時參考源
                        </div>
                        <div className="space-y-3">
                          {currentResult.sources.map((source, idx) => (
                            <a key={idx} href={source.uri} target="_blank" rel="noopener noreferrer" className="block text-[11px] text-blue-400 hover:text-blue-300 truncate flex items-center gap-1 group">
                              <ExternalLink size={10} className="shrink-0" />
                              <span className="truncate">{source.title}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-3">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl relative min-h-[600px]">
                      {isAnalyzing ? (
                        <div className="flex flex-col items-center justify-center h-full py-24 space-y-6">
                          <div className="relative">
                            <Loader2 className="animate-spin text-blue-500" size={64} />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <Zap className="text-blue-400 animate-pulse" size={24} />
                            </div>
                          </div>
                          <div className="text-center">
                            <h3 className="text-xl font-bold text-white">資深分析師正深度解構中...</h3>
                            <p className="text-slate-500 mt-2">正在同步分析 {sources.filter(s=>s.type==='pdf').length} 份 PDF 與即時網址內容</p>
                          </div>
                        </div>
                      ) : (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                          {activeTab === 'insights' && (
                            <div>
                              <div className="flex items-center gap-2 mb-6 border-b border-slate-800 pb-4">
                                <TrendingUp className="text-blue-500" />
                                <h3 className="text-xl font-bold text-white">核心交叉洞察 (Cross Insights)</h3>
                              </div>
                              <MarkdownRenderer content={currentResult?.keyInsights || ''} />
                            </div>
                          )}
                          {activeTab === 'risks' && (
                            <div>
                              <div className="flex items-center gap-2 mb-6 border-b border-slate-800 pb-4">
                                <ShieldAlert className="text-amber-500" />
                                <h3 className="text-xl font-bold text-white">隱性風險與二階效應</h3>
                              </div>
                              <MarkdownRenderer content={currentResult?.hiddenRisks || ''} />
                            </div>
                          )}
                          {activeTab === 'players' && (
                            <div>
                              <div className="flex items-center gap-2 mb-6 border-b border-slate-800 pb-4">
                                <Link2 className="text-purple-500" />
                                <h3 className="text-xl font-bold text-white">聯動鏈地圖 (Asset Mapping)</h3>
                              </div>
                              <MarkdownRenderer content={currentResult?.unsaidPlayers || ''} />
                            </div>
                          )}
                          {activeTab === 'playbook' && (
                            <div>
                              <div className="flex items-center gap-2 mb-6 border-b border-slate-800 pb-4">
                                <PlayCircle className="text-emerald-500" />
                                <h3 className="text-xl font-bold text-white">投資人實戰攻略 (Playbook)</h3>
                              </div>
                              <MarkdownRenderer content={currentResult?.investorPlaybook || ''} />
                              <InvestmentCharts priceHistory={currentResult?.priceHistory || []} comparisonData={currentResult?.comparisonData || []} />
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
          <div className="absolute bottom-8 right-8 bg-slate-900 border-2 border-red-500/50 text-white p-4 rounded-2xl flex items-center gap-3 shadow-2xl animate-in fade-in slide-in-from-right-8 z-50">
            <ShieldAlert className="text-red-500" size={24} />
            <div className="max-w-xs">
              <p className="text-sm font-bold">系統通知</p>
              <p className="text-xs text-slate-400">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="ml-4 text-xs font-bold text-slate-500 hover:text-white uppercase tracking-tighter">Dismiss</button>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
