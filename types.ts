
export interface InputSource {
  id: string;
  name: string;
  content: string;
  type: 'text' | 'file' | 'pdf' | 'url';
}

export interface PricePoint {
  date: string;
  price: number;
}

export interface ComparisonPoint {
  date: string;
  stock: number;
  index: number;
}

export interface Source {
  title: string;
  uri: string;
}

export interface MetricNode {
  name: string;
  current: string;
  threshold: string;
  status: 'normal' | 'warning' | 'critical';
  impact: string;
}

export interface AnalysisResult {
  keyInsights: string;
  hiddenRisks: string;
  unsaidPlayers: string;
  investorPlaybook: string;
  strategicVerdict: string;
  successProbability: string; // 例如 "65%"
  failureTriggers: string;    // 導致戰略失效的具體條件
  metricsWatchlist: MetricNode[]; // 關鍵追蹤指標
  priceHistory: PricePoint[];
  comparisonData: ComparisonPoint[];
  sources?: Source[];
  timestamp: number;
}

export interface AnalysisHistory {
  id: string;
  title: string;
  sources: InputSource[];
  result: AnalysisResult;
  date: string;
}
