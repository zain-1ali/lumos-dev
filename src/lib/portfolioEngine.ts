import Decimal from "decimal.js";

Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

export type EngineAsset = {
  id: string;
  symbol?: string | null;
  name?: string;
  quantity: number;
  price: number;
  totalValue: number;
  targetAllocation: number;
  betaValue?: number | null;
  assetClass?: string | null;
};

export function toDecimal(
  n: number | string | Decimal | null | undefined,
): Decimal {
  if (n == null || n === "") return new Decimal(0);
  if (n instanceof Decimal) return n;
  return new Decimal(String(n));
}

export function portfolioTotalValue(
  assets: ReadonlyArray<Pick<EngineAsset, "totalValue">>,
): Decimal {
  return assets.reduce(
    (sum, a) => sum.plus(toDecimal(a.totalValue)),
    new Decimal(0),
  );
}

export function currentAllocationPercent(
  positionValue: Decimal,
  total: Decimal,
): Decimal {
  if (total.isZero()) return new Decimal(0);
  return positionValue.div(total).mul(100);
}

export function weightedPortfolioBeta(
  assets: ReadonlyArray<EngineAsset>,
  total: Decimal,
): Decimal {
  if (total.isZero()) return new Decimal(1);
  return assets.reduce((sum, a) => {
    const w = toDecimal(a.totalValue).div(total);
    const beta = toDecimal(a.betaValue ?? 1);
    return sum.plus(w.mul(beta));
  }, new Decimal(0));
}

export function assetClassBreakdownUsd(
  assets: ReadonlyArray<EngineAsset>,
): Record<string, number> {
  const breakdown: Record<string, number> = {};
  for (const a of assets) {
    const cat = a.assetClass || "US Stocks";
    const add = toDecimal(a.totalValue).toDecimalPlaces(2).toNumber();
    breakdown[cat] = (breakdown[cat] ?? 0) + add;
  }
  return breakdown;
}

export function targetsSumDecimal(
  assets: ReadonlyArray<Pick<EngineAsset, "targetAllocation">>,
): Decimal {
  return assets.reduce(
    (s, a) => s.plus(toDecimal(a.targetAllocation)),
    new Decimal(0),
  );
}

/** Allowed gap from 100% (percentage points) for rebalance + validation. */
export const TARGET_SUM_TOLERANCE = new Decimal("0.05");

export function targetsSumCloseTo100(
  assets: ReadonlyArray<Pick<EngineAsset, "targetAllocation">>,
): boolean {
  const sum = targetsSumDecimal(assets);
  return sum.minus(100).abs().lte(TARGET_SUM_TOLERANCE);
}

/** Scale targets so they sum to 100% (proportional). Equal split if all zero. */
export function normalizedTargetsForAssets(
  assets: ReadonlyArray<{ id: string; targetAllocation: number }>,
): { id: string; targetAllocation: number }[] {
  if (assets.length === 0) return [];
  const sum = targetsSumDecimal(assets);
  if (sum.isZero()) {
    const eq = new Decimal(100).div(assets.length);
    return assets.map((a) => ({
      id: a.id,
      targetAllocation: eq.toDecimalPlaces(4).toNumber(),
    }));
  }
  const factor = new Decimal(100).div(sum);
  return assets.map((a) => ({
    id: a.id,
    targetAllocation: toDecimal(a.targetAllocation)
      .mul(factor)
      .toDecimalPlaces(4)
      .toNumber(),
  }));
}

const DEFAULT_THRESHOLD = new Decimal("0.5");

export function aggregateBuySellDollars(
  assets: ReadonlyArray<EngineAsset>,
  total: Decimal,
  thresholdPct: Decimal = DEFAULT_THRESHOLD,
): { totalBuy: number; totalSell: number } {
  let totalBuy = new Decimal(0);
  let totalSell = new Decimal(0);
  for (const a of assets) {
    const posVal = toDecimal(a.totalValue);
    const currentPct = currentAllocationPercent(posVal, total);
    const targetPct = toDecimal(a.targetAllocation);
    const diff = targetPct.minus(currentPct);
    if (diff.abs().lte(thresholdPct)) continue;
    const amt = diff.div(100).mul(total).abs();
    if (diff.gt(0)) totalBuy = totalBuy.plus(amt);
    else totalSell = totalSell.plus(amt);
  }
  return {
    totalBuy: totalBuy.toDecimalPlaces(2).toNumber(),
    totalSell: totalSell.toDecimalPlaces(2).toNumber(),
  };
}

