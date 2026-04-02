"use server";

import { revalidatePath } from "next/cache";

import path from "path";
import Tesseract from "tesseract.js";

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

  // 1. OCR Processing
  // Use absolute paths from filesystem to avoid [externals] pseudopaths
  const workerPath = path.join(process.cwd(), "node_modules", "tesseract.js", "src", "worker-script", "node", "index.js");
  const corePath = path.join(process.cwd(), "node_modules", "tesseract.js-core", "tesseract-core.wasm.js");

  const worker = await Tesseract.createWorker("eng", 1, {
    workerPath,
    corePath,
    logger: (m) => console.log('Tesseract:', m),
  });

  const { data: { text } } = await worker.recognize(buffer);
  await worker.terminate();

  // 2. Parse Assets (AI-Based extraction & cleaning)
  const assets = parseOcrTextAI(text);

  // 3. Automated External Data Fetching (Yahoo + Gemini / search for ratings)
  for (let i = 0; i < assets.length; i++) {
    const asset = assets[i];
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
    assets,
    screenshotBase64: buffer.toString('base64'),
    rawText: text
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

// AI-Based Automation to normalize, clean and resolve symbols from OCR vertically and horizontally
function parseOcrTextAI(text: string) {
  const assets: any[] = [];
  const words = text.split(/\s+/).filter(w => w.trim().length > 0);
  
  const commonTypos: Record<string, string> = {
    'APPL': 'AAPL', 'MSFTT': 'MSFT', 'TESSLA': 'TSLA', 'AMZ': 'AMZN', 'NVDIA': 'NVDA', 'IGBL': 'IGLB'
  };

  const ignoreWords = ['BONDS', 'STOCKS', 'CASH', 'HOLD', 'BUY', 'SELL', 'RANK', 'VALUE', 'ASSET', 'TRADE', 'ALLOCATION', 'SECURITY'];

  for (let i = 0; i < words.length; i++) {
    const rawWord = words[i].replace(/[^a-zA-Z0-9\.,$%-]/g, '');
    const tickerMatch = rawWord.match(/^(\$?[A-Z]{3,5})$/);
    
    let symbol = tickerMatch ? tickerMatch[1].replace('$', '').toUpperCase() : null;
    
    if (symbol && commonTypos[symbol]) symbol = commonTypos[symbol];

    if (symbol && !ignoreWords.includes(symbol)) {
      // Look ahead up to 25 words to find the numbers indicating qty and value
      const nums = [];
      
      for (let j = i + 1; j < Math.min(i + 25, words.length); j++) {
        const aheadWord = words[j];
        
        // Break if we hit another obvious ticker
        const nextTicker = aheadWord.match(/^(\$?[A-Z]{3,5})$/);
        if (nextTicker && !ignoreWords.includes(nextTicker[1].replace('$', ''))) {
          break; 
        }

        const numMatch = aheadWord.match(/[\d,]+(\.\d+)?/);
        if (numMatch && !aheadWord.includes('%') && !aheadWord.includes('Y')) { // ignore 5% or 10Y
          nums.push(parseFloat(numMatch[0].replace(/,/g, '')));
        }
      }

      if (nums.length >= 2) {
        // Assume large number is Market Value, small number is Quantity
        const sorted = [...nums].sort((a, b) => b - a);
        const totalValue = sorted[0]; // e.g. 25000
        const quantity = sorted[1];   // e.g. 250
        const price = totalValue / (quantity || 1);

        assets.push({
          symbol,
          name: "Stock " + symbol, 
          quantity: parseFloat(quantity.toFixed(4)),
          price: parseFloat(price.toFixed(2)),
          totalValue: parseFloat(totalValue.toFixed(2)),
          assetClass: text.toUpperCase().includes('BOND') ? "Bonds" : "US Stocks",
          targetAllocation: 0,
          morningstarRating: 0,
          zacksRating: 3
        });
      }
    }
  }

  // Deduplicate and filter out obvious noise
  const deduplicated = Array.from(new Map(assets.map(a => [a.symbol, a])).values());
  return deduplicated.filter(a => a.symbol.length >= 1 && (a.totalValue > 0 || a.quantity > 0));
}

