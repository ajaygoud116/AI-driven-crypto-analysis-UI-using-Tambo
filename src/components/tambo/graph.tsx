"use client";

import React from "react";
import * as Recharts from "recharts";

export type GraphProps = {
  chartType?: "line" | "bar";
  chartMode?: "trend" | "distribution" | "drawdown";
  chartData?: Array<Record<string, number | string>>;
};

export default function Graph({
  chartType = "line",
  chartMode = "trend",
  chartData = [],
}: GraphProps) {
  if (!Array.isArray(chartData) || chartData.length === 0) {
    return null;
  }

  // Extract numeric series keys (exclude x-axis label)
  const keys = Object.keys(chartData[0]).filter(
    (k) => k !== "name" && typeof chartData[0][k] === "number",
  );

  if (keys.length === 0) return null;

  /**
   * Transform data for DRAW DOWN mode
   * Drawdown (%) = (current - peak) / peak * 100
   */
  const processedData =
    chartMode === "drawdown"
      ? (() => {
          const peaks: Record<string, number> = {};

          keys.forEach((key) => {
            peaks[key] = Math.max(
              ...chartData.map((d) => Number(d[key])),
            );
          });

          return chartData.map((row) => {
            const newRow: Record<string, number | string> = {
              name: row.name,
            };

            keys.forEach((key) => {
              const value = Number(row[key]);
              const peak = peaks[key];
              newRow[key] = peak
                ? ((value - peak) / peak) * 100
                : 0;
            });

            return newRow;
          });
        })()
      : chartData;

  const ChartComponent =
    chartType === "bar" ? Recharts.BarChart : Recharts.LineChart;

  return (
    <div className="bg-white rounded-3xl shadow-xl p-5 my-6 border border-zinc-100">
      <div className="h-80 w-full">
        <Recharts.ResponsiveContainer width="100%" height="100%">
          <ChartComponent
            data={processedData}
            margin={{ left: 10, right: 10 }}
          >
            <Recharts.CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#f4f4f5"
            />

            <Recharts.XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10 }}
            />

            <Recharts.YAxis
              width={70}
              axisLine={false}
              tickLine={false}
              domain={
                chartMode === "drawdown"
                  ? ["dataMin", 0]
                  : ["dataMin", "dataMax"]
              }
              tickFormatter={(v: number | undefined) =>
                v == null
                  ? ""
                  : chartMode === "drawdown"
                  ? `${v.toFixed(1)}%`
                  : new Intl.NumberFormat("en-IN", {
                      notation: "compact",
                      compactDisplay: "short",
                    }).format(v)
              }
              tick={{ fontSize: 11, fontWeight: "bold" }}
            />

            <Recharts.Tooltip
              formatter={(v: number | undefined) =>
                v == null
                  ? ""
                  : chartMode === "drawdown"
                  ? `${v.toFixed(2)}%`
                  : `₹${Number(v).toLocaleString("en-IN")}`
              }
              contentStyle={{
                borderRadius: "12px",
                border: "none",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              }}
            />

            <Recharts.Legend verticalAlign="top" height={36} />

            {keys.map((key, i) =>
              chartType === "bar" ? (
                <Recharts.Bar
                  key={key}
                  dataKey={key}
                  fill={i === 0 ? "#f59e0b" : "#3b82f6"}
                  radius={[6, 6, 0, 0]}
                />
              ) : (
                <Recharts.Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={i === 0 ? "#f59e0b" : "#3b82f6"}
                  strokeWidth={3}
                  dot={false}
                />
              ),
            )}
          </ChartComponent>
        </Recharts.ResponsiveContainer>
      </div>
    </div>
  );
}
