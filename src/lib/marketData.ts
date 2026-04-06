import { GoogleGenAI } from "@google/genai";
import yahooFinance from 'yahoo-finance2';

import { prisma } from "@/lib/prisma";

const genAI = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY || "",
});

export interface IntegratedMarketData {
  price: number;
  beta?: number;
  morningstarRating?: number;
  zacksRating?: number;
  peRatio?: number;
  name?: string;
  recommendation?: string;
}

const cache = new Map<string, { data: IntegratedMarketData; timestamp: number }>();
const CACHE_TTL = 1000 * 60 * 60; // 1 hour

/**
 * AI Research Assistant: Uses Google Search grounding to fetch real-time 
 * analyst rankings and ratings from Zacks, Morningstar, and Yahoo Finance.
 */
function parseMetricsJson(text: string): Record<string, unknown> | null {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced?.[1]?.trim() ?? text;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

async function fetchAnalystMetricsWithAI(symbol: string): Promise<{ 
  zacks: number, 
  morningstar: number, 
  recommendation: string,
  companyName: string,
  peRatio: number,
  beta: number
}> {
  const empty = {
    zacks: 0,
    morningstar: 0,
    recommendation: "",
    companyName: "",
    peRatio: 0,
    beta: 1.0,
  };

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()) {
    console.warn(
      "GOOGLE_GENERATIVE_AI_API_KEY is missing; skipping Gemini analyst ratings for",
      symbol,
    );
    return empty;
  }

  try {
    const researchModel =
      process.env.GOOGLE_GENERATIVE_AI_RESEARCH_MODEL || "gemini-2.5-flash";

    const prompt = `Research the current analyst ratings and financial details for ticker ${symbol} from these specific sources:
    1. Zacks Rank or Zacks ETF Rank (from zacks.com): Return a number 1 to 5. You must specifically search for the "Zacks ETF Rank" or "Mutual Fund Rank" if ${symbol} is a fund. If it truly does not exist, return 0.
    2. Morningstar Rating (from morningstar.com): Return a star rating 1 to 5.
    3. Trade Action / Consensus (from finance.yahoo.com): Return a short recommendation like 'Buy', 'Strong Buy', 'Hold', or 'Sell'.
    4. Full Company Name: Return the official full name.
    5. P/E Ratio (Trailing or Forward).
    6. Beta (5Y Monthly).

    Format your response EXACTLY like this:
    { "zacks": number, "morningstar": number, "recommendation": "string", "companyName": "string", "peRatio": number, "beta": number }`;

    const result = await genAI.models.generateContent({
      model: researchModel,
      contents: prompt,
      config: {
        tools: [
          {
            googleSearch: {
              searchTypes: {
                webSearch: {},
              },
            },
          },
        ],
      },
    });
    const text = result.text ?? "";
    console.log(`[marketData] Raw AI response for ${symbol}:`, text);
    const data = parseMetricsJson(text);
    if (data) {
      console.log(`[marketData] Parsed data for ${symbol}:`, data);
      return {
        zacks: Number.parseInt(String(data.zacks), 10) || 0,
        morningstar: Number.parseInt(String(data.morningstar), 10) || 0,
        recommendation: String(data.recommendation ?? ""),
        companyName: String(data.companyName ?? ""),
        peRatio: Number.parseFloat(String(data.peRatio)) || 0,
        beta: Number.parseFloat(String(data.beta)) || 1.0,
      };
    }
    console.warn(`Gemini returned no parseable JSON for ${symbol}:`, text.slice(0, 200));
    throw new Error(`Failed to parse AI response for ${symbol}`);
  } catch (e) {
    console.error(`AI research failed for ${symbol}:`, e);
    return empty;
  }
}

export async function getMarketData(symbol: string, forceRefresh: boolean = false): Promise<IntegratedMarketData> {
  const cached = cache.get(symbol);
  if (!forceRefresh && cached && Date.now() - cached.timestamp < CACHE_TTL) return cached.data;

  let finalData: IntegratedMarketData = {
    price: 0,
    beta: 1.0,
    morningstarRating: 0,
    zacksRating: 0,
    peRatio: 0,
    recommendation: ""
  };

  try {
    const quote = await yahooFinance.quote(symbol) as any;
    finalData.price = quote.regularMarketPrice || 0;
    finalData.beta = quote.beta || quote.defaultKeyStatistics?.beta || 1.0;
    finalData.name = quote.shortName || quote.longName;
  } catch (e) {
    console.warn("Yahoo quote fetch failed for", symbol);
  }

  // Fetch real-time analyst metrics from Zacks, Morningstar, and Yahoo via AI
  const metrics = await fetchAnalystMetricsWithAI(symbol);
  finalData.zacksRating = metrics.zacks;
  finalData.morningstarRating = metrics.morningstar;
  finalData.recommendation = metrics.recommendation;
  finalData.peRatio = metrics.peRatio;
  
  if (!finalData.name || finalData.name.includes("Stock")) {
    finalData.name = metrics.companyName;
  }

  if (finalData.price === 0) {
     console.warn(`Price for ${symbol} remains 0 after all fetch attempts.`);
  }

  cache.set(symbol, { data: finalData, timestamp: Date.now() });
  return finalData;
}

/** Subset of `Asset` fields written into `PortfolioHistory.snapshot`. */
type SnapshotAssetRow = {
  symbol: string | null;
  quantity: number;
  price: number;
  totalValue: number;
  targetAllocation: number;
};

/**
 * Historical Snapshots logic
 */
export async function createPortfolioSnapshot(portfolioId: string) {
  const portfolio = await prisma.portfolio.findUnique({
    where: { id: portfolioId },
    include: { assets: true }
  });

  if (!portfolio) return;

  // Use defensive property access to handle runtime client generation delays
  const historyModel = (prisma as any).portfolioHistory ||
    (prisma as any).portfolio_history ||
    (prisma as any).portfolioHistories;

  if (!historyModel) {
    console.error("Critical: PortfolioHistory model not found on prisma client instance.");
    return;
  }

  await historyModel.create({
    data: {
      portfolioId,
      snapshot: {
        title: portfolio.title,
        assets: portfolio.assets.map((a: SnapshotAssetRow) => ({
          symbol: a.symbol,
          quantity: a.quantity,
          price: a.price,
          totalValue: a.totalValue,
          targetAllocation: a.targetAllocation,
        })),
        timestamp: new Date().toISOString()
      }
    }
  });
}
