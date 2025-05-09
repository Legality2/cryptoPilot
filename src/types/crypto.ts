export interface CryptoCurrency {
  id: string;
  symbol: string; // e.g., BTC
  name: string;   // e.g., Bitcoin
  alpacaSymbol: string; // e.g., BTC/USD, used for AI
  currentPrice: number;
  volume24h: number;
  change24h: number; // percentage
  logoUrl: string;
  sparkline?: number[]; // Optional: for mini charts
}

export interface Trade {
  id: string;
  cryptoId: string;
  symbol: string;
  type: 'buy' | 'sell';
  amountCrypto: number;
  pricePerCoin: number;
  totalCost: number; // For buys, this is negative (cost). For sells, positive (gain).
  timestamp: number;
}

export interface PortfolioItem {
  cryptoId: string;
  symbol: string;
  name: string;
  logoUrl: string;
  amount: number;
  averageBuyPrice: number;
}

export interface PerformanceDataPoint {
  date: string; // Formatted date string for chart label
  value: number; // Portfolio value at this point
  timestamp: number; // Raw timestamp for sorting/filtering
}

export interface AIRecommendation {
  symbol: string; // This should match CryptoCurrency.alpacaSymbol
  recommendation: 'buy' | 'sell' | 'hold' | string; // Making it flexible for AI output
  confidence: number;
  reason: string;
}

// Mirroring the AI flow input/output for clarity, though AI types are in src/ai/flows
export type { AnalyzeCryptoTrendsInput, AnalyzeCryptoTrendsOutput } from '@/ai/flows/analyze-crypto-trends';
