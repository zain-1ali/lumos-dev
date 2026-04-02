import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { getMarketData } from "@/lib/marketData";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "10");
  const skip = (page - 1) * limit;

  try {
    const allAssets = await prisma.asset.findMany({
      where: {
        portfolio: {
          userId: session.user.id,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Properly aggregate duplicates across multiple snapshots to unify the user's portfolio
    const grouped = new Map();

    allAssets.forEach(a => {
      const sym = a.symbol || a.id;
      if (!grouped.has(sym)) {
        grouped.set(sym, { ...a });
      } else {
        const existing = grouped.get(sym);
        existing.quantity += (a.quantity || 0);
        existing.totalValue += (a.totalValue || 0);
        existing.price = existing.quantity > 0 ? (existing.totalValue / existing.quantity) : existing.price;
      }
    });

    const aggregatedAssets = Array.from(grouped.values());
    const total = aggregatedAssets.length;
    
    // Manual pagination over the aggregated unified assets
    const paginatedData = aggregatedAssets.slice(skip, skip + limit);

    return NextResponse.json({
      data: paginatedData,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error("Failed to fetch assets:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { symbol, name, quantity, price, assetClass, targetAllocation } = await request.json();

    if (!symbol) {
      return NextResponse.json({ message: "Symbol is required" }, { status: 400 });
    }

    // Attempt to find any existing portfolio for the user, or create one if none exists
    let portfolio = await prisma.portfolio.findFirst({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" }
    });

    if (!portfolio) {
      portfolio = await prisma.portfolio.create({
        data: {
          userId: session.user.id,
          title: "My Portfolio",
          screenshot: Buffer.from(""),
        }
      });
    }

    // Auto-fetch Zacks, Morningstar, and live price
    const marketData = await getMarketData(symbol, true);
    
    // Use the live price from Yahoo if provided price is 0 or invalid
    const finalPrice = parseFloat(price) || marketData.price || 0;
    const finalQuantity = parseFloat(quantity) || 0;
    const totalValue = finalQuantity * finalPrice;
    const targetAlloc = parseFloat(targetAllocation) || 0;

    const newAsset = (await prisma.asset.create({
      data: {
        portfolioId: portfolio.id,
        symbol: symbol.toUpperCase(),
        name: name || marketData.name || symbol,
        assetClass: assetClass || "US Stocks",
        quantity: finalQuantity,
        price: finalPrice,
        totalValue,
        targetAllocation: targetAlloc,
        morningstarRating: marketData.morningstarRating || 0,
        zacksRating: marketData.zacksRating || 0,
        recommendation: marketData.recommendation || "",
      } as any
    })) as any;

    // Record initial transaction
    if (finalQuantity > 0) {
      await prisma.transaction.create({
        data: {
          assetId: newAsset.id,
          type: "BUY",
          quantity: finalQuantity,
          price: finalPrice
        }
      });
    }

    return NextResponse.json({ data: newAsset });
  } catch (error) {
    console.error("Failed to add asset:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id, symbol, name, quantity, price, assetClass, targetAllocation } = await request.json();

    if (!id) {
      return NextResponse.json({ message: "Asset ID is required" }, { status: 400 });
    }

    // Verify the asset belongs to the authenticated user
    const asset = await prisma.asset.findFirst({
      where: {
        id,
        portfolio: { userId: session.user.id },
      },
    }) as any;

    if (!asset) {
      return NextResponse.json({ message: "Asset not found or unauthorized" }, { status: 404 });
    }

    const finalSymbol = symbol ? symbol.toUpperCase() : asset.symbol;
    
    let morningstarRating = asset.morningstarRating;
    let zacksRating = asset.zacksRating;
    let recommendation = asset.recommendation;

    // Fetch updated external data if the symbol changed or we want a fresh grab
    if (finalSymbol && finalSymbol.length > 0) {
      const marketData = await getMarketData(finalSymbol, true);
      morningstarRating = marketData.morningstarRating || asset.morningstarRating || 0;
      zacksRating = marketData.zacksRating || asset.zacksRating || 0;
      recommendation = marketData.recommendation || asset.recommendation || "";
    }

    const newQuantity = parseFloat(quantity) ?? asset.quantity;
    const newPrice = parseFloat(price) ?? asset.price;
    const newTotalValue = newQuantity * newPrice;

    const updated = await prisma.asset.update({
      where: { id },
      data: {
        symbol: finalSymbol,
        name: name || asset.name,
        quantity: newQuantity,
        price: newPrice,
        totalValue: newTotalValue,
        assetClass: assetClass || asset.assetClass,
        targetAllocation: parseFloat(targetAllocation) || asset.targetAllocation,
        morningstarRating,
        zacksRating,
        recommendation,
      } as any,
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("Failed to update asset:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
