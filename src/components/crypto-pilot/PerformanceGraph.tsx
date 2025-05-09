
'use client';

import type { PerformanceDataPoint } from '@/types/crypto';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';
import { BarChartBig } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Skeleton } from '../ui/skeleton';

interface PerformanceGraphProps {
  data: PerformanceDataPoint[];
  isLoading?: boolean;
}

const chartConfig = {
  portfolioValue: {
    label: 'Portfolio Value',
    color: 'hsl(var(--primary))',
  },
};

export function PerformanceGraph({ data, isLoading }: PerformanceGraphProps) {
  if (isLoading) {
     return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <BarChartBig className="h-7 w-7 text-primary" />
            Performance
          </CardTitle>
          <CardDescription>Track your portfolio value over time.</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex flex-col items-center justify-center space-y-4 p-6">
            <Skeleton className="h-[200px] w-full" />
            <Skeleton className="h-8 w-3/4" />
        </CardContent>
      </Card>
    );
  }

  if (!data || data.length < 2) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <BarChartBig className="h-7 w-7 text-primary" />
            Performance
          </CardTitle>
          <CardDescription>Track your portfolio value over time.</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <p className="text-muted-foreground">Not enough data to display graph. Make some trades or check back later!</p>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl">
          <BarChartBig className="h-7 w-7 text-primary" />
          Performance
        </CardTitle>
        <CardDescription>Portfolio value over time.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <defs>
                <linearGradient id="colorPortfolioValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="date" 
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} 
                tickLine={{ stroke: 'hsl(var(--muted-foreground))' }}
                interval="preserveStartEnd" // Show first and last tick
                // Consider adding more ticks if data span is large
                // tickCount={data.length > 30 ? Math.floor(data.length / 7) : undefined}
              />
              <YAxis 
                tickFormatter={(value: number) => {
                    return formatCurrency(value, undefined, 0); // No decimals for Y-axis overview
                }}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} 
                tickLine={{ stroke: 'hsl(var(--muted-foreground))' }}
                domain={['auto', 'auto']} // Auto domain based on data
                allowDataOverflow={false}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <ChartTooltipContent
                        className="w-[180px]"
                        label={label}
                        payload={payload.map(p => ({
                          ...p,
                          value: formatCurrency(p.value as number),
                        }))}
                        indicator="dot"
                        hideIndicator={false}
                       />
                    );
                  }
                  return null;
                }}
                cursor={{ fill: 'hsl(var(--primary))', fillOpacity: 0.1 }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="hsl(var(--primary))"
                fillOpacity={1}
                fill="url(#colorPortfolioValue)"
                strokeWidth={2}
                name={chartConfig.portfolioValue.label as string}
                dot={false}
              />
               <ChartLegend content={<ChartLegendContent nameKey="name" />} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
