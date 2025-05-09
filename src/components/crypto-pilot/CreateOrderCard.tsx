
'use client';

import React, { useState, useEffect } from 'react';
import type { CryptoCurrency } from '@/types/crypto';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
  const [selectedCryptoId, setSelectedCryptoId] = useState<string>('');
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [amountUSD, setAmountUSD] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const selectedCrypto = cryptos.find(c => c.id === selectedCryptoId);
  const quantity = selectedCrypto && parseFloat(amountUSD) > 0 && selectedCrypto.currentPrice > 0
    ? parseFloat(amountUSD) / selectedCrypto.currentPrice
    : 0;

  // Effect to potentially clear amount or re-validate if selected crypto changes
  useEffect(() => {
    if (!selectedCrypto && amountUSD) {
      // If the selected crypto becomes invalid (e.g. filtered out), consider resetting amount
      // For now, just ensures selectedCrypto is valid for calculations
    }
  }, [selectedCrypto, amountUSD]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCrypto || !amountUSD) {
      toast({ variant: 'destructive', title: 'Missing Information', description: 'Please select a cryptocurrency and enter an amount.' });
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
    
    // For selling, Alpaca's API will ultimately check if the user has sufficient assets.
    // A client-side check would require passing the portfolio into this component.

    setIsSubmitting(true);
    try {
      await onPlaceOrder(selectedCrypto, numericAmountUSD, side);
      // Reset form fields on successful initiation. Toast for success is handled by parent.
      setSelectedCryptoId('');
      setAmountUSD('');
      // setSide('buy'); // Optionally reset side, or keep user's last choice
    } catch (error: any) {
      // Error toast is likely handled by parent, but can add a fallback here if needed
      // toast({ variant: 'destructive', title: 'Order Failed', description: error.message || 'Could not place order.' });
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
        <CardDescription>Manually place buy or sell orders for cryptocurrencies.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="crypto-select-manual">Cryptocurrency</Label>
            <Select
              value={selectedCryptoId}
              onValueChange={setSelectedCryptoId}
              disabled={internalIsLoading || isSubmitting}
            >
              <SelectTrigger id="crypto-select-manual">
                <SelectValue placeholder="Select asset..." />
              </SelectTrigger>
              <SelectContent>
                {cryptos.map(crypto => (
                  <SelectItem key={crypto.id} value={crypto.id}>
                    <div className="flex items-center gap-2">
                      <Image 
                        src={crypto.logoUrl} 
                        alt={`${crypto.name} logo`} 
                        width={20} 
                        height={20} 
                        className="h-5 w-5 rounded-full"
                        data-ai-hint={`${crypto.name} icon`}
                      />
                      {crypto.name} ({crypto.symbol}) - {formatCurrency(crypto.currentPrice)}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Order Type</Label>
            <RadioGroup
              value={side}
              onValueChange={(value) => setSide(value as 'buy' | 'sell')}
              className="flex gap-4 mt-1"
              disabled={internalIsLoading || isSubmitting}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="buy" id="buy-order-manual" />
                <Label htmlFor="buy-order-manual" className="flex items-center gap-1 cursor-pointer">
                  <TrendingUp className="h-4 w-4 text-primary" /> Buy
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="sell" id="sell-order-manual" />
                <Label htmlFor="sell-order-manual" className="flex items-center gap-1 cursor-pointer">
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
                disabled={internalIsLoading || isSubmitting || !selectedCryptoId}
                min="0.01" // Minimum realistic trade amount
                step="any"
              />
            </div>
            {selectedCrypto && parseFloat(amountUSD) > 0 && quantity > 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                Approx. {quantity.toFixed(8)} {selectedCrypto.symbol}
              </p>
            )}
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            type="submit" 
            disabled={internalIsLoading || isSubmitting || !selectedCryptoId || !amountUSD || parseFloat(amountUSD) <= 0} 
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
