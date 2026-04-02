import { NextResponse } from "next/server";

import bcrypt from "bcryptjs";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// GET — returns current user's name & email from DB (used to pre-fill settings form)
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, email: true },
    });

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ name: user.name, email: user.email });
  } catch (error) {
    console.error("User settings GET error:", error);
    return NextResponse.json({ message: "An error occurred" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await req.json();
    const { type, ...data } = body;

    if (type === "name") {
      const { firstName, lastName } = data;
      if (!firstName?.trim()) {
        return NextResponse.json({ message: "First name is required" }, { status: 400 });
      }

      // lastName is optional — build full name without trailing space
      const fullName = [firstName.trim(), lastName?.trim()].filter(Boolean).join(' ');

      await prisma.user.update({
        where: { id: userId },
        data: { name: fullName }
      });

      return NextResponse.json({ message: "Name updated successfully" });
    }

    if (type === "email") {
      const { email } = data;
      if (!email) {
        return NextResponse.json({ message: "Email is required" }, { status: 400 });
      }

      // Check if email already exists
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser && existingUser.id !== userId) {
        return NextResponse.json({ message: "Email already in use" }, { status: 409 });
      }

      await prisma.user.update({
        where: { id: userId },
        data: { email }
      });

      return NextResponse.json({ message: "Email updated successfully" });
    }

    if (type === "password") {
      const { currentPassword, newPassword } = data;
      if (!currentPassword || !newPassword) {
        return NextResponse.json({ message: "Current and new password are required" }, { status: 400 });
      }

      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user || !user.password) {
        return NextResponse.json({ message: "User not found" }, { status: 404 });
      }

      const passwordsMatch = await bcrypt.compare(currentPassword, user.password);
      if (!passwordsMatch) {
        return NextResponse.json({ message: "Incorrect current password" }, { status: 400 });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await prisma.user.update({
        where: { id: userId },
        data: { password: hashedPassword }
      });

      return NextResponse.json({ message: "Password updated successfully" });
    }

    return NextResponse.json({ message: "Invalid update type" }, { status: 400 });
  } catch (error) {
    console.error("User settings update error:", error);
    return NextResponse.json({ message: "An error occurred" }, { status: 500 });
  }
}
