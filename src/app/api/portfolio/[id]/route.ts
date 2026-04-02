import { type NextRequest, NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET /api/portfolio/:id — Get a single portfolio with its assets
export async function GET(_req: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const portfolio = await prisma.portfolio.findUnique({
      where: {
        id,
        userId: session.user.id,
      },
      include: { assets: true },
    });

    if (!portfolio) {
      return NextResponse.json({ message: "Portfolio not found" }, { status: 404 });
    }

    return NextResponse.json({
      ...portfolio,
      screenshot: `data:image/png;base64,${Buffer.from(portfolio.screenshot).toString('base64')}`
    });
  } catch (error) {
    console.error("GET individual portfolio error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

// PUT /api/portfolio/:id — Update portfolio title
export async function PUT(req: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { title } = await req.json();

    const portfolio = await prisma.portfolio.update({
      where: {
        id,
        userId: session.user.id,
      },
      data: { title },
    });

    return NextResponse.json(portfolio);
  } catch (error) {
    console.error("PUT portfolio error:", error);
    return NextResponse.json({ message: "Failed to update portfolio" }, { status: 500 });
  }
}

// DELETE /api/portfolio/:id — Delete a portfolio
export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    await prisma.portfolio.delete({
      where: {
        id,
        userId: session.user.id,
      },
    });

    return NextResponse.json({ message: "Portfolio deleted successfully" });
  } catch (error) {
    console.error("DELETE portfolio error:", error);
    return NextResponse.json({ message: "Failed to delete portfolio" }, { status: 500 });
  }
}
