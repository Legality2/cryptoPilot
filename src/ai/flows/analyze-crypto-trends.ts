'use server';
/**
 * @fileOverview Analyzes trending crypto data, including top gainers/losers, from Alpaca and provides insights for simulated purchase decisions.
 *
 * - analyzeCryptoTrends - A function that analyzes crypto trends based on risk tolerance and market context.
 * - AnalyzeCryptoTrendsInput - The input type for the analyzeCryptoTrends function.
 * - AnalyzeCryptoTrendsOutput - The return type for the analyzeCryptoTrends function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CryptoTrendInfoSchema = z.object({
  symbol: z.string().describe('The ticker symbol of the cryptocurrency (e.g., BTC/USD).'),
  volume: z.number().describe('The trading volume of the cryptocurrency.'),
  change: z.number().describe('The price change percentage of the cryptocurrency.'),
});

const AnalyzeCryptoTrendsInputSchema = z.object({
  trendingCryptos: z.array(CryptoTrendInfoSchema)
    .describe('A list of generally trending cryptocurrencies.'),
  topGainers: z.array(CryptoTrendInfoSchema)
    .optional()
    .describe('An optional list of the top performing cryptocurrencies by price change in the last 24 hours.'),
  topLosers: z.array(CryptoTrendInfoSchema)
    .optional()
    .describe('An optional list of the worst performing cryptocurrencies by price change in the last 24 hours.'),
  riskTolerance: z.enum(['low', 'medium', 'high']).describe('The risk tolerance of the user.'),
});
export type AnalyzeCryptoTrendsInput = z.infer<typeof AnalyzeCryptoTrendsInputSchema>;

const AnalyzeCryptoTrendsOutputSchema = z.object({
  marketInsight: z.string().describe('A general overview and insight into the current crypto market state based on the provided data, considering overall trends, volatility, and potential sentiment indicated by gainers and losers.'),
  recommendations: z.array(
    z.object({
      symbol: z.string().describe('The ticker symbol of the cryptocurrency (e.g., BTC/USD).'),
      recommendation: z.string().describe('The recommendation for the cryptocurrency (e.g., buy, sell, hold).'),
      confidence: z.number().min(0).max(1).describe('The confidence level of the recommendation (0-1).'),
      reason: z.string().describe('The reason for the recommendation.'),
    })
  ).describe('The analysis and recommendations for selected cryptocurrencies.')
});
export type AnalyzeCryptoTrendsOutput = z.infer<typeof AnalyzeCryptoTrendsOutputSchema>;

export async function analyzeCryptoTrends(input: AnalyzeCryptoTrendsInput): Promise<AnalyzeCryptoTrendsOutput> {
  return analyzeCryptoTrendsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeCryptoTrendsPrompt',
  input: {schema: AnalyzeCryptoTrendsInputSchema},
  output: {schema: AnalyzeCryptoTrendsOutputSchema},
  prompt: `You are an AI investment advisor specializing in cryptocurrency.
First, provide a general 'marketInsight' summarizing the current crypto market conditions based on the data provided (trending cryptos, top gainers, top losers). This insight should touch upon overall trends, volatility, and potential market sentiment.

Then, analyze the following cryptocurrency data and provide a recommendation (buy, sell, hold) for selected cryptocurrencies, along with a confidence level (0-1) and a reason, based on the user's riskTolerance.

Focus your primary analysis and recommendations on the 'Trending Cryptocurrencies' list.
Use 'Top Gainers' and 'Top Losers' as additional market context. These lists can help identify momentum or potential reversals. Consider them when evaluating the 'Trending Cryptocurrencies' or if a gainer/loser presents a particularly noteworthy opportunity or risk aligned with the user's risk tolerance.

Risk Tolerance: {{{riskTolerance}}}

Trending Cryptocurrencies for primary analysis:
{{#each trendingCryptos}}
  - Symbol: {{{symbol}}}, Volume: {{{volume}}}, Change (24h): {{{change}}}%
{{else}}
  No specific trending cryptocurrencies provided for primary analysis.
{{/each}}

{{#if topGainers.length}}
Top Gainers (24h) for market context:
{{#each topGainers}}
  - Symbol: {{{symbol}}}, Volume: {{{volume}}}, Change (24h): {{{change}}}%
{{/each}}
{{/if}}

{{#if topLosers.length}}
Top Losers (24h) for market context:
{{#each topLosers}}
  - Symbol: {{{symbol}}}, Volume: {{{volume}}}, Change (24h): {{{change}}}%
{{/each}}
{{/if}}

Provide recommendations for cryptocurrencies from the 'Trending Cryptocurrencies' list. If a currency from 'Top Gainers' or 'Top Losers' is particularly relevant given the risk tolerance and market conditions, you may also include a recommendation for it.
Format your response as a JSON object with two keys: 'marketInsight' (a string) and 'recommendations' (an array of objects, where each object contains the symbol, recommendation, confidence, and reason for one cryptocurrency).
`,
});

const analyzeCryptoTrendsFlow = ai.defineFlow(
  {
    name: 'analyzeCryptoTrendsFlow',
    inputSchema: AnalyzeCryptoTrendsInputSchema,
    outputSchema: AnalyzeCryptoTrendsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

