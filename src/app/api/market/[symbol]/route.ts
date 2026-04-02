import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { getMarketData } from "@/lib/marketData";

/** GET /api/market/:symbol — cached quote + analyst fields (Yahoo + Gemini pipeline). */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ symbol: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { symbol: raw } = await params;
  const symbol = decodeURIComponent(raw || "").trim().toUpperCase();
  if (!symbol) {
    return NextResponse.json({ message: "Symbol required" }, { status: 400 });
  }

  const force = new URL(req.url).searchParams.get("force") === "true";

  try {
    const data = await getMarketData(symbol, force);
    return NextResponse.json({
      symbol,
      ...data,
      cached: !force,
    });
  } catch (error) {
    console.error("Market data API error:", error);
    return NextResponse.json(
      { message: "Failed to load market data" },
      { status: 500 },
    );
  }
}
