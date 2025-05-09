
'use client';

import React, { useState, useEffect } from 'react';
import type { CryptoCurrency } from '@/types/crypto';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { DollarSign, ShoppingCart, TrendingDown, TrendingUp, Loader2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

interface CreateOrderCardProps {
  cryptos: CryptoCurrency[];
  balance: number;
  onPlaceOrder: (crypto: CryptoCurrency, amountUSD: number, side: 'buy' | 'sell') => Promise<void>;
  isLoading?: boolean; // For parent-level loading state disabling interactions
}

export function CreateOrderCard({ cryptos, balance, onPlaceOrder, isLoading: parentIsLoading }: CreateOrderCardProps) {
  const [assetSymbolInput, setAssetSymbolInput] = useState<string>('');
  const [resolvedAsset, setResolvedAsset] = useState<CryptoCurrency | null>(null);
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [amountUSD, setAmountUSD] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (assetSymbolInput) {
      const foundAsset = cryptos.find(
        (c) => c.displaySymbol.toLowerCase() === assetSymbolInput.toLowerCase().trim()
      );
      setResolvedAsset(foundAsset || null);
    } else {
      setResolvedAsset(null);
    }
  }, [assetSymbolInput, cryptos]);

  const quantity = resolvedAsset && parseFloat(amountUSD) > 0 && resolvedAsset.currentPrice > 0
    ? parseFloat(amountUSD) / resolvedAsset.currentPrice
    : 0;

  useEffect(() => {
    if (!resolvedAsset && amountUSD) {
      // Optionally reset amountUSD if resolvedAsset becomes invalid and an amount was entered.
      // setAmountUSD(''); 
    }
  }, [resolvedAsset, amountUSD]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedAsset || !assetSymbolInput) {
      toast({ variant: 'destructive', title: 'Missing Information', description: 'Please enter a valid asset symbol and ensure it is recognized.' });
      return;
    }
    if (!amountUSD) {
      toast({ variant: 'destructive', title: 'Missing Information', description: 'Please enter an amount.' });
      return;
    }

    const numericAmountUSD = parseFloat(amountUSD);
    if (isNaN(numericAmountUSD) || numericAmountUSD <= 0) {
      toast({ variant: 'destructive', title: 'Invalid Amount', description: 'Please enter a valid positive amount.' });
      return;
    }

    if (side === 'buy' && numericAmountUSD > balance) {
      toast({ variant: 'destructive', title: 'Insufficient Balance', description: `Your balance of ${formatCurrency(balance)} is not enough for this purchase.` });
      return;
    }
    
    setIsSubmitting(true);
    try {
      await onPlaceOrder(resolvedAsset, numericAmountUSD, side);
      setAssetSymbolInput('');
      setAmountUSD('');
      setResolvedAsset(null);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const internalIsLoading = parentIsLoading || cryptos.length === 0;

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl">
          <ShoppingCart className="h-7 w-7 text-primary" />
          Create Order
        </CardTitle>
        <CardDescription>Manually place buy or sell orders for cryptocurrencies or other assets.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="asset-symbol-manual-input">Asset Symbol</Label>
            <Input
              id="asset-symbol-manual-input"
              type="text"
              value={assetSymbolInput}
              onChange={(e) => setAssetSymbolInput(e.target.value)}
              placeholder="e.g., BTC/USD or AAPL"
              className="mt-1"
              disabled={internalIsLoading || isSubmitting}
              autoCapitalize="none"
            />
            {assetSymbolInput && !resolvedAsset && !internalIsLoading && (
              <p className="text-xs text-destructive mt-1">Asset not found or not supported.</p>
            )}
            {resolvedAsset && (
              <div className="mt-2 flex items-center gap-2 p-2 border rounded-md bg-muted/50">
                <Image 
                  src={resolvedAsset.logoUrl} 
                  alt={`${resolvedAsset.name} logo`} 
                  width={24} 
                  height={24} 
                  className="h-6 w-6 rounded-full"
                  data-ai-hint={`${resolvedAsset.name} icon`}
                />
                <div>
                  <p className="text-sm font-medium">{resolvedAsset.name} ({resolvedAsset.symbol})</p>
                  <p className="text-xs text-muted-foreground">Current Price: {formatCurrency(resolvedAsset.currentPrice)}</p>
                </div>
              </div>
            )}
          </div>

          <div>
            <Label>Order Type</Label>
            <RadioGroup
              value={side}
              onValueChange={(value) => setSide(value as 'buy' | 'sell')}
              className="flex gap-4 mt-1"
              disabled={internalIsLoading || isSubmitting || !resolvedAsset}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="buy" id="buy-order-manual" disabled={!resolvedAsset} />
                <Label htmlFor="buy-order-manual" className={`flex items-center gap-1 ${!resolvedAsset ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
                  <TrendingUp className="h-4 w-4 text-primary" /> Buy
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="sell" id="sell-order-manual" disabled={!resolvedAsset} />
                <Label htmlFor="sell-order-manual" className={`flex items-center gap-1 ${!resolvedAsset ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
                  <TrendingDown className="h-4 w-4 text-destructive" /> Sell
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div>
            <Label htmlFor="amount-usd-manual">Amount (USD)</Label>
            <div className="relative mt-1">
              <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="amount-usd-manual"
                type="number"
                value={amountUSD}
                onChange={(e) => setAmountUSD(e.target.value)}
                placeholder="e.g., 100"
                className="pl-8"
                disabled={internalIsLoading || isSubmitting || !resolvedAsset}
                min="0.01" 
                step="any"
              />
            </div>
            {resolvedAsset && parseFloat(amountUSD) > 0 && quantity > 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                Approx. {quantity.toFixed(8)} {resolvedAsset.symbol}
              </p>
            )}
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            type="submit" 
            disabled={internalIsLoading || isSubmitting || !resolvedAsset || !amountUSD || parseFloat(amountUSD) <= 0} 
            className="w-full"
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? 'Placing Order...' : `Place ${side === 'buy' ? 'Buy' : 'Sell'} Order`}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

