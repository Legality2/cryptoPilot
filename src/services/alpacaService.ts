import alpaca from '@/config/alpaca';
import type { AlpacaAccount, AlpacaPosition, AlpacaOrder, AlpacaSnapshot, AlpacaPortfolioHistory } from '@/types/crypto';

export async function getAlpacaAccount(): Promise<AlpacaAccount> {
  try {
    const account = await alpaca.getAccount();
    return account as AlpacaAccount;
  } catch (error) {
    console.error('Error fetching Alpaca account:', error);
    throw error;
  }
}

export async function getAlpacaPositions(): Promise<AlpacaPosition[]> {
  try {
    const positions = await alpaca.getPositions();
    return positions as AlpacaPosition[];
  } catch (error) {
    console.error('Error fetching Alpaca positions:', error);
    if (error instanceof Error && 'response' in error && (error as any).response?.status === 404) {
        return []; // No positions found is not an error for us
    }
    throw error;
  }
}

export async function getAlpacaOrders(status: string = 'filled', limit: number = 100, after?: string): Promise<AlpacaOrder[]> {
  try {
    const orders = await alpaca.getOrders({ status, limit, after, direction: 'desc', nested: true }); // nested for crypto orders
    return orders as AlpacaOrder[];
  } catch (error) {
    console.error('Error fetching Alpaca orders:', error);
    throw error;
  }
}

export async function getAlpacaCryptoSnapshots(symbols: string[]): Promise<Record<string, AlpacaSnapshot>> {
  // `symbols` is an array of displaySymbols, e.g., ['BTC/USD', 'ETH/USD']
  // The Alpaca SDK's getCryptoSnapshots method can accept this array directly or a comma-separated string.
  // It returns a Map<string, AlpacaSnapshot> where keys are 'BTC/USD', etc.
  try {
    const snapshotsMap: Map<string, AlpacaSnapshot> = await alpaca.getCryptoSnapshots(symbols);

    // Convert Map to Record
    // The keys in the map (and thus the record) will be the displaySymbols like 'BTC/USD'.
    return Object.fromEntries(snapshotsMap) as Record<string, AlpacaSnapshot>;

  } catch (error) {
    console.error('Error fetching Alpaca crypto snapshots for symbols:', symbols, error);
    throw error;
  }
}

export async function submitAlpacaOrder(
  symbol: string, // e.g., BTC/USD
  qty: number,
  side: 'buy' | 'sell',
  type: 'market' | 'limit' = 'market',
  time_in_force: 'day' | 'gtc' | 'ioc' | 'fok' = 'day'
): Promise<AlpacaOrder> {
  try {
    const order = await alpaca.createOrder({
      symbol,
      qty: String(qty), 
      side,
      type,
      time_in_force,
    });
    return order as AlpacaOrder;
  } catch (error) {
    console.error('Error submitting Alpaca order:', error);
    throw error;
  }
}

export async function getAlpacaPortfolioHistory(period: string = '1M', timeframe?: '1D' | '1H' ): Promise<AlpacaPortfolioHistory> {
  try {
    const history = await alpaca.getPortfolioHistory({ period, timeframe });
    const timestamps = history.timestamp || [];
    const maxLength = timestamps.length;

    const ensureArrayLength = (arr: (number | null)[] | undefined) => {
      if (!arr) return new Array(maxLength).fill(null);
      const newArr = [...arr];
      while (newArr.length < maxLength) {
        newArr.push(null);
      }
      return newArr.slice(0, maxLength); 
    };
    
    return {
      timestamp: timestamps,
      equity: ensureArrayLength(history.equity),
      profit_loss: ensureArrayLength(history.profit_loss),
      profit_loss_pct: ensureArrayLength(history.profit_loss_pct),
      base_value: history.base_value || 0,
    } as AlpacaPortfolioHistory;
  } catch (error) {
    console.error('Error fetching Alpaca portfolio history:', error);
    throw error;
  }
}
