
export enum AnalysisStatus {
  IDLE = 'IDLE',
  SCRAPING = 'SCRAPING',
  GROQ_ANALYSIS = 'GROQ_ANALYSIS',
  BYTEZ_ANALYSIS = 'BYTEZ_ANALYSIS',
  FILTERING = 'FILTERING',
  CLUSTERING = 'CLUSTERING',
  SCORING = 'SCORING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface GapData {
  title: string;
  description: string;
  painPoints: string[];
  sentimentScore: number; // 1-10 (10 being very negative/high pain)
  willingnessToPay: string;
  estimatedPrice: number; // Numeric estimation for charts
  competitionDensity: 'Low' | 'Medium' | 'High' | 'Saturated';
  opportunityScore: number; // 1-100
  recommendedSolution: string;
  searchVolume: string;
  sources: string[]; // New: Which sources contributed to this finding
}

export interface Competitor {
  name: string;
  strength: string;
  weakness: string;
}

export interface MarketTrend {
  year: string;
  demandIndex: number; // 0-100
}

export interface SentimentBreakdown {
  positive: number;
  neutral: number;
  negative: number;
}

export interface SentimentFactors {
  positive: string[];
  negative: string[];
}

export interface DataSample {
  source: string;
  date: string;
  type: 'Thread' | 'Review' | 'Comment' | 'Article' | 'Complaint';
  snippet: string;
}

export interface MarketReport {
  industry: string;
  totalAnalyzed: number;
  overallSentiment: number;
  sentimentBreakdown: SentimentBreakdown;
  sentimentFactors: SentimentFactors; // New: Detailed drivers
  competitors: Competitor[];
  marketTrends: MarketTrend[];
  gaps: GapData[];
  summary: string;
  dataSources: string[];
  analyzedSamples: DataSample[]; // New: Simulated raw data points
}

export interface SearchParams {
  keyword: string;
  sources: string[];
  lookback: string;
  geography: string;
  depth: string;
  useGroq: boolean;
  useBytez: boolean;
}
