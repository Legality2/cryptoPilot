'use client';

import type { PerformanceDataPoint } from '@/types/crypto';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';
import { BarChartBig } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface PerformanceGraphProps {
  data: PerformanceDataPoint[];
}

const chartConfig = {
  portfolioValue: {
    label: 'Portfolio Value',
    color: 'hsl(var(--primary))',
  },
};

export function PerformanceGraph({ data }: PerformanceGraphProps) {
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
          <p className="text-muted-foreground">Not enough data to display graph. Make some trades!</p>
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
              />
              <YAxis 
                tickFormatter={(value: number) => {
                  if (Math.abs(value) >= 1000) {
                    return `$${Math.round(value / 1000)}k`;
                  }
                  // formatCurrency will use its default 'USD'
                  return formatCurrency(value);
                }}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} 
                tickLine={{ stroke: 'hsl(var(--muted-foreground))' }}
                domain={['dataMin - 100', 'dataMax + 100']}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-lg border bg-background p-2 shadow-sm">
                        <div className="grid grid-cols-1 gap-1.5">
                           <span className="text-sm font-semibold text-foreground">{label}</span>
                           <span className="text-sm text-primary">
                            Value: {formatCurrency(payload[0].value as number)}
                          </span>
                        </div>
                      </div>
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
                name="Portfolio Value"
              />
               <ChartLegend content={<ChartLegendContent />} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
