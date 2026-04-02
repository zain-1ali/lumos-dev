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

  for (const portfolio of portfolios) {
    for (const asset of portfolio.assets) {
      if (!asset.symbol) continue;

      const data = await getMarketData(asset.symbol, true);
      const newValue = asset.quantity * data.price;

      await prisma.asset.update({
        where: { id: asset.id },
        data: {
          price: data.price,
          totalValue: newValue,
          betaValue: data.beta,
          morningstarRating: data.morningstarRating,
          zacksRating: data.zacksRating,
          recommendation: data.recommendation ?? "",
          peRatio: data.peRatio ?? null,
        }
      });
    }
  }

  revalidatePath("/home-dashboard");
  return { success: true };
}
