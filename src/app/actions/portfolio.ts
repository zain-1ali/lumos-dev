"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/auth";
import { createPortfolioSnapshot, getMarketData } from "@/lib/marketData";
import { prisma } from "@/lib/prisma";

export async function extractAssetsFromScreenshotAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const file = formData.get("screenshot") as File;
  if (!file) throw new Error("Missing screenshot");

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const mimeType = file.type || 'image/png';
  const screenshotBase64 = buffer.toString('base64');

  // 1. AI Vision Processing (Replaces Tesseract OCR)
  const { GoogleGenAI } = await import("@google/genai");
  const genAI = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY || "",
  });

  let parsedAssets: any[] = [];
  let rawText = "";

  try {
    const prompt = `Analyze this portfolio snapshot. Extract all the financial assets shown (stocks, ETFs, mutual funds, etc.).
    Return EXACTLY a valid JSON array of objects. Use these exact keys:
    - "symbol": "string" (uppercase ticker symbol. E.g., "AAPL". Leave empty if unknown)
    - "name": "string" (Asset name or full company name)
    - "quantity": number (Number of shares owned. Must be a number)
    - "price": number (Current price or average price per share. Must be a number)
    - "totalValue": number (Total market value of the position. Must be a number)

    Ignore cash balances unless it is a specific ticker. Extract ONLY the JSON array, no markdown backticks or commentary.`;

    const result = await genAI.models.generateContent({
      model: process.env.GOOGLE_GENERATIVE_AI_RESEARCH_MODEL || "gemini-2.5-flash",
      contents: [
        prompt,
        {
          inlineData: {
            data: screenshotBase64,
            mimeType,
          },
        },
      ],
    });

    rawText = result.text ?? "[]";
    const cleanText = rawText.replace(/```(?:json)?\s*([\s\S]*?)```/g, '$1').trim();
    parsedAssets = JSON.parse(cleanText);

    if (!Array.isArray(parsedAssets)) {
        parsedAssets = [];
    }
  } catch (error) {
    console.error("Gemini Vision processing failed:", error);
    throw new Error("Failed to extract assets from the image using AI Vision. Please ensure the image is clear and try again.");
  }

  // Ensure baseline defaults
  parsedAssets = parsedAssets.map(a => ({
     ...a,
     quantity: parseFloat(a.quantity) || 0,
     price: parseFloat(a.price) || 0,
     totalValue: parseFloat(a.totalValue) || 0,
     assetClass: "US Stocks"
  })).filter(a => a.symbol && (a.quantity > 0 || a.totalValue > 0));

  // 2. Automated External Data Fetching (Yahoo + Gemini / search for ratings)
  for (let i = 0; i < parsedAssets.length; i++) {
    const asset = parsedAssets[i];
    if (asset.symbol && asset.symbol.length > 0) {
      const marketData = await getMarketData(asset.symbol, true);

      const livePrice = marketData.price || asset.price;
      const currentMarketValue = livePrice * asset.quantity;

      asset.name = marketData.name || asset.name;
      asset.price = livePrice;
      asset.totalValue = currentMarketValue;
      asset.morningstarRating = marketData.morningstarRating;
      asset.zacksRating = marketData.zacksRating;
      asset.recommendation = marketData.recommendation ?? "";
      asset.peRatio = marketData.peRatio ?? asset.peRatio;
      asset.betaValue = marketData.beta ?? asset.betaValue;
    }
  }

  return {
    assets: parsedAssets,
    screenshotBase64,
    rawText
  };
}

export async function savePortfolioAction(data: {
  title: string;
  screenshotBase64: string;
  assets: any[];
}) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const userId = session.user.id;

  const userExists = await prisma.user.findUnique({ where: { id: userId } });
  if (!userExists) throw new Error("User not found. Please log in again.");

  const buffer = Buffer.from(data.screenshotBase64, 'base64');

  const portfolio = await prisma.portfolio.create({
    data: {
      userId,
      title: data.title,
      screenshot: buffer,
    },
  });

  // Create assets and corresponding transactions
  for (const a of data.assets) {
    const qty = parseFloat(a.quantity) || 0;
    const price = parseFloat(a.price) || 0;
    
    const asset = await prisma.asset.create({
      data: {
        portfolioId: portfolio.id,
        symbol: (a.symbol || a.name?.split(' ')[0])?.toUpperCase(),
        name: a.name,
        quantity: qty,
        price: price,
        totalValue: parseFloat(a.totalValue) || (qty * price),
        assetClass: a.assetClass || "US Stocks",
        targetAllocation: parseFloat(a.targetAllocation) || 0,
        morningstarRating: a.morningstarRating ?? 0,
        zacksRating: a.zacksRating ?? 0,
        recommendation: a.recommendation || "",
        peRatio: a.peRatio != null ? parseFloat(a.peRatio) : null,
        betaValue: a.betaValue != null ? parseFloat(a.betaValue) : null,
      } as any
    });

    if (qty > 0) {
      await prisma.transaction.create({
        data: {
          assetId: asset.id,
          type: "BUY",
          quantity: qty,
          price: price
        }
      });
    }
  }

  revalidatePath("/home-dashboard");
  await createPortfolioSnapshot(portfolio.id);

  return { id: portfolio.id };
}


