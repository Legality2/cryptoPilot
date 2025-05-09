'use client';

import type { CryptoCurrency, PortfolioItem } from '@/types/crypto';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';
import { ArrowUp, ArrowDown, Wallet, TrendingUp as TrendingUpIcon, Scale } from 'lucide-react';
import { formatCurrency, formatPercentage } from '@/lib/utils';

interface PortfolioOverviewProps {
  balance: number;
  portfolio: PortfolioItem[];
  trendingCryptos: CryptoCurrency[]; // To get current prices
  initialBalance: number;
}

export function PortfolioOverview({ balance, portfolio, trendingCryptos, initialBalance }: PortfolioOverviewProps) {
  const calculateCurrentPortfolioValue = () => {
    return portfolio.reduce((total, item) => {
      const crypto = trendingCryptos.find(c => c.id === item.cryptoId);
      return total + (crypto ? item.amount * crypto.currentPrice : 0);
    }, 0);
  };

  const currentPortfolioValue = calculateCurrentPortfolioValue();
  const totalNetWorth = balance + currentPortfolioValue;
  const overallPL = totalNetWorth - initialBalance;
  const overallPLPercentage = initialBalance > 0 ? (overallPL / initialBalance) * 100 : 0;

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl">
          <Wallet className="h-7 w-7 text-primary" />
          Portfolio Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <Card className="bg-card/50 p-4">
            <CardDescription className="text-sm">Cash Balance</CardDescription>
            <CardTitle className="text-2xl font-mono">{formatCurrency(balance)}</CardTitle>
          </Card>
          <Card className="bg-card/50 p-4">
            <CardDescription className="text-sm">Portfolio Value</CardDescription>
            <CardTitle className="text-2xl font-mono">{formatCurrency(currentPortfolioValue)}</CardTitle>
          </Card>
          <Card className="bg-card/50 p-4">
            <CardDescription className="text-sm">Overall P/L</CardDescription>
            <CardTitle className={`text-2xl font-mono flex items-center justify-center gap-1 ${overallPL >= 0 ? 'text-primary' : 'text-destructive'}`}>
              {overallPL >= 0 ? <TrendingUpIcon className="h-6 w-6" /> : <ArrowDown className="h-6 w-6" />}
              {formatCurrency(overallPL)} ({formatPercentage(overallPLPercentage)})
            </CardTitle>
          </Card>
        </div>

        <div>
          <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
            <Scale className="h-6 w-6 text-primary" />
            Current Holdings
          </h3>
          {portfolio.length === 0 ? (
            <p className="text-muted-foreground">You currently have no holdings. Simulate a purchase to get started!</p>
          ) : (
            <ScrollArea className="h-[300px] rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Asset</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right hidden sm:table-cell">Avg. Buy Price</TableHead>
                    <TableHead className="text-right">Current Price</TableHead>
                    <TableHead className="text-right">Current Value</TableHead>
                    <TableHead className="text-right hidden sm:table-cell">P/L</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {portfolio.map((item) => {
                    const crypto = trendingCryptos.find(c => c.id === item.cryptoId);
                    if (!crypto) return null;

                    const currentValue = item.amount * crypto.currentPrice;
                    const totalCost = item.amount * item.averageBuyPrice;
                    const itemPL = currentValue - totalCost;
                    const itemPLPercentage = totalCost > 0 ? (itemPL / totalCost) * 100 : 0;

                    return (
                      <TableRow key={item.cryptoId}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Image
                              src={item.logoUrl || crypto.logoUrl}
                              alt={`${item.name} logo`}
                              width={24}
                              height={24}
                              className="rounded-full"
                              data-ai-hint={`${item.name} icon`}
                            />
                            <div>
                              <div className="font-medium text-sm">{item.name}</div>
                              <div className="text-xs text-muted-foreground">{item.symbol}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm">{item.amount.toFixed(6)}</TableCell>
                        <TableCell className="text-right font-mono text-sm hidden sm:table-cell">{formatCurrency(item.averageBuyPrice)}</TableCell>
                        <TableCell className="text-right font-mono text-sm">{formatCurrency(crypto.currentPrice)}</TableCell>
                        <TableCell className="text-right font-mono text-sm">{formatCurrency(currentValue)}</TableCell>
                        <TableCell className={`text-right font-mono text-sm hidden sm:table-cell ${itemPL >= 0 ? 'text-primary' : 'text-destructive'}`}>
                          {formatCurrency(itemPL)} ({formatPercentage(itemPLPercentage)})
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
