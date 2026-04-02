import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// GET /api/portfolio — Get all portfolios for the logged-in user
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const portfolios = await prisma.portfolio.findMany({
      where: { userId: session.user.id },
      include: { assets: true },
      orderBy: { createdAt: "desc" },
    });

    // Convert binary screenshot to base64 for frontend consumption
    const formattedPortfolios = portfolios.map(p => ({
      ...p,
      screenshot: `data:image/png;base64,${Buffer.from(p.screenshot).toString('base64')}`
    }));

    return NextResponse.json(formattedPortfolios);
  } catch (error) {
    console.error("GET portfolios error:", error);
    return NextResponse.json({ message: "Failed to fetch portfolios" }, { status: 500 });
  }
}

// POST /api/portfolio — Create portfolio manually
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { title, screenshotBase64, assets } = await req.json();
    
    if (!title || !screenshotBase64) {
      return NextResponse.json({ message: "Title and screenshot are required" }, { status: 400 });
    }

    // Convert base64 back to buffer for storage
    const buffer = Buffer.from(screenshotBase64.replace(/^data:image\/\w+;base64,/, ""), 'base64');

    const portfolio = await prisma.portfolio.create({
      data: {
        userId: session.user.id,
        title,
        screenshot: buffer,
        assets: {
          create: assets || [],
        },
      },
      include: { assets: true },
    });

    return NextResponse.json({
      ...portfolio,
      screenshot: `data:image/png;base64,${Buffer.from(portfolio.screenshot).toString('base64')}`
    }, { status: 201 });
  } catch (error) {
    console.error("POST portfolio error:", error);
    return NextResponse.json({ message: "Failed to create portfolio" }, { status: 500 });
  }
}
