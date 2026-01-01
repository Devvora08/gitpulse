"use client";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { ChartDataPoint } from "@/types/analytics";

interface TrendChartProps {
  data: ChartDataPoint[];
  type?: "bar" | "line";
  dataKey?: string;
}

export function TrendChart({
  data,
  type = "bar",
  dataKey = "value",
}: TrendChartProps) {
  const ChartComponent = type === "bar" ? BarChart : LineChart;
  const DataComponent = type === "bar" ? Bar : Line;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <ChartComponent data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#00000020" />
        <XAxis
          dataKey="name"
          stroke="#000000"
          style={{ fontSize: "12px" }}
        />
        <YAxis stroke="#000000" style={{ fontSize: "12px" }} />
        <Tooltip
          contentStyle={{
            backgroundColor: "#ffffff",
            border: "1px solid #000000",
            borderRadius: "4px",
          }}
          labelStyle={{ color: "#000000" }}
        />
        <DataComponent
          dataKey={dataKey}
          fill="#000000"
          stroke="#000000"
          strokeWidth={type === "line" ? 2 : 0}
        />
      </ChartComponent>
    </ResponsiveContainer>
  );
}
