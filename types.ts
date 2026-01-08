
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

export interface AnalysisResult {
  keyInsights: string;
  hiddenRisks: string;
  unsaidPlayers: string;
  investorPlaybook: string;
  strategicVerdict: string;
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