export interface TradeRecommendation {
  assetId: string;
  symbol: string;
  currentAllocationPct: number;
  targetAllocationPct: number;
  deltaAllocationPct: number;
  dollarAmount: number;
  side: "buy" | "sell" | "hold";
  quantityToTrade: number;
  /** After full rebalance at current prices (matches target %). */
  projectedAllocationPct: number;
}

export function computeTradeRecommendations(
  assets: ReadonlyArray<EngineAsset>,
  total: Decimal,
  thresholdPct: Decimal = DEFAULT_THRESHOLD,
): TradeRecommendation[] {
  if (total.isZero()) return [];
  return assets.map((a) => {
    const posVal = toDecimal(a.totalValue);
    const currentPctD = currentAllocationPercent(posVal, total);
    const targetPctD = toDecimal(a.targetAllocation);
    const deltaPct = targetPctD.minus(currentPctD);
    const price = toDecimal(a.price);

    let side: "buy" | "sell" | "hold" = "hold";
    let qty = 0;
    const dollarMag = deltaPct
      .div(100)
      .abs()
      .mul(total)
      .toDecimalPlaces(2)
      .toNumber();

    if (deltaPct.abs().gt(thresholdPct)) {
      side = deltaPct.gt(0) ? "buy" : "sell";
      if (!price.isZero()) {
        qty = deltaPct
          .div(100)
          .mul(total)
          .div(price)
          .abs()
          .toDecimalPlaces(0, Decimal.ROUND_HALF_UP)
          .toNumber();
      }
    }

    return {
      assetId: a.id,
      symbol: a.symbol ?? "",
      currentAllocationPct: currentPctD.toDecimalPlaces(4).toNumber(),
      targetAllocationPct: targetPctD.toDecimalPlaces(4).toNumber(),
      deltaAllocationPct: deltaPct.toDecimalPlaces(4).toNumber(),
      dollarAmount: dollarMag,
      side,
      quantityToTrade: qty,
      projectedAllocationPct: targetPctD.toDecimalPlaces(4).toNumber(),
    };
  });
}

export function computeRebalanceQuantities(
  asset: Pick<EngineAsset, "quantity" | "price" | "targetAllocation">,
  totalPortfolioValue: Decimal,
): { newQuantity: Decimal; newPositionValue: Decimal; quantityDelta: Decimal } {
  const price = toDecimal(asset.price);
  const currentQty = toDecimal(asset.quantity);
  if (price.isZero()) {
    return {
      newQuantity: currentQty,
      newPositionValue: currentQty.mul(price),
      quantityDelta: new Decimal(0),
    };
  }
  const targetPct = toDecimal(asset.targetAllocation).div(100);
  const targetValue = totalPortfolioValue.mul(targetPct);
  const newQty = targetValue.div(price);
  const delta = newQty.minus(currentQty);
  return {
    newQuantity: newQty.toDecimalPlaces(8),
    newPositionValue: targetValue.toDecimalPlaces(2),
    quantityDelta: delta.toDecimalPlaces(8),
  };
}

export const MIN_REBALANCE_QUANTITY_DELTA = new Decimal("0.000001");

/** UI trade label: blends allocation engine output with analyst heuristics. */
export function resolveDisplayTradeAction(
  rec: TradeRecommendation,
  opts: {
    zacksRating: number;
    recommendation: string | null | undefined;
    positionMarketValue: number;
    price: number;
  },
): { action: string; variant: "buy" | "sell" } {
  const diffPct = new Decimal(rec.targetAllocationPct).minus(
    rec.currentAllocationPct,
  );
  const isOver = diffPct.lt(-0.5);
  const isUnder = diffPct.gt(0.5);

  const tradeFromAlloc = toDecimal(rec.dollarAmount);
  const trim5 = toDecimal(opts.positionMarketValue).mul(0.05);
  const tradeAmount = tradeFromAlloc.gt(0) ? tradeFromAlloc : trim5;
  const price = toDecimal(opts.price);
  const shares = price.isZero()
    ? 1
    : Math.max(
        1,
        tradeAmount
          .div(price)
          .toDecimalPlaces(0, Decimal.ROUND_HALF_UP)
          .toNumber(),
      );

  const recShares = Math.max(1, rec.quantityToTrade || shares);

  if (opts.recommendation && opts.recommendation !== "Hold") {
    const dir = opts.recommendation.includes("Buy") ? "Buy" : "Sell";
    return {
      action: `${dir} ${recShares} Shares`,
      variant: dir === "Buy" ? "buy" : "sell",
    };
  }

  if (isOver || opts.zacksRating >= 4) {
    return { action: `Sell ${shares} Shares`, variant: "sell" };
  }
  if (isUnder || opts.zacksRating === 1) {
    return { action: `Buy ${shares} Shares`, variant: "buy" };
  }

  return { action: "Hold", variant: "buy" };
}
