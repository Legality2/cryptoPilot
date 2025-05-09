'use client';

import type { CryptoCurrency } from '@/types/crypto';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Image from 'next/image';
import { ArrowUp, ArrowDown, TrendingUp } from 'lucide-react';
import { formatCurrency, formatPercentage } from '@/lib/utils';

interface TrendingCryptosDisplayProps {
  cryptos: CryptoCurrency[];
}

export function TrendingCryptosDisplay({ cryptos }: TrendingCryptosDisplayProps) {
  if (!cryptos || cryptos.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-primary" />
            Trending Cryptocurrencies
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p>No trending cryptocurrency data available at the moment.</p>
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
                <TableCell className="text-right font-mono hidden md:table-cell">{formatCurrency(crypto.volume24h)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
