import { z } from "zod";
import type { TamboTool, TamboComponent } from "@tambo-ai/react";

import Graph from "@/components/tambo/graph";
import { CryptoRupeeCard } from "@/components/tambo/CryptoRupeeCard";
import { CryptoComparisonTable } from "@/components/tambo/CryptoComparisonTable";

/* ===================== TOOLS ===================== */

export const tools: TamboTool[] = [
  /* -------- BTC vs ETH CHART -------- */
  {
    name: "getBTCvsETHComparisonChart",
    description:
      "Fetches last N days of BTC and ETH prices in INR and returns data for a line chart.",
    tool: async ({ days }: { days: number }) => {
      const fetchCoin = async (id: string) => {
        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=inr&days=${days}&interval=daily`,
        );
        return res.json();
      };

      const [btc, eth] = await Promise.all([
        fetchCoin("bitcoin"),
        fetchCoin("ethereum"),
      ]);

      const chartData = btc.prices.map(
        ([timestamp, btcPrice]: [number, number], idx: number) => ({
          name: new Date(timestamp).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          }),
          BTC: Math.round(btcPrice),
          ETH: Math.round(eth.prices[idx][1]),
        }),
      );

      return { chartType: "line", chartData };
    },
    inputSchema: z.object({
      days: z.number(),
    }),
    outputSchema: z.object({
      chartType: z.literal("line"),
      chartData: z.array(
        z.object({
          name: z.string(),
          BTC: z.number(),
          ETH: z.number(),
        }),
      ),
    }),
  },

  /* -------- COMPARISON + SNAPSHOT -------- */
  {
    name: "getCryptoComparisonAnalytics",
    description:
      "Fetches BTC and ETH historical INR prices and returns chart data plus latest prices.",
    tool: async ({ days = 30 }: { days?: number }) => {
      const fetchCoin = async (id: string) => {
        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=inr&days=${days}&interval=daily`,
        );
        return res.json();
      };

      const [btc, eth] = await Promise.all([
        fetchCoin("bitcoin"),
        fetchCoin("ethereum"),
      ]);

      const chartData = btc.prices.map(
        ([timestamp, btcPrice]: [number, number], idx: number) => ({
          name: new Date(timestamp).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          }),
          BTC: Math.round(btcPrice),
          ETH: Math.round(eth.prices[idx][1]),
        }),
      );

      const latest = chartData[chartData.length - 1];

      return {
        chartData,
        summary: {
          btcCurrent: latest.BTC,
          ethCurrent: latest.ETH,
        },
      };
    },
    inputSchema: z.object({
      days: z.number().optional(),
    }),
    outputSchema: z.object({
      chartData: z.array(
        z.object({
          name: z.string(),
          BTC: z.number(),
          ETH: z.number(),
        }),
      ),
      summary: z.object({
        btcCurrent: z.number(),
        ethCurrent: z.number(),
      }),
    }),
  },

  /* -------- AUTO-SELECT LOSER (EXTENDED) -------- */
  {
    name: "compareBTCvsETHAndSelectLoser",
    description:
      "Compares BTC and ETH using drawdown, change, volatility, or sharpe ratio and returns the weaker asset plus chart data.",
    tool: async ({
      days = 30,
      metric = "drawdown",
    }: {
      days?: number;
      metric?: "drawdown" | "change" | "volatility" | "sharpe";
    }) => {
      const fetchCoin = async (id: string) => {
        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=inr&days=${days}&interval=daily`,
        );
        return res.json();
      };

      const [btc, eth] = await Promise.all([
        fetchCoin("bitcoin"),
        fetchCoin("ethereum"),
      ]);

      const extractPrices = (prices: [number, number][]) =>
        prices.map(([, p]) => p);

      const btcPrices = extractPrices(btc.prices);
      const ethPrices = extractPrices(eth.prices);

      const drawdown = (prices: number[]) => {
        const peak = Math.max(...prices);
        const latest = prices[prices.length - 1];
        return ((latest - peak) / peak) * 100;
      };

      const change = (prices: number[]) => {
        const start = prices[0];
        const latest = prices[prices.length - 1];
        return ((latest - start) / start) * 100;
      };

      const volatility = (prices: number[]) => {
        const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
        const variance =
          prices.reduce((s, p) => s + Math.pow(p - mean, 2), 0) /
          prices.length;
        return Math.sqrt(variance);
      };

      const sharpe = (prices: number[]) => {
        const returns = prices
          .slice(1)
          .map((p, i) => (p - prices[i]) / prices[i]);
        const mean =
          returns.reduce((a, b) => a + b, 0) / returns.length;
        const std =
          Math.sqrt(
            returns.reduce((s, r) => s + Math.pow(r - mean, 2), 0) /
              returns.length,
          ) || 1;
        return mean / std;
      };

      let btcScore = 0;
      let ethScore = 0;

      switch (metric) {
        case "volatility":
          btcScore = volatility(btcPrices);
          ethScore = volatility(ethPrices);
          break;
        case "change":
          btcScore = change(btcPrices);
          ethScore = change(ethPrices);
          break;
        case "sharpe":
          btcScore = sharpe(btcPrices);
          ethScore = sharpe(ethPrices);
          break;
        case "drawdown":
        default:
          btcScore = drawdown(btcPrices);
          ethScore = drawdown(ethPrices);
          break;
      }

      const loserIsBTC =
        metric === "volatility"
          ? btcScore > ethScore
          : btcScore < ethScore;

      const loser = loserIsBTC
        ? {
            coinName: "BTC",
            priceInINR: Math.round(btcPrices.at(-1)!),
            changePercentage: btcScore,
            riskLevel: "Medium",
            volatilityRatio: volatility(btcPrices) / volatility(ethPrices),
          }
        : {
            coinName: "ETH",
            priceInINR: Math.round(ethPrices.at(-1)!),
            changePercentage: ethScore,
            riskLevel: "Medium",
            volatilityRatio: volatility(ethPrices) / volatility(btcPrices),
          };

      const chartData = btc.prices.map(
        ([ts, btcPrice]: [number, number], i: number) => ({
          name: new Date(ts).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          }),
          BTC: Math.round(btcPrice),
          ETH: Math.round(eth.prices[i][1]),
        }),
      );

      return { loser, chartData };
    },
    inputSchema: z.object({
      days: z.number().optional(),
      metric: z.enum(["drawdown", "change", "volatility", "sharpe"]).optional(),
    }),
    outputSchema: z.object({
      loser: z.object({
        coinName: z.enum(["BTC", "ETH"]),
        priceInINR: z.number(),
        changePercentage: z.number(),
        riskLevel: z.enum(["High", "Medium"]),
        volatilityRatio: z.number(),
      }),
      chartData: z.array(
        z.object({
          name: z.string(),
          BTC: z.number(),
          ETH: z.number(),
        }),
      ),
    }),
  },
];

/* ===================== COMPONENTS ===================== */

export const components: TamboComponent[] = [
  {
    name: "CryptoRupeeCard",
    description:
      "Use this card to automatically analyze the crypto asset that dropped the most.",
    component: CryptoRupeeCard,
    propsSchema: z.object({
      coinName: z.string(),
      priceInINR: z.number(),
      changePercentage: z.number(),
    }),
  },

  {
    name: "CryptoComparisonTable",
    description:
      "Table comparing multiple cryptocurrencies with prices and 24h changes.",
    component: CryptoComparisonTable,
    propsSchema: z.object({
      coins: z.array(
        z.object({
          name: z.string(),
          priceInINR: z.number(),
          change24h: z.number(),
        }),
      ),
    }),
  },

  {
    name: "Graph",
    description:
      "ALWAYS use this component when showing price history, trends, or BTC/ETH comparisons.",
    component: Graph,
    propsSchema: z.object({
      chartType: z.enum(["line", "bar"]).optional(),
      chartData: z.array(
        z.object({
          name: z.string(),
          BTC: z.number().optional(),
          ETH: z.number().optional(),
        }),
      ),
    }),
  },
];
