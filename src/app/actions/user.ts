"use server";

import { revalidatePath } from "next/cache";

import bcrypt from "bcryptjs";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function updateUserNameAction(name: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  await prisma.user.update({
    where: { id: session.user.id },
    data: { name }
  });

  revalidatePath("/home-dashboard");
}

export async function updateUserEmailAction(email: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  // Check if email is already taken
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && existing.id !== session.user.id) {
    throw new Error("Email already in use");
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { email }
  });

  revalidatePath("/home-dashboard");
}

export async function updateUserPasswordAction(oldPass: string, newPass: string) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) throw new Error("Unauthorized");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id }
  });

  if (!user || !user.password) {
    throw new Error("Cannot change password for OAuth account");
  }

  const isValid = await bcrypt.compare(oldPass, user.password);
  if (!isValid) throw new Error("Incorrect current password");

  const hashed = await bcrypt.hash(newPass, 10);
  await prisma.user.update({
    where: { id: session.user.id },
    data: { password: hashed }
  });
}
