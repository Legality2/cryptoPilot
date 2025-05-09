
'use client';

import type { CryptoCurrency } from '@/types/crypto';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Image from 'next/image';
import { ArrowUp, ArrowDown, TrendingUp } from 'lucide-react';
import { formatCurrency, formatPercentage } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

interface TrendingCryptosDisplayProps {
  cryptos: CryptoCurrency[];
  isLoading?: boolean;
}

export function TrendingCryptosDisplay({ cryptos, isLoading }: TrendingCryptosDisplayProps) {
  if (isLoading && (!cryptos || cryptos.length === 0)) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <TrendingUp className="h-7 w-7 text-primary" />
            Trending Cryptos
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4 p-2">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="space-y-2 flex-grow">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <Skeleton className="h-4 w-1/4" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }
  
  if (!cryptos || cryptos.length === 0) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <TrendingUp className="h-7 w-7 text-primary" />
            Trending Cryptos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p>No trending cryptocurrency data available or supported assets not found.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl">
          <TrendingUp className="h-7 w-7 text-primary" />
          Trending Cryptos
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">24h Change</TableHead>
              <TableHead className="text-right hidden md:table-cell">24h Volume</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cryptos.map((crypto) => (
              <TableRow key={crypto.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Image
                      src={crypto.logoUrl}
                      alt={`${crypto.name} logo`}
                      width={32}
                      height={32}
                      className="rounded-full"
                      data-ai-hint={`${crypto.name} icon`}
                    />
                    <div>
                      <div className="font-medium">{crypto.name}</div>
                      <div className="text-xs text-muted-foreground">{crypto.symbol}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(crypto.currentPrice)}</TableCell>
                <TableCell className={`text-right font-mono ${crypto.change24h >= 0 ? 'text-primary' : 'text-destructive'}`}>
                  <div className="flex items-center justify-end gap-1">
                    {crypto.change24h >= 0 ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
                    {formatPercentage(crypto.change24h)}
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono hidden md:table-cell">{formatCurrency(crypto.volume24h, undefined, 0)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
