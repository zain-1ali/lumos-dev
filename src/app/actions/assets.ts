"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/auth";
import { createPortfolioSnapshot } from "@/lib/marketData";
import {
  computeRebalanceQuantities,
  type EngineAsset,
  MIN_REBALANCE_QUANTITY_DELTA,
  normalizedTargetsForAssets,
  portfolioTotalValue,
  targetsSumCloseTo100,
} from "@/lib/portfolioEngine";
import { prisma } from "@/lib/prisma";

export async function updateAssetTargetAction(
  assetId: string,
  targetAllocation: number,
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized"); 

  const asset = await prisma.asset.findUnique({
    where: { id: assetId },
    include: { portfolio: true },
  });

  if (!asset || asset.portfolio.userId !== session.user.id) {
    throw new Error("Asset not found or unauthorized");
  }

  await prisma.asset.update({
    where: { id: assetId },
    data: { targetAllocation } as { targetAllocation: number },
  });

  revalidatePath("/home-dashboard");
}

/** Scale all of the user's asset targets proportionally so they sum to 100%. */
export async function normalizePortfolioTargetsAction() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const assets = await prisma.asset.findMany({
    where: { portfolio: { userId: session.user.id } },
    select: { id: true, targetAllocation: true },
  });

  if (assets.length === 0) return { updated: 0 };

  const normalized = normalizedTargetsForAssets(assets);

  // Concurrently update targets (with map) to avoid serverless timeout.
  await Promise.all(normalized.map(async (u) => {
    try {
      await prisma.asset.update({
        where: { id: u.id },
        data: { targetAllocation: u.targetAllocation },
      });
    } catch (e) {
      console.error(`Failed to update target for ${u.id}:`, e);
    }
  }));

  revalidatePath("/home-dashboard");
  return { updated: normalized.length };
}

export async function executeRebalanceAction() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const portfolios = await prisma.portfolio.findMany({
    where: { userId: session.user.id },
    include: { assets: true },
  });

  if (portfolios.length === 0) return;

  const allAssets = portfolios.flatMap((p) => p.assets) as EngineAsset[];
  const totalValueDec = portfolioTotalValue(allAssets);

  if (totalValueDec.isZero()) return;

  if (!targetsSumCloseTo100(allAssets)) {
    throw new Error(
      "Target allocations must sum to 100% (±0.05%) before rebalancing. Use “Normalize targets to 100%” or adjust your targets.",
    );
  }

  await Promise.all(allAssets.map(async (asset) => {
    const { newQuantity, newPositionValue, quantityDelta } =
      computeRebalanceQuantities(asset, totalValueDec);

    if (quantityDelta.abs().lt(MIN_REBALANCE_QUANTITY_DELTA)) return;

    try {
      await prisma.asset.update({
        where: { id: asset.id },
        data: {
          quantity: newQuantity.toNumber(),
          totalValue: newPositionValue.toNumber(),
        },
      });

      await prisma.transaction.create({
        data: {
          assetId: asset.id,
          type: quantityDelta.gt(0) ? "BUY" : "SELL",
          quantity: quantityDelta.abs().toNumber(),
          price: asset.price,
        },
      });
    } catch (e) {
       console.error(`Failed to execute rebalance for ${asset.id}:`, e);
    }
  }));

  for (const p of portfolios) {
    await createPortfolioSnapshot(p.id);
  }

  revalidatePath("/home-dashboard");
}
