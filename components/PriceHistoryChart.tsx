"use client";

import { PriceHistoryPoint } from "@/lib/polymarket";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface PriceHistoryChartProps {
  data: {
    name: string;
    history: PriceHistoryPoint[];
    color: string;
  }[];
}

export default function PriceHistoryChart({ data }: PriceHistoryChartProps) {
  // Merge data for multiple lines if needed, or just handle single line for now
  // For simplicity, let's assume we are plotting the first outcome's history primarily
  // or we can map the data to a format recharts likes for multiple lines:
  // [{ time: t, outcome1: p1, outcome2: p2 }]
  
  // Finding all unique timestamps
  const allTimestamps = new Set<number>();
  data.forEach(d => d.history.forEach(h => allTimestamps.add(h.t)));
  const sortedTimestamps = Array.from(allTimestamps).sort((a, b) => a - b);

  const chartData = sortedTimestamps.map(t => {
    const point: any = { time: t * 1000 }; // Convert to ms
    data.forEach(d => {
      const historyPoint = d.history.find(h => h.t === t);
      if (historyPoint) {
        point[d.name] = historyPoint.p;
      }
    });
    return point;
  });

  return (
    <div className="h-[400px] w-full bg-neutral-900 border border-neutral-800 rounded-lg p-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
          <XAxis
            dataKey="time"
            hide
          />
          <YAxis 
            stroke="#666" 
            fontSize={12} 
            tickFormatter={(val) => `${(val * 100).toFixed(0)}%`}
            domain={[0, 1]}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{ 
              backgroundColor: "#171717", 
              border: "1px solid #333",
              borderRadius: "8px",
              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
            }}
            itemStyle={{ fontSize: "12px", fontWeight: "bold" }}
            labelStyle={{ color: "#a3a3a3", fontSize: "12px", marginBottom: "4px" }}
            labelFormatter={(label) => new Date(label).toLocaleString()}
            formatter={(value: number) => [`${(value * 100).toFixed(1)}%`]}
          />
          {data.map((d) => (
            <Line
              key={d.name}
              type="monotone"
              dataKey={d.name}
              stroke={d.color}
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 6, strokeWidth: 0 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
