'use server';
/**
 * @fileOverview Analyzes trending crypto data from Alpaca and provides insights for simulated purchase decisions.
 *
 * - analyzeCryptoTrends - A function that analyzes crypto trends based on risk tolerance.
 * - AnalyzeCryptoTrendsInput - The input type for the analyzeCryptoTrends function.
 * - AnalyzeCryptoTrendsOutput - The return type for the analyzeCryptoTrends function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeCryptoTrendsInputSchema = z.object({
  trendingCryptos: z.array(
    z.object({
      symbol: z.string().describe('The ticker symbol of the cryptocurrency.'),
      volume: z.number().describe('The trading volume of the cryptocurrency.'),
      change: z.number().describe('The price change of the cryptocurrency.'),
    })
  ).describe('The list of trending cryptocurrencies from Alpaca API.'),
  riskTolerance: z.enum(['low', 'medium', 'high']).describe('The risk tolerance of the user.'),
});
export type AnalyzeCryptoTrendsInput = z.infer<typeof AnalyzeCryptoTrendsInputSchema>;

const AnalyzeCryptoTrendsOutputSchema = z.array(
  z.object({
    symbol: z.string().describe('The ticker symbol of the cryptocurrency.'),
    recommendation: z.string().describe('The recommendation for the cryptocurrency (e.g., buy, sell, hold).'),
    confidence: z.number().describe('The confidence level of the recommendation (0-1).'),
    reason: z.string().describe('The reason for the recommendation.'),
  })
).describe('The analysis and recommendations for each trending cryptocurrency.');
export type AnalyzeCryptoTrendsOutput = z.infer<typeof AnalyzeCryptoTrendsOutputSchema>;

export async function analyzeCryptoTrends(input: AnalyzeCryptoTrendsInput): Promise<AnalyzeCryptoTrendsOutput> {
  return analyzeCryptoTrendsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeCryptoTrendsPrompt',
  input: {schema: AnalyzeCryptoTrendsInputSchema},
  output: {schema: AnalyzeCryptoTrendsOutputSchema},
  prompt: `You are an AI investment advisor specializing in cryptocurrency. Analyze the following trending cryptocurrencies and provide a recommendation (buy, sell, hold) for each, along with a confidence level (0-1) and a reason, based on the user's risk tolerance.

Risk Tolerance: {{{riskTolerance}}}

Trending Cryptocurrencies:
{{#each trendingCryptos}}
  - Symbol: {{{symbol}}}, Volume: {{{volume}}}, Change: {{{change}}}
{{/each}}

Format your response as a JSON array of objects, where each object contains the symbol, recommendation, confidence, and reason for one cryptocurrency.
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
