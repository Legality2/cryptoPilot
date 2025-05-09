
'use client';

import type { AlpacaTrade } from '@/types/crypto';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { History } from 'lucide-react';
import { formatCurrency, formatTimestamp } from '@/lib/utils';

interface TransactionHistoryProps {
  trades: AlpacaTrade[];
}

export function TransactionHistory({ trades }: TransactionHistoryProps) {
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl">
          <History className="h-7 w-7 text-primary" />
          Transaction History (Filled Orders)
        </CardTitle>
        <CardDescription>Review your past simulated trades from Alpaca.</CardDescription>
      </CardHeader>
      <CardContent>
        {trades.length === 0 ? (
          <p className="text-muted-foreground">No filled transactions yet. Simulate a purchase to see it here.</p>
        ) : (
          <ScrollArea className="h-[300px] rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Symbol</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right hidden sm:table-cell">Avg. Price</TableHead>
                  <TableHead className="text-right">Total Value</TableHead>
                   <TableHead className="text-right hidden md:table-cell">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trades.map((trade) => (
                  <TableRow key={trade.id}>
                    <TableCell className="text-xs">{formatTimestamp(trade.timestamp)}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        trade.type === 'buy' ? 'bg-primary/20 text-primary' : 'bg-destructive/20 text-destructive'
                      }`}>
                        {trade.type.toUpperCase()}
                      </span>
                    </TableCell>
                    <TableCell className="font-medium">{trade.cryptoDisplaySymbol}</TableCell>
                    <TableCell className="text-right font-mono">{trade.amountCrypto.toFixed(6)}</TableCell>
                    <TableCell className="text-right font-mono hidden sm:table-cell">{formatCurrency(trade.pricePerCoin)}</TableCell>
                    <TableCell className="text-right font-mono">{formatCurrency(trade.totalValue)}</TableCell>
                    <TableCell className="text-right text-xs hidden md:table-cell">{trade.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
