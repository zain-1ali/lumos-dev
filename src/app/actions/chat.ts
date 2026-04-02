"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function chatWithAIAction(message: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  // Fetch user's current portfolio state for context
  const portfolios = await prisma.portfolio.findMany({
    where: { userId: session.user.id },
    include: { assets: true }
  });

  const allAssets = portfolios.flatMap(p => p.assets) as any[];
  const totalValue = allAssets.reduce((sum, a) => sum + (a.totalValue || 0), 0);
  
  const stocks = allAssets.filter(a => a.assetClass === 'US Stocks');
  const bonds = allAssets.filter(a => a.assetClass === 'Bonds');
  
  const stockWeight = totalValue > 0 ? (stocks.reduce((sum, a) => sum + a.totalValue, 0) / totalValue) * 100 : 0;
  const bondWeight = totalValue > 0 ? (bonds.reduce((sum, a) => sum + a.totalValue, 0) / totalValue) * 100 : 0;


  // Simple rule-based AI responses for demo
  const lowerMsg = message.toLowerCase();
  
  if (lowerMsg.includes("risk") || lowerMsg.includes("beta")) {
    return `Your portfolio is currently ${stockWeight.toFixed(1)}% stocks and ${bondWeight.toFixed(1)}% bonds. To reduce risk, I recommend increasing your bond allocation to at least 25%. Currently, your risk score is ${stockWeight.toFixed(0)}.`;
  }
  
  if (lowerMsg.includes("rebalance") || lowerMsg.includes("recommend")) {
    const underTarget = allAssets.filter(a => a.targetAllocation > (a.totalValue / totalValue) * 100);
    if (underTarget.length > 0) {
      return `You should rebalance your holdings in ${underTarget.map(a => a.symbol).join(", ")}. These are currently below your target allocations.`;
    }
    return "Your portfolio is currently aligned with your target allocations. No immediate rebalancing is required.";
  }
  
  if (lowerMsg.includes("total") || lowerMsg.includes("value")) {
    return `Your total portfolio value across all snapshots is $${totalValue.toLocaleString()}. You have ${allAssets.length} distinct asset records.`;
  }

  return "I'm Lumos, your AI investment assistant. I can help you analyze your risk profile, suggest rebalancing trades, or summarize your portfolio allocations. What would you like to know?";
}
