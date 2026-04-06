"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/auth";
import { getMarketData } from "@/lib/marketData";
import { prisma } from "@/lib/prisma";

export async function refreshMarketDataAction() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const portfolios = await prisma.portfolio.findMany({
    where: { userId: session.user.id },
    include: { assets: true }
  });

  const promises = [];

  for (const portfolio of portfolios) {
    for (const asset of portfolio.assets) {
      if (!asset.symbol) continue;
      const symbol = asset.symbol; // Narrow type to string for closure

      promises.push((async () => {
        try {
          const data = await getMarketData(symbol, true);
          const priceToUse = data.price > 0 ? data.price : asset.price;
          const newValue = asset.quantity * priceToUse;

          await prisma.asset.update({
            where: { id: asset.id },
            data: {
              price: priceToUse,
              totalValue: newValue,
              betaValue: data.beta,
              morningstarRating: data.morningstarRating,
              zacksRating: data.zacksRating,
              recommendation: data.recommendation ?? "",
              peRatio: data.peRatio ?? null,
            }
          });
        } catch (error) {
          console.error(`Failed to update asset ${asset.symbol}:`, error);
        }
      })());
    }
  }

  // Await all updates to run concurrently to avoid serverless function timeout
  await Promise.all(promises);

  revalidatePath("/home-dashboard");
  return { success: true };
}
