
'use server';

import {
  getAlpacaAccount,
  getAlpacaPositions,
  getAlpacaOrders,
  getAlpacaCryptoSnapshots,
  submitAlpacaOrder as submitOrderService,
  getAlpacaPortfolioHistory as getPortfolioHistoryService,
} from '@/services/alpacaService';
import type { AlpacaAccount, AlpacaPosition, AlpacaOrder, AlpacaSnapshot, AlpacaPortfolioHistory } from '@/types/crypto';

export async function fetchAccountData(): Promise<AlpacaAccount | { error: string }> {
  try {
    return await getAlpacaAccount();
  } catch (error: any) {
    return { error: error.message || 'Failed to fetch account data' };
  }
}

export async function fetchPositions(): Promise<AlpacaPosition[] | { error: string }> {
  try {
    return await getAlpacaPositions();
  } catch (error: any) {
    return { error: error.message || 'Failed to fetch positions' };
  }
}

export async function fetchOrders(status?: string, limit?: number): Promise<AlpacaOrder[] | { error: string }> {
  try {
    return await getAlpacaOrders(status, limit);
  } catch (error: any) {
    return { error: error.message || 'Failed to fetch orders' };
  }
}

export async function fetchCryptoSnapshots(symbols: string[]): Promise<Record<string, AlpacaSnapshot> | { error: string }> {
  try {
    return await getAlpacaCryptoSnapshots(symbols);
  } catch (error: any) {
    return { error: error.message || 'Failed to fetch crypto snapshots' };
  }
}

export async function submitAlpacaOrder(
  symbol: string,
  qty: number,
  side: 'buy' | 'sell'
): Promise<AlpacaOrder | { error: string; details?: any }> {
  try {
    return await submitOrderService(symbol, qty, side, 'market', 'day');
  } catch (error: any) {
    console.error("Alpaca order submission error details:", error.response?.data || error.message);
    return { error: error.message || 'Failed to submit order', details: error.response?.data };
  }
}

export async function fetchPortfolioHistory(period?: string, timeframe?: '1D' | '1H'): Promise<AlpacaPortfolioHistory | { error: string }> {
  try {
    return await getPortfolioHistoryService(period, timeframe);
  } catch (error: any)
  {
    return { error: error.message || 'Failed to fetch portfolio history' };
  }
}
