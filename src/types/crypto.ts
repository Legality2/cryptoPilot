
export interface CryptoAsset {
  id: string; // e.g., 'BTC/USD' (used as internal ID and for orders/AI)
  name: string; // e.g., 'Bitcoin'
  symbol: string; // e.g., 'BTC' (display symbol part)
  displaySymbol: string; // e.g., 'BTC/USD' (used for display and Alpaca orders)
  alpacaSymbol: string; // e.g., 'BTCUSD' (used for Alpaca snapshot/data API)
  logoUrl: string;
}

export interface CryptoCurrency extends CryptoAsset {
  currentPrice: number;
  volume24h: number;
  change24h: number; // percentage
  sparkline?: number[]; // Optional: for mini charts
}

export interface AlpacaTrade { // Renamed from Trade to avoid conflict with Alpaca's own types
  id: string; // Alpaca order ID
  cryptoDisplaySymbol: string; // e.g. BTC/USD
  type: 'buy' | 'sell';
  amountCrypto: number; // filled_qty
  pricePerCoin: number; // filled_avg_price
  totalValue: number; // qty * price
  timestamp: number; // filled_at or created_at
  status: string; // Alpaca order status
}

export interface PortfolioItem {
  assetClass: 'crypto' | 'stock'; // Differentiates asset type
  cryptoId: string; // Matches CryptoAsset.id (e.g., 'BTC/USD') or stock symbol (e.g., 'AAPL')
  symbol: string; // e.g. 'BTC' or 'AAPL' (asset symbol from Alpaca position)
  name: string; // Resolved name or symbol
  logoUrl: string; // Resolved logo
  amount: number; // qty from Alpaca position
  averageBuyPrice: number; // avg_entry_price from Alpaca position
  currentPrice: number; // market_value / qty or fetched separately
  marketValue: number; // market_value from Alpaca position
  unrealizedPl: number; // unrealized_pl from Alpaca position
  unrealizedPlpc: number; // unrealized_plpc (percentage) from Alpaca position
}

export interface PerformanceDataPoint {
  date: string; // Formatted date string for chart label
  value: number; // Portfolio equity at this point
  timestamp: number; // Raw timestamp for sorting/filtering
}

export interface AIRecommendation {
  symbol: string; // This should match CryptoCurrency.displaySymbol (e.g., BTC/USD)
  recommendation: 'buy' | 'sell' | 'hold' | string;
  confidence: number;
  reason: string;
}

// Mirroring the AI flow input/output for clarity
export type { AnalyzeCryptoTrendsInput, AnalyzeCryptoTrendsOutput } from '@/ai/flows/analyze-crypto-trends';

// Alpaca specific types (simplified)
export interface AlpacaAccount {
  id: string;
  cash: string;
  portfolio_value: string;
  equity: string;
  [key: string]: any; // Allow other properties
}

export interface AlpacaPosition {
  asset_id: string;
  symbol: string; // e.g., BTC/USD for crypto, AAPL for stock
  asset_class: 'us_equity' | 'crypto' | string; // Added asset_class
  qty: string;
  qty_available?: string; // Number of shares available to trade (especially for stocks)
  avg_entry_price: string;
  market_value: string;
  current_price: string;
  unrealized_pl: string;
  unrealized_plpc: string;
  [key: string]: any;
}

export interface AlpacaOrder {
  id: string;
  symbol: string; // e.g., BTC/USD
  qty: string;
  filled_qty: string;
  side: 'buy' | 'sell';
  type: 'market' | 'limit' | 'stop' | 'stop_limit' | 'trailing_stop';
  filled_avg_price: string | null;
  status: string;
  created_at: string;
  filled_at: string | null;
  [key: string]: any;
}

export interface AlpacaSnapshot {
  symbol: string; // e.g. BTCUSD
  latestTrade: { p: number; [key: string]: any };
  dailyBar: { v: number; c:number; o:number; h:number; l:number; [key: string]: any };
  prevDailyBar?: { c: number; [key: string]: any }; // Optional, might not always be there
  [key: string]: any;
}

export interface AlpacaPortfolioHistory {
    timestamp: number[];
    equity: (number | null)[];
    profit_loss: (number | null)[];
    profit_loss_pct: (number | null)[];
    base_value: number;
}
