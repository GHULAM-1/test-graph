import { openai } from '@ai-sdk/openai';
import { generateObject } from 'ai';
import { z } from 'zod';
import { salesData, productData, regionData, timeSeriesData } from '@/lib/data';

// Define the complete chart response schema - AI generates everything including data
const chartResponseSchema = z.object({
  chartType: z.enum(['bar', 'line', 'area', 'pie', 'radial']),
  title: z.string(),
  description: z.string(),
  xAxisKey: z.string(),
  yAxisKeys: z.array(z.string()),
  data: z.array(z.record(z.string(), z.union([z.string(), z.number()]))),
});

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    console.log('Received prompt:', prompt);
    console.log('OpenAI API Key exists:', !!process.env.OPENAI_API_KEY);
    console.log('API Key starts with:', process.env.OPENAI_API_KEY?.substring(0, 7));

    // Determine which dataset to use based on the prompt
    let selectedData;
    let datasetName = '';

    if (prompt.toLowerCase().includes('revenue') || prompt.toLowerCase().includes('profit') || prompt.toLowerCase().includes('expense')) {
      selectedData = salesData;
      datasetName = 'Sales Data (monthly)';
    } else if (prompt.toLowerCase().includes('product') || prompt.toLowerCase().includes('category')) {
      selectedData = productData;
      datasetName = 'Product Data';
    } else if (prompt.toLowerCase().includes('region') || prompt.toLowerCase().includes('customer')) {
      selectedData = regionData;
      datasetName = 'Region Data';
    } else if (prompt.toLowerCase().includes('user') || prompt.toLowerCase().includes('growth') || prompt.toLowerCase().includes('session')) {
      selectedData = timeSeriesData;
      datasetName = 'Time Series Data';
    } else {
      selectedData = salesData; // default
      datasetName = 'Sales Data (monthly)';
    }

    console.log('Selected dataset:', datasetName);
    console.log('Selected data sample:', selectedData.slice(0, 2));

    // Build a detailed prompt for the AI
    const aiPrompt = `You are a data visualization expert. Analyze the user's request and generate a complete chart configuration.

AVAILABLE DATA:
${JSON.stringify(selectedData, null, 2)}

USER REQUEST: "${prompt}"

YOUR TASK:
1. Analyze what the user wants to see from this data
2. Choose the best chart type (bar, line, area, pie, or radial)
3. Return the COMPLETE data array that should be displayed (you can filter, sort, or use all data as needed)
4. Identify the correct xAxisKey (the field name for x-axis, e.g., "month", "category", "region")
5. Identify the correct yAxisKeys (array of field names for y-axis, e.g., ["revenue", "expenses", "profit"])
6. Create a clear, descriptive title and description

CRITICAL REQUIREMENTS:
- You MUST include the "data" field in your response
- The "data" field MUST be an array of objects from the available data
- Each object in "data" must have the fields specified in xAxisKey and yAxisKeys
- Include ALL relevant data points unless the user specifically asks for filtering
- Field names in xAxisKey and yAxisKeys must EXACTLY match the field names in the data objects

EXAMPLE OUTPUT FORMAT (MUST include all fields):
{
  "chartType": "bar",
  "title": "Monthly Revenue Analysis",
  "description": "Revenue trends across all months",
  "xAxisKey": "month",
  "yAxisKeys": ["revenue", "expenses"],
  "data": [
    { "month": "Jan", "revenue": 4200, "expenses": 2400 },
    { "month": "Feb", "revenue": 3800, "expenses": 2200 }
  ]
}`;

    console.log('Calling AI to generate chart...');

    let chartResponse;
    try {
      const result = await generateObject({
        model: openai('gpt-4o'),
        schema: chartResponseSchema,
        prompt: aiPrompt,
      });
      chartResponse = result.object;
    } catch (error) {
      console.error('AI generation failed:', error);
      // Fallback: create a basic response with the selected data
      chartResponse = {
        chartType: 'bar',
        title: 'Data Visualization',
        description: 'Generated from available data',
        xAxisKey: Object.keys(selectedData[0])[0],
        yAxisKeys: Object.keys(selectedData[0]).slice(1),
        data: selectedData
      };
    }

    console.log('AI generated complete chart:', {
      chartType: chartResponse.chartType,
      title: chartResponse.title,
      dataLength: chartResponse.data?.length || 0,
    });
    console.log('AI data:', JSON.stringify(chartResponse.data));

    // Validate that data exists and has the required structure
    if (!chartResponse.data || chartResponse.data.length === 0) {
      console.error('AI returned empty data array, using fallback');
      chartResponse.data = selectedData;
    } else {
      // Ensure the data has the required fields
      const firstItem = chartResponse.data[0];
      if (!firstItem || typeof firstItem !== 'object') {
        console.error('AI data is not in correct format, using fallback');
        chartResponse.data = selectedData;
      } else {
        // Check if xAxisKey and yAxisKeys exist in the data
        if (chartResponse.xAxisKey && !firstItem.hasOwnProperty(chartResponse.xAxisKey)) {
          console.error('xAxisKey not found in data, using fallback');
          chartResponse.data = selectedData;
        }
        if (chartResponse.yAxisKeys && chartResponse.yAxisKeys.some(key => !firstItem.hasOwnProperty(key))) {
          console.error('yAxisKeys not found in data, using fallback');
          chartResponse.data = selectedData;
        }
      }
    }

    console.log('Final response:', {
      chartType: chartResponse.chartType,
      title: chartResponse.title,
      dataPoints: chartResponse.data.length,
      xAxisKey: chartResponse.xAxisKey,
      yAxisKeys: chartResponse.yAxisKeys,
      firstDataItem: chartResponse.data[0],
    });

    return Response.json(chartResponse);
  } catch (error) {
    console.error('API Error:', error);
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
