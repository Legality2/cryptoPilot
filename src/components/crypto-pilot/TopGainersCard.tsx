
'use client';

import type { CryptoCurrency } from '@/types/crypto';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Image from 'next/image';
import { Flame, ArrowUp, TrendingUp } from 'lucide-react';
import { formatCurrency, formatPercentage } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';

interface TopGainersCardProps {
  cryptos: CryptoCurrency[];
  isLoading?: boolean;
}

export function TopGainersCard({ cryptos, isLoading }: TopGainersCardProps) {
  const topGainers = [...cryptos]
    .filter(crypto => crypto.change24h > 0) // Only positive change
    .sort((a, b) => b.change24h - a.change24h) // Sort by highest change
    .slice(0, 10); // Take top 10

  if (isLoading && (!topGainers || topGainers.length === 0)) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Flame className="h-7 w-7 text-orange-500" />
            Top Gainers (24h)
          </CardTitle>
          <CardDescription>Hottest performing cryptocurrencies in the last 24 hours.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 p-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4 p-2 border-b border-border last:border-b-0">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="space-y-1 flex-grow">
                <Skeleton className="h-4 w-3/5" />
                <Skeleton className="h-3 w-2/5" />
              </div>
              <div className="space-y-1 items-end flex flex-col">
                <Skeleton className="h-4 w-16" />
                 <Skeleton className="h-3 w-12" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!topGainers || topGainers.length === 0) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Flame className="h-7 w-7 text-orange-500" />
            Top Gainers (24h)
          </CardTitle>
          <CardDescription>Hottest performing cryptocurrencies in the last 24 hours.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground p-4">No significant gainers to display right now or data is unavailable.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl">
          <Flame className="h-7 w-7 text-orange-500" />
          Top Gainers (24h)
        </CardTitle>
        <CardDescription>Top 10 performing cryptocurrencies by 24h price change.</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[400px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">#</TableHead>
                <TableHead>Asset</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right pr-4">Change</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topGainers.map((crypto, index) => (
                <TableRow key={crypto.id}>
                  <TableCell className="pl-4 text-muted-foreground w-[40px]">{index + 1}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Image
                        src={crypto.logoUrl}
                        alt={`${crypto.name} logo`}
                        width={24}
                        height={24}
                        className="rounded-full h-6 w-6"
                        data-ai-hint={`${crypto.name} icon`}
                      />
                      <div>
                        <div className="font-medium text-sm">{crypto.name}</div>
                        <div className="text-xs text-muted-foreground">{crypto.symbol}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm">{formatCurrency(crypto.currentPrice)}</TableCell>
                  <TableCell className="text-right font-mono text-sm text-primary pr-4">
                    <div className="flex items-center justify-end gap-1">
                      <ArrowUp className="h-3 w-3" />
                      {formatPercentage(crypto.change24h)}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
