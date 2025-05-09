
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
  // Alpaca expects symbols like "BTCUSD,ETHUSD"
  const symbolsString = symbols.join(',');
  try {
    const snapshots = await alpaca.getCryptoSnapshots(symbolsString);
    // The SDK might return an array or object depending on version and context.
    // Ensure it's consistently an object keyed by symbol.
    if (Array.isArray(snapshots)) {
        const snapshotMap: Record<string, AlpacaSnapshot> = {};
        snapshots.forEach((snap: any) => {
            if (snap && snap.symbol) {
                snapshotMap[snap.symbol] = snap as AlpacaSnapshot;
            }
        });
        return snapshotMap;
    }
    return snapshots as Record<string, AlpacaSnapshot>;
  } catch (error) {
    console.error('Error fetching Alpaca crypto snapshots:', error);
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
      qty: String(qty), // Alpaca expects qty as string for crypto sometimes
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
  // timeframe: If not specified, it will be chosen automatically based on the period value.
  // Defaults to 1Min for one day period, 15Min for one week period, 1D for one month period and 1D for one year period.
  try {
    const history = await alpaca.getPortfolioHistory({ period, timeframe });
    // Ensure all arrays in history have the same length by padding with null if necessary
    // This is crucial for Recharts if some arrays are shorter.
    const timestamps = history.timestamp || [];
    const maxLength = timestamps.length;

    const ensureArrayLength = (arr: (number | null)[] | undefined) => {
      if (!arr) return new Array(maxLength).fill(null);
      const newArr = [...arr];
      while (newArr.length < maxLength) {
        newArr.push(null);
      }
      return newArr.slice(0, maxLength); // Truncate if longer, though unlikely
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
