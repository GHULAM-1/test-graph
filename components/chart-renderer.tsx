"use client";

import { Bar, BarChart, Line, LineChart, Area, AreaChart, Pie, PieChart, XAxis, YAxis, CartesianGrid, Cell, Legend } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, type ChartConfig } from '@/components/ui/chart';

interface ChartRendererProps {
  chartType: 'bar' | 'line' | 'area' | 'pie' | 'radial';
  title: string;
  description: string;
  data: any[];
  xAxisKey?: string;
  yAxisKeys?: string[];
}

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export function ChartRenderer({ chartType, title, description, data, xAxisKey, yAxisKeys }: ChartRendererProps) {
  console.log('ChartRenderer received:', { chartType, title, dataLength: data?.length, xAxisKey, yAxisKeys });
  console.log('Sample data:', data?.[0]);
  console.log('Full data array:', data);

  if (!data || data.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center text-muted-foreground">
            No data available to display
          </div>
        </CardContent>
      </Card>
    );
  }

  // Build chartConfig following shadcn pattern
  const chartConfig: ChartConfig = yAxisKeys?.reduce((acc, key, index) => {
    acc[key] = {
      label: key.charAt(0).toUpperCase() + key.slice(1),
      color: `hsl(var(--chart-${(index % 5) + 1}))`,
    };
    return acc;
  }, {} as ChartConfig) || {};

  console.log('Chart config:', chartConfig);
  console.log('Y-axis keys for rendering:', yAxisKeys);
  console.log('X-axis key for rendering:', xAxisKey);

  const renderChart = () => {
    switch (chartType) {
      case 'bar':
        return (
          <ChartContainer config={chartConfig} className="h-full w-full">
            <BarChart accessibilityLayer data={data} width={800} height={400}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey={xAxisKey}
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
              <ChartLegend content={<ChartLegendContent />} />
              {yAxisKeys?.map((key, index) => {
                const color = `hsl(var(--chart-${(index % 5) + 1}))`;
                console.log(`Bar ${key}: using color ${color}`);
                return <Bar key={key} dataKey={key} fill={color} radius={4} />;
              })}
            </BarChart>
          </ChartContainer>
        );

      case 'line':
        return (
          <ChartContainer config={chartConfig} className="min-h-[400px] w-full">
            <LineChart accessibilityLayer data={data}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey={xAxisKey}
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
              <ChartLegend content={<ChartLegendContent />} />
              {yAxisKeys?.map((key, index) => {
                const color = `hsl(var(--chart-${(index % 5) + 1}))`;
                return <Line key={key} type="monotone" dataKey={key} stroke={color} strokeWidth={2} />;
              })}
            </LineChart>
          </ChartContainer>
        );

      case 'area':
        return (
          <ChartContainer config={chartConfig} className="min-h-[400px] w-full">
            <AreaChart accessibilityLayer data={data}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey={xAxisKey}
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
              <ChartLegend content={<ChartLegendContent />} />
              {yAxisKeys?.map((key, index) => {
                const color = `hsl(var(--chart-${(index % 5) + 1}))`;
                return <Area key={key} type="monotone" dataKey={key} fill={color} stroke={color} />;
              })}
            </AreaChart>
          </ChartContainer>
        );

      case 'pie':
        return (
          <ChartContainer config={chartConfig} className="min-h-[400px] w-full">
            <PieChart>
              <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
              <Pie data={data} dataKey={yAxisKeys?.[0] || 'value'} nameKey={xAxisKey || 'name'} label>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <ChartLegend content={<ChartLegendContent />} />
            </PieChart>
          </ChartContainer>
        );

      default:
        return <div>Chart type not supported</div>;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {renderChart()}
      </CardContent>
    </Card>
  );
}
