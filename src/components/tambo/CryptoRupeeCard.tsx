"use client";

import React from "react";
import { useTamboThreadInput } from "@tambo-ai/react";
import { TrendingUp, BarChart3 } from "lucide-react";

export const CryptoRupeeCard = ({
  coinName = "Asset",
  priceInINR,
  changePercentage,
  riskLevel = "Medium",
  volatilityRatio,
}: {
  coinName?: string;
  priceInINR?: number;
  changePercentage?: number;
  riskLevel?: "Low" | "Medium" | "High";
  volatilityRatio?: number;
}) => {
  const { submit, setValue, isPending } = useTamboThreadInput();

  // IMPORTANT: guard against partial renders
  if (
    priceInINR === undefined ||
    priceInINR === null ||
    changePercentage === undefined ||
    changePercentage === null
  ) {
    return (
      <div className="p-6 border-2 border-orange-200 rounded-3xl bg-white shadow-md max-w-sm animate-pulse">
        <div className="h-5 w-32 bg-zinc-200 rounded mb-3" />
        <div className="h-10 w-48 bg-zinc-200 rounded mb-2" />
        <div className="h-4 w-24 bg-zinc-200 rounded" />
      </div>
    );
  }

  const triggerChart = (type: "line" | "bar") => {
    const message =
      type === "line"
        ? `Show line chart for ${coinName} vs INR`
        : `Show bar chart for ${coinName} vs INR`;

    setValue(message);
    submit({ streamResponse: true, resourceNames: {} });
  };

  const timeframes = [7, 30, 90];

  const metrics = [
    { id: "drawdown", label: "Drawdown" },
    { id: "change", label: "% Change" },
    { id: "volatility", label: "Volatility" },
    { id: "sharpe", label: "Sharpe" },
  ];

  const profiles = ["Conservative", "Balanced", "Aggressive"];

  const suggestions = [
    "Compare ETH vs BTC volatility",
    "Check ETH rebound after similar drops",
    "View BTC dominance trend",
  ];

  return (
    <div className="p-6 border-2 border-orange-400 rounded-3xl bg-white shadow-xl max-w-sm space-y-4">
      {/* Risk & Volatility */}
      <div className="flex items-center gap-2">
        <span
          className={`px-3 py-1 rounded-full text-xs font-bold
          ${
            riskLevel === "High"
              ? "bg-red-100 text-red-700"
              : riskLevel === "Medium"
              ? "bg-orange-100 text-orange-700"
              : "bg-green-100 text-green-700"
          }`}
        >
          ⚠️ {riskLevel} Risk Asset
        </span>

        {volatilityRatio !== undefined && (
          <span className="text-xs text-zinc-500">
            {volatilityRatio.toFixed(1)}× volatility
          </span>
        )}
      </div>

      {/* Price */}
      <div>
        <h3 className="text-xl font-black mb-1">
          {coinName} / INR
        </h3>

        <p className="text-4xl font-black">
          ₹{priceInINR.toLocaleString("en-IN")}
        </p>

        <p
          className={`font-bold ${
            changePercentage < 0 ? "text-red-600" : "text-green-600"
          }`}
        >
          {changePercentage.toFixed(2)}% (from peak)
        </p>
      </div>

      {/* Chart Buttons */}
      <div className="flex gap-3">
        <button
          disabled={isPending}
          onClick={() => triggerChart("line")}
          className="flex-1 flex items-center justify-center gap-2 bg-blue-50 text-blue-700 rounded-xl py-2 font-bold hover:bg-blue-600 hover:text-white transition disabled:opacity-50"
        >
          <TrendingUp size={16} /> Line
        </button>

        <button
          disabled={isPending}
          onClick={() => triggerChart("bar")}
          className="flex-1 flex items-center justify-center gap-2 bg-orange-50 text-orange-700 rounded-xl py-2 font-bold hover:bg-orange-600 hover:text-white transition disabled:opacity-50"
        >
          <BarChart3 size={16} /> Bar
        </button>
      </div>

      {/* Timeframes */}
      <div className="flex gap-2">
        {timeframes.map((d) => (
          <button
            key={d}
            onClick={() => {
              setValue(`Re-analyze ${coinName} over ${d} days`);
              submit({ streamResponse: true, resourceNames: {} });
            }}
            className="px-3 py-1 rounded-lg border text-xs font-bold hover:bg-zinc-100"
          >
            {d}D
          </button>
        ))}
      </div>

      {/* Metrics */}
      <div className="space-y-1">
        {metrics.map((m) => (
          <button
            key={m.id}
            onClick={() => {
              setValue(`Compare BTC and ETH by ${m.label}`);
              submit({ streamResponse: true, resourceNames: {} });
            }}
            className="text-sm hover:underline block"
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Investor Profiles */}
      <div className="flex gap-2">
        {profiles.map((profile) => (
          <button
            key={profile}
            onClick={() => {
              setValue(`Analyze ${coinName} for a ${profile} investor`);
              submit({ streamResponse: true, resourceNames: {} });
            }}
            className="px-3 py-1 rounded-lg border text-xs font-bold hover:bg-zinc-100"
          >
            {profile}
          </button>
        ))}
      </div>

      {/* Suggestions */}
      <div className="text-sm text-zinc-600">
        <p className="font-bold mb-1">You may want to:</p>
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => {
              setValue(s);
              submit({ streamResponse: true, resourceNames: {} });
            }}
            className="block hover:underline"
          >
            • {s}
          </button>
        ))}
      </div>

      {/* Explanation */}
      <details>
        <summary className="cursor-pointer font-bold">
          Why did the AI choose {coinName}?
        </summary>
        <ul className="text-sm mt-2 list-disc pl-4">
          <li>Bigger drawdown</li>
          <li>Higher volatility</li>
          <li>Weaker recovery</li>
        </ul>
      </details>
    </div>
  );
};
