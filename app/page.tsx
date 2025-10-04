"use client";

import { useState } from 'react';
import { ChartRenderer } from '@/components/chart-renderer';

export default function Home() {
  const [input, setInput] = useState('');
  const [chartData, setChartData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Hardcoded test data
  const testData = {
    chartType: 'bar',
    title: 'Product Sales by Category',
    description: 'Sales data by product category',
    xAxisKey: 'category',
    yAxisKeys: ['sales'],
    data: [
      { category: "Electronics", sales: 12500, units: 245 },
      { category: "Clothing", sales: 8900, units: 456 },
      { category: "Food", sales: 15600, units: 890 },
      { category: "Books", sales: 6700, units: 320 },
      { category: "Home", sales: 9800, units: 178 }
    ]
  };

  const testLineData = {
    chartType: 'line',
    title: 'Monthly Revenue Trends',
    description: 'Revenue over time',
    xAxisKey: 'month',
    yAxisKeys: ['revenue', 'expenses'],
    data: [
      { month: "Jan", revenue: 4200, expenses: 2400 },
      { month: "Feb", revenue: 3800, expenses: 2200 },
      { month: "Mar", revenue: 5100, expenses: 2800 },
      { month: "Apr", revenue: 4600, expenses: 2600 },
      { month: "May", revenue: 5400, expenses: 3000 },
      { month: "Jun", revenue: 6200, expenses: 3400 }
    ]
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    setChartData(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: input }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      console.log('Chart data received:', data);

      if (!data.data || !data.data.length) {
        throw new Error('No data in response');
      }

      setChartData(data);
    } catch (error) {
      console.error('Error:', error);
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-8 sm:p-20">
      <main className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">AI Chart Generator</h1>
          <p className="text-muted-foreground">
            Ask me to visualize data and I'll generate the appropriate chart for you.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mb-8">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="E.g., 'Show me revenue trends over time'"
              className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800 disabled:opacity-50"
            >
              {loading ? 'Generating...' : 'Generate'}
            </button>
            <button
              type="button"
              onClick={() => setChartData(testData)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
            >
              Test Bar
            </button>
            <button
              type="button"
              onClick={() => setChartData(testLineData)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
            >
              Test Line
            </button>
          </div>
        </form>

        {chartData && (
          <ChartRenderer
            chartType={chartData.chartType}
            title={chartData.title}
            description={chartData.description}
            data={chartData.data}
            xAxisKey={chartData.xAxisKey}
            yAxisKeys={chartData.yAxisKeys}
          />
        )}

        {!chartData && !loading && (
          <div className="text-center py-16 text-gray-500">
            <p className="text-lg mb-4">Try asking:</p>
            <ul className="space-y-2">
              <li>"Show revenue, expenses and profit by month"</li>
              <li>"Display product sales by category"</li>
              <li>"Show regional customer distribution"</li>
              <li>"Compare user growth over time"</li>
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}
