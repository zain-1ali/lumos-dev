import { NextResponse } from "next/server";

import { ApiError, type Content, GoogleGenAI } from "@google/genai";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

function isGeminiQuotaError(error: unknown): boolean {
  if (error instanceof ApiError && error.status === 429) return true;
  const msg = error instanceof Error ? error.message : String(error);
  return (
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes('"code":429') ||
    msg.includes("exceeded your current quota")
  );
}

/** Shapes returned by `portfolio.findMany({ include: { assets: true } })` for AI context. */
type ChatContextAsset = {
  symbol: string | null;
  name: string;
  quantity: number;
  price: number;
  totalValue: number;
  assetClass: string;
  targetAllocation: number;
  betaValue: number | null;
  morningstarRating: number | null;
  zacksRating: number | null;
};

type PortfolioWithAssets = {
  title: string;
  assets: ChatContextAsset[];
};

const genAI = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY || "",
});

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    // Fetch user's portfolio and assets for context
    const portfolios: PortfolioWithAssets[] = await prisma.portfolio.findMany({
      where: { userId: session.user.id },
      include: {
        assets: {
          orderBy: { totalValue: "desc" },
        },
      },
    });

    // Format portfolio data for the AI context
    const portfolioContext = portfolios.length > 0
      ? JSON.stringify(portfolios.map((portfolio) => ({
          title: portfolio.title,
          assets: portfolio.assets.map((asset: ChatContextAsset) => ({
            symbol: asset.symbol,
            name: asset.name,
            quantity: asset.quantity,
            price: asset.price,
            totalValue: asset.totalValue,
            assetClass: asset.assetClass,
            targetAllocation: asset.targetAllocation,
            betaValue: asset.betaValue,
            morningstarRating: asset.morningstarRating,
            zacksRating: asset.zacksRating,
          })),
        })), null, 2)
      : "No portfolio found for this user. They haven't created or imported any investment data yet.";

    const systemInstruction = `You are Lumos AI, a sophisticated financial portfolio assistant.
    You have access to the user's investment portfolio data provided below.
    
    User Portfolios:
    ${portfolioContext}
    
    Your goal is to provide insightful, accurate, and professional financial analysis and advice.
    
    Guidelines:
    1. Use the provided portfolio data for specific questions about the user's investments.
    2. For market trends, current news, stock prices not in history, or general economic questions, use your Google Search tool to provide real-time, grounded answers.
    3. Always cite your sources when using search results.
    4. If the user has no portfolios, acknowledge it gracefully but still answer their financial questions using your knowledge and real-time search.
    5. Maintain a professional yet helpful and encouraging tone.
    6. Be concise but thorough in your financial analysis.`;

    // Pro / preview models (e.g. gemini-3.1-pro) often have no free-tier quota; use Flash or enable billing.
    const modelId =
      process.env.GOOGLE_GENERATIVE_AI_Model || "gemini-2.5-flash";

    // Format history for chats.create
    // Gemini requires:
    // 1. First message must be from 'user'
    // 2. Roles must alternate (user, model, user, model)
    // 3. History should end with 'model' so the next sendMessage is 'user'
    let history: Content[] = messages
      .slice(0, -1)
      .map((m: { role: string; content?: string }) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content ?? "" }],
      }))
      .filter((m) => Boolean(m.parts?.[0] && "text" in m.parts[0] && m.parts[0].text));

    const firstUserIndex = history.findIndex((m) => m.role === "user");
    history = firstUserIndex !== -1 ? history.slice(firstUserIndex) : [];

    const alternatingHistory: Content[] = [];
    for (const m of history) {
      const last = alternatingHistory[alternatingHistory.length - 1];
      if (alternatingHistory.length === 0 || last?.role !== m.role) {
        alternatingHistory.push(m);
      }
    }

    while (
      alternatingHistory.length > 0 &&
      alternatingHistory[alternatingHistory.length - 1]?.role === "user"
    ) {
      alternatingHistory.pop();
    }

    const chat = genAI.chats.create({
      model: modelId,
      config: {
        systemInstruction,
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
      history: alternatingHistory,
    });

    const userMessage = messages[messages.length - 1].content as string;
    const response = await chat.sendMessage({ message: userMessage });
    const text = response.text ?? "";

    return NextResponse.json({ role: "assistant", content: text });
  } catch (error: unknown) {
    console.error("AI Chat Error:", error);
    if (isGeminiQuotaError(error)) {
      return NextResponse.json(
        {
          error:
            "Gemini quota exceeded, or this model is not included on the free tier (limit 0 for some Pro models). Use GOOGLE_GENERATIVE_AI_Model=gemini-2.5-flash or another Flash model, or enable billing in Google AI Studio. https://ai.google.dev/gemini-api/docs/rate-limits",
        },
        { status: 429 },
      );
    }
    const message =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        error: `Gemini Error: ${message}. Please check your API configuration.`,
      },
      { status: 500 },
    );
  }
}
