"use client";

import React from "react";
import { useTamboThreadInput } from "@tambo-ai/react";
import { LayoutDashboard, TrendingUp, Zap } from "lucide-react";

export const CryptoComparisonTable = ({
  coins = [],
}: {
  coins: any[];
}) => {
  const { submit, isPending, setValue } = useTamboThreadInput();

  if (!coins.length) {
    return (
      <div className="p-4 text-zinc-500 italic">
        No market data found...
      </div>
    );
  }

  const handleAction = (
    e: React.MouseEvent,
    name: string,
    type: "card" | "chart",
  ) => {
    e.preventDefault();
    if (isPending) return;

    const message =
      type === "card"
        ? `Show Rupee analysis card for ${name}`
        : `Show historical INR chart for ${name}`;

    // ✅ set message first
    setValue(message);

    // ✅ then submit (NO value here)
    submit({
      streamResponse: true,
      resourceNames: {},
    });
  };

  return (
    <div className="w-full overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xl my-6">
      <div className="bg-zinc-900 p-5 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Zap size={18} className="text-orange-500 fill-orange-500" />
          <h3 className="text-white font-bold text-sm">
            Bharat Crypto Radar
          </h3>
        </div>
        <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest border border-zinc-700 px-2 py-1 rounded-full">
          Live
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-zinc-50 border-b border-zinc-100">
              <th className="p-4 text-[10px] font-black text-zinc-400 uppercase">
                Asset & Risk
              </th>
              <th className="p-4 text-right text-[10px] font-black text-zinc-400 uppercase">
                Price (₹)
              </th>
              <th className="p-4 text-right text-[10px] font-black text-zinc-400 uppercase">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {coins.map((coin, i) => {
              const change = coin?.change24h ?? 0;

              return (
                <tr
                  key={i}
                  className="border-b border-zinc-50 hover:bg-orange-50/40 transition-all"
                >
                  <td className="p-4">
                    <div className="font-bold text-zinc-900">
                      {coin?.name}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="h-1.5 w-12 bg-zinc-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            change >= 0
                              ? "bg-green-500"
                              : "bg-red-500"
                          }`}
                          style={{
                            width: `${Math.min(
                              Math.abs(change) * 10,
                              100,
                            )}%`,
                          }}
                        />
                      </div>
                      <span
                        className={`text-[10px] font-bold ${
                          change >= 0
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {change >= 0 ? "▲" : "▼"}{" "}
                        {Math.abs(change).toFixed(2)}%
                      </span>
                    </div>
                  </td>

                  <td className="p-4 text-right font-mono font-black text-zinc-800">
                    ₹
                    {(coin?.priceInINR ?? 0).toLocaleString(
                      "en-IN",
                    )}
                  </td>

                  <td className="p-4 text-right flex justify-end gap-2">
                    <button
                      onClick={(e) =>
                        handleAction(e, coin.name, "card")
                      }
                      className="p-2 bg-orange-50 text-orange-600 rounded-xl hover:bg-orange-600 hover:text-white transition-all shadow-sm border border-orange-100"
                    >
                      <LayoutDashboard size={18} />
                    </button>
                    <button
                      onClick={(e) =>
                        handleAction(e, coin.name, "chart")
                      }
                      className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-blue-100"
                    >
                      <TrendingUp size={18} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
