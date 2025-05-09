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
import { TopGainersCard } from './TopGainersCard';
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

  const mapAlpacaPositionToPortfolioItem = useCallback((
    position: AlpacaPosition,
    cryptoAssetMap: Map<string, CryptoAsset>
  ): PortfolioItem | null => {
    const qtyValue = position.asset_class === 'us_equity' && typeof position.qty_available === 'string'
      ? position.qty_available
      : position.qty;
    const amount = parseFloat(qtyValue);

    if (position.asset_class === 'crypto') {
      const assetDetails = cryptoAssetMap.get(position.symbol); // e.g. "BTC/USD"
      const baseSymbol = position.symbol.includes('/') ? position.symbol.split('/')[0] : position.symbol;
      const logoUrl = assetDetails 
        ? assetDetails.logoUrl 
        : `https://picsum.photos/seed/${baseSymbol.toLowerCase()}/32/32`;
      const name = assetDetails ? assetDetails.name : baseSymbol;

      return {
        assetClass: 'crypto',
        cryptoId: position.symbol, // Use the full symbol like "BTC/USD" as ID
        symbol: baseSymbol, // e.g. "BTC"
        name: name,
        logoUrl: logoUrl,
        amount: amount,
        averageBuyPrice: parseFloat(position.avg_entry_price),
        currentPrice: parseFloat(position.current_price),
        marketValue: parseFloat(position.market_value),
        unrealizedPl: parseFloat(position.unrealized_pl),
        unrealizedPlpc: parseFloat(position.unrealized_plpc),
      };
    } else if (position.asset_class === 'us_equity') {
      return {
        assetClass: 'stock',
        cryptoId: position.symbol, // Use stock symbol (e.g. "AAPL") as ID
        symbol: position.symbol, // e.g. "AAPL"
        name: position.symbol,   // Use symbol as name for stocks
        logoUrl: `https://picsum.photos/seed/${position.symbol.toLowerCase()}/32/32`, // Generic logo seeded by stock symbol
        amount: amount,
        averageBuyPrice: parseFloat(position.avg_entry_price),
        currentPrice: parseFloat(position.current_price),
        marketValue: parseFloat(position.market_value),
        unrealizedPl: parseFloat(position.unrealized_pl),
        unrealizedPlpc: parseFloat(position.unrealized_plpc),
      };
    }
    
    console.warn(`Unhandled asset class or missing asset_class for position: ${position.symbol}, class: ${position.asset_class}`);
    return null;
  }, []);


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
    snapshot: AlpacaSnapshot, 
    asset: CryptoAsset 
  ): CryptoCurrency => {
    const currentPrice = snapshot.latestTrade?.p || 0;
    const prevClose = snapshot.prevDailyBar?.c || currentPrice; 
    const change24h = prevClose !== 0 ? ((currentPrice - prevClose) / prevClose) * 100 : 0;
    
    return {
      ...asset,
      currentPrice: currentPrice,
      volume24h: snapshot.dailyBar?.v || 0,
      change24h: change24h,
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
      const cryptoAssetMap = new Map(SUPPORTED_CRYPTO_ASSETS.map(asset => [asset.displaySymbol, asset]));
      if ('error' in positionsData) {
        toast({ variant: 'destructive', title: 'Error fetching positions', description: positionsData.error });
      } else {
        const mappedPortfolio = positionsData
          .map(pos => mapAlpacaPositionToPortfolioItem(pos, cryptoAssetMap))
          .filter(item => item !== null) as PortfolioItem[];
        setPortfolio(mappedPortfolio);
      }

      const ordersData = await fetchOrders('filled', 20); 
      if ('error' in ordersData) {
        toast({ variant: 'destructive', title: 'Error fetching orders', description: ordersData.error });
      } else {
        setTradeHistory(ordersData.map(mapAlpacaOrderToTrade));
      }

      const snapshotSymbols = SUPPORTED_CRYPTO_ASSETS.map(asset => asset.displaySymbol);
      const snapshotsData = await fetchCryptoSnapshots(snapshotSymbols);
      if ('error' in snapshotsData) {
        toast({ variant: 'destructive', title: 'Error fetching market data', description: snapshotsData.error });
      } else {
        const cryptos = SUPPORTED_CRYPTO_ASSETS.map(asset => {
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
  }, [toast, mapAlpacaPositionToPortfolioItem]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    const interval = setInterval(async () => {
      if (isLoading) return; 
      try {
        const snapshotSymbols = SUPPORTED_CRYPTO_ASSETS.map(asset => asset.displaySymbol);
        const snapshotsData = await fetchCryptoSnapshots(snapshotSymbols);

        if (!('error' in snapshotsData)) {
          const cryptos = SUPPORTED_CRYPTO_ASSETS.map(asset => {
            const snapshot = snapshotsData[asset.displaySymbol];
            return snapshot ? mapAlpacaSnapshotToCryptoCurrency(snapshot, asset) : null;
          }).filter(c => c !== null) as CryptoCurrency[];
          setTrendingCryptos(cryptos);
          
          const positionsData = await fetchPositions();
          if (!('error' in positionsData)) {
             const cryptoAssetMap = new Map(SUPPORTED_CRYPTO_ASSETS.map(asset => [asset.displaySymbol, asset]));
             const mappedPortfolio = positionsData
              .map(pos => mapAlpacaPositionToPortfolioItem(pos, cryptoAssetMap))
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
        console.warn("Failed to refresh crypto/stock data:", error);
      }
    }, 30000); 
    return () => clearInterval(interval);
  }, [isLoading, toast, mapAlpacaPositionToPortfolioItem]);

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

  const handlePlaceManualOrder = async (selectedAsset: CryptoCurrency, amountUSD: number, side: 'buy' | 'sell') => {
    if (selectedAsset.currentPrice <= 0) {
      toast({ variant: 'destructive', title: 'Error', description: 'Cannot trade asset with zero price.' });
      return;
    }
    const qty = amountUSD / selectedAsset.currentPrice;

    if (side === 'buy' && balance < amountUSD) {
      toast({ variant: 'destructive', title: 'Error', description: 'Insufficient balance.' });
      return;
    }
  
    try {
      const orderResult = await submitAlpacaOrder(selectedAsset.displaySymbol, qty, side); 
      if ('error' in orderResult) {
        toast({ variant: 'destructive', title: 'Order Failed', description: `${orderResult.error} ${orderResult.details ? JSON.stringify(orderResult.details) : ''}` });
        return;
      }
      toast({ title: `Order Submitted: ${side.toUpperCase()}`, description: `${side === 'buy' ? 'Buying' : 'Selling'} ${qty.toFixed(6)} ${selectedAsset.symbol} for ~${formatCurrency(amountUSD)}` });
      
      setTimeout(loadInitialData, 3000); 
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Order Execution Error', description: e.message });
    }
  };
  
  const isPageLoading = isLoading && trendingCryptos.length === 0 && portfolio.length === 0;
  
  if (isPageLoading) { 
    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center">
            <AppHeader />
            <p className="text-xl mt-8">Loading CryptoPilot Dashboard...</p>
        </div>
    );
  }

  const topGainersList = [...trendingCryptos]
    .filter(crypto => crypto.change24h > 0)
    .sort((a, b) => b.change24h - a.change24h)
    .slice(0, 5);

  const topLosersList = [...trendingCryptos]
    .filter(crypto => crypto.change24h < 0)
    .sort((a, b) => a.change24h - b.change24h)
    .slice(0, 5);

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
              topGainers={topGainersList}
              topLosers={topLosersList}
              balance={balance}
              onSimulatePurchase={handleSimulatePurchaseFromAI}
              riskTolerance={riskTolerance}
              setRiskTolerance={setRiskTolerance}
              isLoading={isPageLoading || trendingCryptos.length === 0}
            />
            <CreateOrderCard
              cryptos={trendingCryptos} 
              allSupportedAssets={SUPPORTED_CRYPTO_ASSETS}
              balance={balance}
              onPlaceOrder={handlePlaceManualOrder}
              isLoading={isPageLoading || trendingCryptos.length === 0}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
