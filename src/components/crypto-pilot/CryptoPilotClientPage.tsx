'use client';

import type React from 'react';
import { useState, useEffect, useCallback } from 'react';
import type { CryptoCurrency, Trade, PortfolioItem, PerformanceDataPoint, AIRecommendation } from '@/types/crypto';
import { initialTrendingCryptos, INITIAL_BALANCE } from '@/lib/mockData';
import { AppHeader } from './AppHeader';
import { TrendingCryptosDisplay } from './TrendingCryptosDisplay';
import { TradePanel } from './TradePanel';
import { PortfolioOverview } from './PortfolioOverview';
import { PerformanceGraph } from './PerformanceGraph';
import { TransactionHistory } from './TransactionHistory';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';

export default function CryptoPilotClientPage() {
  const [trendingCryptos, setTrendingCryptos] = useState<CryptoCurrency[]>(initialTrendingCryptos);
  const [balance, setBalance] = useState<number>(INITIAL_BALANCE);
  const [initialBalanceValue, setInitialBalanceValue] = useState<number>(INITIAL_BALANCE);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [tradeHistory, setTradeHistory] = useState<Trade[]>([]);
  const [performanceData, setPerformanceData] = useState<PerformanceDataPoint[]>([
    { timestamp: Date.now(), date: format(new Date(), 'MMM d, HH:mm'), value: INITIAL_BALANCE },
  ]);
  const [riskTolerance, setRiskTolerance] = useState<string>('medium');

  const { toast } = useToast();

  // Simulate price fluctuations
  useEffect(() => {
    const interval = setInterval(() => {
      setTrendingCryptos(prevCryptos =>
        prevCryptos.map(crypto => {
          const priceChangeFactor = 1 + (Math.random() - 0.5) * 0.02; // +/- 1%
          const newPrice = Math.max(0.000001, crypto.currentPrice * priceChangeFactor); // Ensure price doesn't go to 0 or negative
          return {
            ...crypto,
            currentPrice: newPrice,
            change24h: (Math.random() - 0.5) * 10, // Random new 24h change
          };
        })
      );
    }, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, []);
  
  // Update performance data when portfolio or balance changes
  const updatePerformanceData = useCallback(() => {
    const currentPortfolioValue = portfolio.reduce((total, item) => {
      const crypto = trendingCryptos.find(c => c.id === item.cryptoId);
      return total + (crypto ? item.amount * crypto.currentPrice : 0);
    }, 0);
    const newNetWorth = balance + currentPortfolioValue;
    
    setPerformanceData(prevData => {
      const newDataPoint = { 
        timestamp: Date.now(), 
        date: format(new Date(), 'MMM d, HH:mm'), 
        value: newNetWorth 
      };
      // Keep a limited history for performance, e.g., last 100 points
      const updatedData = [...prevData, newDataPoint];
      return updatedData.slice(Math.max(0, updatedData.length - 100));
    });
  }, [balance, portfolio, trendingCryptos]);

  useEffect(() => {
    updatePerformanceData();
  }, [balance, portfolio, trendingCryptos, updatePerformanceData]);


  const handleSimulatePurchase = (crypto: CryptoCurrency, amountUSD: number, price: number) => {
    if (balance < amountUSD) {
      toast({ variant: 'destructive', title: 'Error', description: 'Insufficient balance.' });
      return;
    }

    const amountCrypto = amountUSD / price;
    setBalance(prev => prev - amountUSD);

    setPortfolio(prevPortfolio => {
      const existingItemIndex = prevPortfolio.findIndex(item => item.cryptoId === crypto.id);
      if (existingItemIndex > -1) {
        const existingItem = prevPortfolio[existingItemIndex];
        const totalAmount = existingItem.amount + amountCrypto;
        const totalCost = (existingItem.amount * existingItem.averageBuyPrice) + amountUSD;
        return prevPortfolio.map((item, index) =>
          index === existingItemIndex
            ? { ...item, amount: totalAmount, averageBuyPrice: totalCost / totalAmount }
            : item
        );
      } else {
        return [
          ...prevPortfolio,
          {
            cryptoId: crypto.id,
            symbol: crypto.symbol,
            name: crypto.name,
            logoUrl: crypto.logoUrl,
            amount: amountCrypto,
            averageBuyPrice: price,
          },
        ];
      }
    });

    const newTrade: Trade = {
      id: Date.now().toString(),
      cryptoId: crypto.id,
      symbol: crypto.symbol,
      type: 'buy',
      amountCrypto: amountCrypto,
      pricePerCoin: price,
      totalCost: amountUSD,
      timestamp: Date.now(),
    };
    setTradeHistory(prev => [newTrade, ...prev.slice(0, 99)]); // Keep last 100 trades
    updatePerformanceData();
  };


  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader />
      <main className="container mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column / Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            <PortfolioOverview
              balance={balance}
              portfolio={portfolio}
              trendingCryptos={trendingCryptos}
              initialBalance={initialBalanceValue}
            />
            <PerformanceGraph data={performanceData} />
            <TransactionHistory trades={tradeHistory} />
          </div>

          {/* Right Column / Sidebar-like Area */}
          <div className="lg:col-span-1 space-y-6">
            <TrendingCryptosDisplay cryptos={trendingCryptos} />
            <TradePanel
              trendingCryptos={trendingCryptos}
              balance={balance}
              onSimulatePurchase={handleSimulatePurchase}
              riskTolerance={riskTolerance}
              setRiskTolerance={setRiskTolerance}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
