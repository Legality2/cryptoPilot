
'use client';

import type React from 'react';
import { useState, useEffect, useCallback } from 'react';
import type {
  CryptoCurrency,
  AlpacaTrade,
  PortfolioItem,
  PerformanceDataPoint,
  AlpacaAccount,
  AlpacaPosition,
  AlpacaOrder,
  AlpacaSnapshot,
  AlpacaPortfolioHistory,
  CryptoAsset
} from '@/types/crypto';
import { SUPPORTED_CRYPTO_ASSETS, SIMULATED_INITIAL_BALANCE } from '@/lib/mockData';
import {
  fetchAccountData,
  fetchPositions,
  fetchOrders,
  fetchCryptoSnapshots,
  submitAlpacaOrder,
  fetchPortfolioHistory,
} from '@/app/actions/alpacaActions';

import { AppHeader } from './AppHeader';
import { TrendingCryptosDisplay } from './TrendingCryptosDisplay';
import { TopGainersCard } from './TopGainersCard'; // Import the new card
import { TradePanel } from './TradePanel';
import { PortfolioOverview } from './PortfolioOverview';
import { PerformanceGraph } from './PerformanceGraph';
import { TransactionHistory } from './TransactionHistory';
import { CreateOrderCard } from './CreateOrderCard';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { formatCurrency } from '@/lib/utils';


