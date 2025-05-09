'use client';

import React, { useState, useEffect } from 'react';
import type { CryptoCurrency, CryptoAsset } from '@/types/crypto';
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
  cryptos: CryptoCurrency[]; // Assets with live market data
  allSupportedAssets: CryptoAsset[]; // All defined assets for symbol recognition
  balance: number;
  onPlaceOrder: (crypto: CryptoCurrency, amountUSD: number, side: 'buy' | 'sell') => Promise<void>;
  isLoading?: boolean; // For parent-level loading state disabling interactions
}

export function CreateOrderCard({ 
  cryptos, 
  allSupportedAssets, 
  balance, 
  onPlaceOrder, 
  isLoading: parentIsLoading 
}: CreateOrderCardProps) {
  const [assetSymbolInput, setAssetSymbolInput] = useState<string>('');
  const [resolvedAsset, setResolvedAsset] = useState<CryptoCurrency | null>(null); // For asset with live data
  const [matchedDefinedAsset, setMatchedDefinedAsset] = useState<CryptoAsset | null>(null); // For asset found in master list
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [amountUSD, setAmountUSD] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (assetSymbolInput) {
      const symbolToFind = assetSymbolInput.toLowerCase().trim();
      
      const definedAsset = allSupportedAssets.find(
        (asset) => asset.displaySymbol.toLowerCase() === symbolToFind
      );
      setMatchedDefinedAsset(definedAsset || null);

      if (definedAsset) {
        const liveDataForAsset = cryptos.find(
          (crypto) => crypto.displaySymbol.toLowerCase() === symbolToFind
        );
        setResolvedAsset(liveDataForAsset || null);
      } else {
        setResolvedAsset(null);
      }
    } else {
      setMatchedDefinedAsset(null);
      setResolvedAsset(null);
    }
  }, [assetSymbolInput, allSupportedAssets, cryptos]);


  const quantity = resolvedAsset && parseFloat(amountUSD) > 0 && resolvedAsset.currentPrice > 0
    ? parseFloat(amountUSD) / resolvedAsset.currentPrice
    : 0;

  useEffect(() => {
    // If the matched defined asset changes (e.g. user types a new valid symbol)
    // but there's no live data for it (resolvedAsset is null),
    // we might want to clear the amount, or ensure controls depending on resolvedAsset are disabled.
    // Current logic already disables controls if resolvedAsset is null, which is good.
    if (!resolvedAsset && matchedDefinedAsset && amountUSD) {
      // Consider if amountUSD should be cleared if price becomes unavailable for a selected asset.
      // For now, let's keep it, as re-enabling might happen if price data comes back.
    }
  }, [resolvedAsset, matchedDefinedAsset, amountUSD]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchedDefinedAsset || !assetSymbolInput) {
      toast({ variant: 'destructive', title: 'Invalid Asset', description: 'Please enter a valid asset symbol.' });
      return;
    }
    if (!resolvedAsset) {
        toast({ variant: 'destructive', title: 'Price Unavailable', description: 'Live pricing data is not available for this asset. Cannot place order.' });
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
      await onPlaceOrder(resolvedAsset, numericAmountUSD, side); // onPlaceOrder expects CryptoCurrency (with price)
      setAssetSymbolInput('');
      setAmountUSD('');
      setMatchedDefinedAsset(null);
      setResolvedAsset(null);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const internalIsLoading = parentIsLoading || cryptos.length === 0 && allSupportedAssets.length === 0;
  const canTradeAsset = !!resolvedAsset; // True only if we have live price data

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
            {assetSymbolInput && !matchedDefinedAsset && !internalIsLoading && (
              <p className="text-xs text-destructive mt-1">Asset not found or not supported.</p>
            )}
            {matchedDefinedAsset && (
              <div className="mt-2 flex items-center gap-2 p-2 border rounded-md bg-muted/50">
                <Image 
                  src={matchedDefinedAsset.logoUrl} 
                  alt={`${matchedDefinedAsset.name} logo`} 
                  width={24} 
                  height={24} 
                  className="h-6 w-6 rounded-full"
                  data-ai-hint={`${matchedDefinedAsset.name} icon`}
                />
                <div>
                  <p className="text-sm font-medium">{matchedDefinedAsset.name} ({matchedDefinedAsset.symbol})</p>
                  {resolvedAsset ? (
                     <p className="text-xs text-muted-foreground">Current Price: {formatCurrency(resolvedAsset.currentPrice)}</p>
                  ) : assetSymbolInput && matchedDefinedAsset ? ( // Only show if user has typed and matched an asset
                    <p className="text-xs text-amber-500">Price data unavailable. Trading disabled.</p>
                  ) : null}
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
              disabled={internalIsLoading || isSubmitting || !canTradeAsset}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="buy" id="buy-order-manual" disabled={!canTradeAsset} />
                <Label htmlFor="buy-order-manual" className={`flex items-center gap-1 ${!canTradeAsset ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
                  <TrendingUp className="h-4 w-4 text-primary" /> Buy
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="sell" id="sell-order-manual" disabled={!canTradeAsset} />
                <Label htmlFor="sell-order-manual" className={`flex items-center gap-1 ${!canTradeAsset ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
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
                disabled={internalIsLoading || isSubmitting || !canTradeAsset}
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
            disabled={internalIsLoading || isSubmitting || !canTradeAsset || !amountUSD || parseFloat(amountUSD) <= 0} 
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
