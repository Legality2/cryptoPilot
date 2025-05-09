
'use client';

import type React from 'react';
import { useState } from 'react';
import type { AIRecommendation, CryptoCurrency, AnalyzeCryptoTrendsInput, AnalyzeCryptoTrendsOutput } from '@/types/crypto';
import { analyzeCryptoTrends } from '@/ai/flows/analyze-crypto-trends';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { BrainCircuit, DollarSign, Zap, AlertTriangle, CheckCircle, Info, Loader2, Activity } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/utils';

interface TradePanelProps {
  trendingCryptos: CryptoCurrency[];
  topGainers: CryptoCurrency[];
  topLosers: CryptoCurrency[];
  balance: number;
  onSimulatePurchase: (crypto: CryptoCurrency, amountUSD: number) => void;
  riskTolerance: string;
  setRiskTolerance: (value: string) => void;
  isLoading?: boolean; // For parent-level loading state
}

export function TradePanel({
  trendingCryptos,
  topGainers,
  topLosers,
  balance,
  onSimulatePurchase: onSimulatePurchaseFromAI,
  riskTolerance,
  setRiskTolerance,
  isLoading: isParentLoading,
}: TradePanelProps) {
  const [aiAnalysisResult, setAiAnalysisResult] = useState<AnalyzeCryptoTrendsOutput | null>(null);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [isSubmittingTrade, setIsSubmittingTrade] = useState(false);
  const [purchaseAmount, setPurchaseAmount] = useState<string>('');
  const [selectedCryptoForPurchase, setSelectedCryptoForPurchase] = useState<CryptoCurrency | null>(null);
  const { toast } = useToast();

  const handleGetAIRecommendations = async () => {
    setIsLoadingAI(true);
    setAiAnalysisResult(null); 
    try {
      const aiInput: AnalyzeCryptoTrendsInput = {
        trendingCryptos: trendingCryptos.map(c => ({
          symbol: c.displaySymbol, 
          volume: c.volume24h,
          change: c.change24h,
        })),
        riskTolerance: riskTolerance as 'low' | 'medium' | 'high',
      };

      if (topGainers && topGainers.length > 0) {
        aiInput.topGainers = topGainers.map(c => ({
          symbol: c.displaySymbol,
          volume: c.volume24h,
          change: c.change24h,
        }));
      }

      if (topLosers && topLosers.length > 0) {
        aiInput.topLosers = topLosers.map(c => ({
          symbol: c.displaySymbol,
          volume: c.volume24h,
          change: c.change24h,
        }));
      }
      
      const analysisOutput = await analyzeCryptoTrends(aiInput);
      setAiAnalysisResult(analysisOutput);
    } catch (error) {
      console.error('Error fetching AI analysis:', error);
      toast({
        variant: 'destructive',
        title: 'AI Analysis Failed',
        description: 'Could not retrieve analysis from the AI.',
      });
    } finally {
      setIsLoadingAI(false);
    }
  };

  const handlePurchase = async () => {
    if (!selectedCryptoForPurchase || !purchaseAmount) return;
    const amount = parseFloat(purchaseAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({ variant: 'destructive', title: 'Invalid Amount', description: 'Please enter a valid positive amount.' });
      return;
    }
    if (amount > balance) {
      toast({ variant: 'destructive', title: 'Insufficient Balance', description: `Your balance of ${formatCurrency(balance)} is not enough.` });
      return;
    }
    setIsSubmittingTrade(true);
    try {
      await onSimulatePurchaseFromAI(selectedCryptoForPurchase, amount); 
      setPurchaseAmount('');
      setSelectedCryptoForPurchase(null);
    } catch (error) {
      // Error toast handled by onSimulatePurchaseFromAI or CryptoPilotClientPage
    } finally {
      setIsSubmittingTrade(false);
    }
  };

  const getRecommendationIcon = (recommendation: string) => {
    if (recommendation.toLowerCase().includes('buy')) return <CheckCircle className="h-5 w-5 text-primary" />;
    if (recommendation.toLowerCase().includes('sell')) return <AlertTriangle className="h-5 w-5 text-destructive" />;
    if (recommendation.toLowerCase().includes('hold')) return <Info className="h-5 w-5 text-blue-500" />;
    return <Zap className="h-5 w-5 text-yellow-500" />;
  };
  
  const localIsLoading = isParentLoading && trendingCryptos.length === 0;


  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl">
          <BrainCircuit className="h-7 w-7 text-primary" />
          AI Trading Assistant
        </CardTitle>
        <CardDescription>Set your risk tolerance and let AI analyze the market for you.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label htmlFor="risk-tolerance" className="text-base">Risk Tolerance</Label>
          <Select value={riskTolerance} onValueChange={setRiskTolerance} disabled={isLoadingAI || localIsLoading}>
            <SelectTrigger id="risk-tolerance" className="w-full md:w-[200px] mt-1">
              <SelectValue placeholder="Select risk level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button onClick={handleGetAIRecommendations} disabled={isLoadingAI || localIsLoading || trendingCryptos.length === 0} size="lg">
          {isLoadingAI && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isLoadingAI ? 'Analyzing...' : 'Get AI Analysis'}
        </Button>

        {isLoadingAI && (
          <div className="space-y-4">
             <Card>
              <CardHeader><Skeleton className="h-6 w-1/3" /></CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </CardContent>
            </Card>
            {[1, 2].map(i => (
              <Card key={i}>
                <CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader>
                <CardContent className="space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!isLoadingAI && aiAnalysisResult && (aiAnalysisResult.marketInsight || (aiAnalysisResult.recommendations && aiAnalysisResult.recommendations.length > 0)) && (
          <div className="space-y-6">
            {aiAnalysisResult.marketInsight && (
              <div>
                <h3 className="text-xl font-semibold mb-2 flex items-center gap-2">
                  <Activity className="h-6 w-6 text-primary" /> {/* Using Activity for market pulse */}
                  Overall Market Insight
                </h3>
                <Card className="bg-card/50">
                  <CardContent className="pt-4 text-sm text-muted-foreground">
                    {aiAnalysisResult.marketInsight}
                  </CardContent>
                </Card>
              </div>
            )}

            {aiAnalysisResult.recommendations && aiAnalysisResult.recommendations.length > 0 && (
              <div>
                <h3 className="text-xl font-semibold mb-2">Individual Asset Insights:</h3>
                <div className="space-y-4">
                  {aiAnalysisResult.recommendations.map((rec, index) => {
                    const cryptoDetails = trendingCryptos.find(c => c.displaySymbol === rec.symbol) || 
                                          topGainers.find(c => c.displaySymbol === rec.symbol) ||
                                          topLosers.find(c => c.displaySymbol === rec.symbol);
                    return (
                      <Card key={index} className="bg-card/50">
                        <CardHeader>
                          <CardTitle className="flex items-center justify-between text-lg">
                            <div className="flex items-center gap-2">
                              {getRecommendationIcon(rec.recommendation)}
                              {cryptoDetails?.name || rec.symbol}
                              <span className={`text-sm font-normal px-2 py-0.5 rounded-full ${
                                  rec.recommendation.toLowerCase().includes('buy') ? 'bg-primary/20 text-primary' :
                                  rec.recommendation.toLowerCase().includes('sell') ? 'bg-destructive/20 text-destructive' :
                                  'bg-blue-500/20 text-blue-500'
                                }`}>
                                {rec.recommendation.toUpperCase()}
                              </span>
                            </div>
                            <span className="text-sm font-normal text-muted-foreground">Conf: {(rec.confidence * 100).toFixed(0)}%</span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground">{rec.reason}</p>
                        </CardContent>
                        {rec.recommendation.toLowerCase().includes('buy') && cryptoDetails && (
                          <CardFooter>
                            <Button variant="outline" size="sm" onClick={() => setSelectedCryptoForPurchase(cryptoDetails)} disabled={isSubmittingTrade || localIsLoading}>
                              Simulate Purchase for {cryptoDetails.symbol}
                            </Button>
                          </CardFooter>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}
             {(!aiAnalysisResult.recommendations || aiAnalysisResult.recommendations.length === 0) && aiAnalysisResult.marketInsight && (
                 <p className="text-muted-foreground text-center mt-4">No specific asset recommendations were generated at this time. General market insight is available above.</p>
             )}
          </div>
        )}
         {!isLoadingAI && !aiAnalysisResult && !localIsLoading && (
          <p className="text-muted-foreground text-center">Click "Get AI Analysis" to see insights.</p>
        )}


        {selectedCryptoForPurchase && (
          <Card className="mt-6 border-primary border-2">
            <CardHeader>
              <CardTitle>Simulate Purchase: {selectedCryptoForPurchase.name} ({selectedCryptoForPurchase.symbol})</CardTitle>
              <CardDescription>
                Current Price: {formatCurrency(selectedCryptoForPurchase.currentPrice)}. Your Balance: {formatCurrency(balance)}.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label htmlFor="purchase-amount">Amount (USD)</Label>
                <div className="relative mt-1">
                  <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="purchase-amount"
                    type="number"
                    value={purchaseAmount}
                    onChange={(e) => setPurchaseAmount(e.target.value)}
                    placeholder="e.g., 100"
                    className="pl-8"
                    disabled={isSubmittingTrade}
                    min="0.01"
                    step="any"
                  />
                </div>
              </div>
              <Button onClick={handlePurchase} disabled={isSubmittingTrade || !purchaseAmount || parseFloat(purchaseAmount) <=0 || parseFloat(purchaseAmount) > balance }>
                 {isSubmittingTrade && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSubmittingTrade ? "Submitting..." : "Confirm Purchase"}
              </Button>
              <Button variant="ghost" onClick={() => setSelectedCryptoForPurchase(null)} className="ml-2" disabled={isSubmittingTrade}>Cancel</Button>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}