export default function CryptoPilotClientPage() {
  const [trendingCryptos, setTrendingCryptos] = useState<CryptoCurrency[]>([]);
  const [balance, setBalance] = useState<number>(0);
  const [initialPortfolioEquity, setInitialPortfolioEquity] = useState<number>(SIMULATED_INITIAL_BALANCE);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [tradeHistory, setTradeHistory] = useState<AlpacaTrade[]>([]);
  const [performanceData, setPerformanceData] = useState<PerformanceDataPoint[]>([]);
  const [riskTolerance, setRiskTolerance] = useState<string>('medium');
  const [isLoading, setIsLoading] = useState(true);

  const { toast } = useToast();

  const mapAlpacaPositionToPortfolioItem = (
    position: AlpacaPosition,
    assetMap: Map<string, CryptoAsset>
  ): PortfolioItem | null => {
    const assetDetails = assetMap.get(position.symbol); // position.symbol is like "BTC/USD"
    if (!assetDetails) return null;

    return {
      cryptoId: assetDetails.id,
      symbol: position.symbol.split('/')[0], // Display 'BTC' from 'BTC/USD'
      name: assetDetails.name,
      logoUrl: assetDetails.logoUrl,
      amount: parseFloat(position.qty),
      averageBuyPrice: parseFloat(position.avg_entry_price),
      currentPrice: parseFloat(position.current_price),
      marketValue: parseFloat(position.market_value),
      unrealizedPl: parseFloat(position.unrealized_pl),
      unrealizedPlpc: parseFloat(position.unrealized_plpc),
    };
  };

  const mapAlpacaOrderToTrade = (order: AlpacaOrder): AlpacaTrade => {
    return {
      id: order.id,
      cryptoDisplaySymbol: order.symbol,
      type: order.side,
      amountCrypto: parseFloat(order.filled_qty || '0'),
      pricePerCoin: parseFloat(order.filled_avg_price || '0'),
      totalValue: parseFloat(order.filled_qty || '0') * parseFloat(order.filled_avg_price || '0'),
      timestamp: new Date(order.filled_at || order.created_at).getTime(),
      status: order.status,
    };
  };

  const mapAlpacaSnapshotToCryptoCurrency = (
    snapshot: AlpacaSnapshot, // snapshot.symbol is like "BTCUSD"
    asset: CryptoAsset // asset has all details including displaySymbol "BTC/USD"
  ): CryptoCurrency => {
    const currentPrice = snapshot.latestTrade?.p || 0;
    const prevClose = snapshot.prevDailyBar?.c || currentPrice; // Fallback to current price if no prev close
    const change24h = prevClose !== 0 ? ((currentPrice - prevClose) / prevClose) * 100 : 0;
    
    return {
      ...asset,
      currentPrice: currentPrice,
      volume24h: snapshot.dailyBar?.v || 0,
      change24h: change24h,
      // sparkline can be added if desired, Alpaca might have historical bars for this
    };
  };
  
  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    try {
      const accountData = await fetchAccountData();
      if ('error' in accountData) {
        toast({ variant: 'destructive', title: 'Error fetching account', description: accountData.error });
      } else {
        setBalance(parseFloat(accountData.cash));
        setInitialPortfolioEquity(parseFloat(accountData.equity)); 
      }

      const positionsData = await fetchPositions();
      const assetMap = new Map(SUPPORTED_CRYPTO_ASSETS.map(asset => [asset.displaySymbol, asset]));
      if ('error' in positionsData) {
        toast({ variant: 'destructive', title: 'Error fetching positions', description: positionsData.error });
      } else {
        const mappedPortfolio = positionsData
          .map(pos => mapAlpacaPositionToPortfolioItem(pos, assetMap))
          .filter(item => item !== null) as PortfolioItem[];
        setPortfolio(mappedPortfolio);
      }

      const ordersData = await fetchOrders('filled', 20); 
      if ('error' in ordersData) {
        toast({ variant: 'destructive', title: 'Error fetching orders', description: ordersData.error });
      } else {
        setTradeHistory(ordersData.map(mapAlpacaOrderToTrade));
      }

      // Use asset.displaySymbol (e.g., "BTC/USD") for fetching snapshots
      const snapshotSymbols = SUPPORTED_CRYPTO_ASSETS.map(asset => asset.displaySymbol);
      const snapshotsData = await fetchCryptoSnapshots(snapshotSymbols);
      if ('error' in snapshotsData) {
        toast({ variant: 'destructive', title: 'Error fetching market data', description: snapshotsData.error });
      } else {
        const cryptos = SUPPORTED_CRYPTO_ASSETS.map(asset => {
          // Access snapshotsData using asset.displaySymbol as key
          const snapshot = snapshotsData[asset.displaySymbol];
          return snapshot ? mapAlpacaSnapshotToCryptoCurrency(snapshot, asset) : null;
        }).filter(c => c !== null) as CryptoCurrency[];
        setTrendingCryptos(cryptos);
      }
      
      const historyData = await fetchPortfolioHistory('1M'); 
      if ('error' in historyData) {
          toast({ variant: 'destructive', title: 'Error fetching portfolio history', description: historyData.error });
          setPerformanceData([{ timestamp: Date.now(), date: format(new Date(), 'MMM d, HH:mm'), value: parseFloat(accountData.equity || '0') }]);
      } else {
          const mappedPerformanceData: PerformanceDataPoint[] = [];
          const timestamps = historyData.timestamp || [];
          const equities = historyData.equity || [];
          
          timestamps.forEach((ts, index) => {
              if (equities[index] !== null && equities[index] !== undefined) {
                  mappedPerformanceData.push({
                      timestamp: ts * 1000, 
                      date: format(new Date(ts * 1000), 'MMM d'),
                      value: equities[index] as number,
                  });
              }
          });
          if (mappedPerformanceData.length > 0) {
             setPerformanceData(mappedPerformanceData);
          } else if (accountData && !('error' in accountData)) {
             setPerformanceData([{ timestamp: Date.now(), date: format(new Date(), 'MMM d, HH:mm'), value: parseFloat(accountData.equity) }]);
          }
      }

    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Failed to load data', description: e.message });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    const interval = setInterval(async () => {
      if (isLoading) return; // Don't refresh if initial load is still in progress
      try {
        // Use asset.displaySymbol (e.g., "BTC/USD") for fetching snapshots
        const snapshotSymbols = SUPPORTED_CRYPTO_ASSETS.map(asset => asset.displaySymbol);
        const snapshotsData = await fetchCryptoSnapshots(snapshotSymbols);

        if (!('error' in snapshotsData)) {
          const cryptos = SUPPORTED_CRYPTO_ASSETS.map(asset => {
             // Access snapshotsData using asset.displaySymbol as key
            const snapshot = snapshotsData[asset.displaySymbol];
            return snapshot ? mapAlpacaSnapshotToCryptoCurrency(snapshot, asset) : null;
          }).filter(c => c !== null) as CryptoCurrency[];
          setTrendingCryptos(cryptos);
          
          const positionsData = await fetchPositions();
          if (!('error' in positionsData)) {
             const assetMap = new Map(SUPPORTED_CRYPTO_ASSETS.map(asset => [asset.displaySymbol, asset]));
             const mappedPortfolio = positionsData
              .map(pos => mapAlpacaPositionToPortfolioItem(pos, assetMap))
              .filter(item => item !== null) as PortfolioItem[];
            setPortfolio(mappedPortfolio);
          }

           const accountData = await fetchAccountData();
           if (!('error' in accountData)) {
             setBalance(parseFloat(accountData.cash));
             const currentEquity = parseFloat(accountData.equity);
             setPerformanceData(prevData => {
                const lastDataPoint = prevData[prevData.length -1];
                if(!lastDataPoint || (Date.now() - lastDataPoint.timestamp > 60000)){ 
                    return [...prevData, { timestamp: Date.now(), date: format(new Date(), 'MMM d, HH:mm'), value: currentEquity }].slice(-100);
                }
                else if (lastDataPoint && Date.now() - lastDataPoint.timestamp < 300000) { 
                    const updatedData = [...prevData];
                    updatedData[updatedData.length - 1] = { ...lastDataPoint, value: currentEquity, timestamp: Date.now(), date: format(new Date(), 'MMM d, HH:mm') };
                    return updatedData;
                }
                return prevData;
             });
           }
        }
      } catch (error) {
        console.warn("Failed to refresh crypto data:", error);
        // Optionally, inform user via toast for persistent refresh failures
        // toast({ variant: 'destructive', title: 'Market Data Refresh Failed', description: 'Could not update market prices.'});
      }
    }, 30000); 
    return () => clearInterval(interval);
  }, [isLoading, toast]); // Added toast to dependency array

  const handleSimulatePurchaseFromAI = async (crypto: CryptoCurrency, amountUSD: number) => {
    const qty = amountUSD / crypto.currentPrice; 

    if (balance < amountUSD) {
      toast({ variant: 'destructive', title: 'Error', description: 'Insufficient balance.' });
      return;
    }

    try {
      const orderResult = await submitAlpacaOrder(crypto.displaySymbol, qty, 'buy');
      if ('error' in orderResult) {
        toast({ variant: 'destructive', title: 'Trade Failed', description: `${orderResult.error} ${orderResult.details ? JSON.stringify(orderResult.details) : ''}` });
        return;
      }
      toast({ title: 'Purchase Order Submitted', description: `Buying ${qty.toFixed(6)} ${crypto.symbol} for ~${formatCurrency(amountUSD)}` });
      setTimeout(loadInitialData, 3000); 
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Trade Execution Error', description: e.message });
    }
  };

  const handlePlaceManualOrder = async (crypto: CryptoCurrency, amountUSD: number, side: 'buy' | 'sell') => {
    if (crypto.currentPrice <= 0) {
      toast({ variant: 'destructive', title: 'Error', description: 'Cannot trade asset with zero price.' });
      return;
    }
    const qty = amountUSD / crypto.currentPrice;

    if (side === 'buy' && balance < amountUSD) {
      toast({ variant: 'destructive', title: 'Error', description: 'Insufficient balance.' });
      return;
    }
  
    try {
      const orderResult = await submitAlpacaOrder(crypto.displaySymbol, qty, side); 
      if ('error' in orderResult) {
        toast({ variant: 'destructive', title: 'Order Failed', description: `${orderResult.error} ${orderResult.details ? JSON.stringify(orderResult.details) : ''}` });
        return;
      }
      toast({ title: `Order Submitted: ${side.toUpperCase()}`, description: `${side === 'buy' ? 'Buying' : 'Selling'} ${qty.toFixed(6)} ${crypto.symbol} for ~${formatCurrency(amountUSD)}` });
      
      setTimeout(loadInitialData, 3000); 
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Order Execution Error', description: e.message });
    }
  };
  
  const isPageLoading = isLoading && trendingCryptos.length === 0;
  
  if (isPageLoading) { 
    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center">
            <AppHeader />
            <p className="text-xl mt-8">Loading CryptoPilot Dashboard...</p>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader />
      <main className="container mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <PortfolioOverview
              balance={balance}
              portfolio={portfolio}
              initialBalance={initialPortfolioEquity} 
            />
            <PerformanceGraph data={performanceData} isLoading={isLoading && performanceData.length <=1 && !initialPortfolioEquity}/>
            <TransactionHistory trades={tradeHistory} />
          </div>

          <div className="lg:col-span-1 space-y-6">
            <TrendingCryptosDisplay cryptos={trendingCryptos} isLoading={isPageLoading} />
            <TopGainersCard cryptos={trendingCryptos} isLoading={isPageLoading} />
            <TradePanel
              trendingCryptos={trendingCryptos}
              balance={balance}
              onSimulatePurchase={handleSimulatePurchaseFromAI}
              riskTolerance={riskTolerance}
              setRiskTolerance={setRiskTolerance}
              isLoading={isPageLoading}
            />
            <CreateOrderCard
              cryptos={trendingCryptos}
              balance={balance}
              onPlaceOrder={handlePlaceManualOrder}
              isLoading={isPageLoading}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

