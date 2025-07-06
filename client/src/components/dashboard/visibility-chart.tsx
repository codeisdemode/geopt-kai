import { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { ChartDataPoint } from "@/types";
import { formatDate } from "@/lib/utils";

interface VisibilityChartProps {
  data: ChartDataPoint[];
  height?: number;
  className?: string;
  dateRange?: string;
}

export function VisibilityChart({
  data,
  height = 240,
  className,
  dateRange = "30days",
}: VisibilityChartProps) {
  const [timeframe, setTimeframe] = useState<"daily" | "weekly" | "monthly">("weekly");

  // Convert dateRange to display text
  const getDateRangeText = (range: string) => {
    switch (range) {
      case "7days": return "Last 7 days";
      case "30days": return "Last 30 days";
      case "90days": return "Last 90 days";
      case "6months": return "Last 6 months";
      case "1year": return "Last year";
      case "all": return "All time";
      default: return "Last 30 days";
    }
  };

  // Helper to aggregate data by timeframe
  const aggregateData = (data: ChartDataPoint[], timeframe: "daily" | "weekly" | "monthly") => {
    if (timeframe === "daily" || !data.length) return data;
    
    const result: Record<string, { total: number; count: number; date: string }> = {};
    
    data.forEach((item) => {
      const date = new Date(item.date);
      let key: string;
      
      if (timeframe === "weekly") {
        // Get start of week (Sunday)
        const day = date.getDay();
        const diff = date.getDate() - day;
        const startOfWeek = new Date(date);
        startOfWeek.setDate(diff);
        key = formatDate(startOfWeek);
      } else {
        // Monthly
        key = `${date.getFullYear()}-${date.getMonth() + 1}`;
      }
      
      if (!result[key]) {
        result[key] = { total: 0, count: 0, date: item.date };
      }
      
      result[key].total += item.value;
      result[key].count += 1;
    });
    
    return Object.entries(result).map(([key, { total, count, date }]) => ({
      date: timeframe === "monthly" 
        ? new Date(parseInt(key.split('-')[0]), parseInt(key.split('-')[1]) - 1, 1).toISOString()
        : date,
      value: Math.round(total / count)
    }));
  };
  
  const chartData = aggregateData(data, timeframe);

  return (
    <div className={className}>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="font-medium text-gray-900">AI Visibility Trend</h3>
          <div className="text-sm text-gray-500">{getDateRangeText(dateRange)}</div>
        </div>
        <div className="flex gap-2">
          <button 
            className={`text-xs border px-2 py-1 rounded ${
              timeframe === "daily" 
                ? "border-primary-500 text-primary-500 bg-primary-50" 
                : "border-gray-200 bg-white hover:bg-gray-50"
            }`}
            onClick={() => setTimeframe("daily")}
          >
            Daily
          </button>
          <button 
            className={`text-xs border px-2 py-1 rounded ${
              timeframe === "weekly" 
                ? "border-primary-500 text-primary-500 bg-primary-50" 
                : "border-gray-200 bg-white hover:bg-gray-50"
            }`}
            onClick={() => setTimeframe("weekly")}
          >
            Weekly
          </button>
          <button 
            className={`text-xs border px-2 py-1 rounded ${
              timeframe === "monthly" 
                ? "border-primary-500 text-primary-500 bg-primary-50" 
                : "border-gray-200 bg-white hover:bg-gray-50"
            }`}
            onClick={() => setTimeframe("monthly")}
          >
            Monthly
          </button>
        </div>
      </div>

      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 5, right: 20, left: 5, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              tickFormatter={(value) => {
                const date = new Date(value);
                return timeframe === "daily" 
                  ? `${date.getMonth() + 1}/${date.getDate()}`
                  : timeframe === "weekly"
                    ? `W${Math.ceil((date.getDate() + 1) / 7)}`
                    : `${date.toLocaleString('default', { month: 'short' })}`;
              }}
              style={{ fontSize: '0.7rem' }}
            />
            <YAxis domain={[0, 100]} style={{ fontSize: '0.7rem' }} />
            <Tooltip 
              formatter={(value) => [`${value}`, 'AI Visibility Score']}
              labelFormatter={(label) => formatDate(label)}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="value"
              name="AI Visibility"
              stroke="#0062FF"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default VisibilityChart;
