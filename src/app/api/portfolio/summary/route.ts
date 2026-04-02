import { NextResponse } from "next/server";

import { auth } from "@/auth";
import {
  aggregateBuySellDollars,
  assetClassBreakdownUsd,
  computeTradeRecommendations,
  type EngineAsset,
  portfolioTotalValue,
  targetsSumCloseTo100,
  targetsSumDecimal,
  weightedPortfolioBeta,
} from "@/lib/portfolioEngine";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawAssets = (await prisma.asset.findMany({
      where: {
        portfolio: {
          userId: session.user.id,
        },
      },
      orderBy: { createdAt: "desc" },
    })) as EngineAsset[];

    const grouped = new Map<string, EngineAsset & Record<string, unknown>>();
    rawAssets.forEach((a) => {
      const sym = a.symbol || a.id;
      if (!grouped.has(sym)) {
        grouped.set(sym, { ...a });
      } else {
        const existing = grouped.get(sym)!;
        existing.quantity += a.quantity || 0;
        existing.totalValue += a.totalValue || 0;
        existing.price =
          existing.quantity > 0
            ? existing.totalValue / existing.quantity
            : existing.price;
      }
    });

    const assets = Array.from(grouped.values()) as EngineAsset[];
    const totalDec = portfolioTotalValue(assets);
    const { totalBuy, totalSell } = aggregateBuySellDollars(assets, totalDec);
    const breakdown = assetClassBreakdownUsd(assets);
    const weightedBeta = weightedPortfolioBeta(assets, totalDec)
      .toDecimalPlaces(2)
      .toNumber();
    const targetAllocationSum = targetsSumDecimal(assets)
      .toDecimalPlaces(2)
      .toNumber();
    const targetsValid = targetsSumCloseTo100(assets);
    const tradeRecommendations = computeTradeRecommendations(assets, totalDec);

    return NextResponse.json({
      totalValue: totalDec.toDecimalPlaces(2).toNumber(),
      totalBuy,
      totalSell,
      totalAssets: assets.length,
      breakdown,
      weightedBeta,
      targetAllocationSum,
      targetsValid,
      tradeRecommendations,
    });
  } catch (error) {
    console.error("Failed to fetch portfolio summary:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
