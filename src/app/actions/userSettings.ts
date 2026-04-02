"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function updateChartThemeAction(themeId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  await prisma.user.update({
    where: { id: session.user.id },
    data: { chartTheme: themeId }
  });
  
  return { success: true };
}

export async function getChartThemeAction() {
  const session = await auth();
  if (!session?.user?.id) return "soft";

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { chartTheme: true }
  });
  
  return user?.chartTheme || "soft";
}
