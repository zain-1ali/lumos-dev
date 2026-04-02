import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const transactions = await prisma.transaction.findMany({
    where: {
      asset: {
        portfolio: {
          userId: session.user.id
        }
      }
    },
    include: {
      asset: true
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  return NextResponse.json(transactions);
}
