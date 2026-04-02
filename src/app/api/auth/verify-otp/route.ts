import { NextResponse } from 'next/server';

import bcrypt from 'bcryptjs';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const { email, otp, password, type } = await req.json();

    if (!email || !otp) {
      return NextResponse.json({ message: "Email and OTP are required" }, { status: 400 });
    }

    // Attempt to find in SignupPending first (for new signups)
    const pendingModel = (prisma as any).signupPending || (prisma as any).SignupPending;
    const otpModel = (prisma as any).otp || (prisma as any).otps;

    const pendingSignup = await pendingModel.findFirst({
      where: { email, otp }
    });

    const existingOtp = !pendingSignup ? await otpModel.findFirst({
      where: { email, otp }
    }) : null;

    if (!pendingSignup && !existingOtp) {
      return NextResponse.json({ message: "Invalid verification code" }, { status: 400 });
    }

    const verificationData = pendingSignup || existingOtp;

    // Check expiry
    if (new Date() > verificationData.expires_at) {
      if (pendingSignup) await pendingModel.delete({ where: { id: pendingSignup.id } });
      else await otpModel.delete({ where: { id: existingOtp.id } });
      return NextResponse.json({ message: "Verification code has expired" }, { status: 400 });
    }

    // Process based on flow type
    if (type === "signup" || pendingSignup) {
      // Create user NOW because registration was pending
      const userData = pendingSignup || (verificationData.metadata as any) || {};

      const exists = await prisma.user.findUnique({ where: { email } });
      if (!exists) {
        await prisma.user.create({
          data: {
            name: userData.name || "User",
            email: email,
            password: userData.password,
            emailVerified: new Date()
          }
        });
      } else {
        await prisma.user.update({
          where: { email },
          data: { emailVerified: new Date() }
        });
      }
    } else if (type === "email-change") {
      // Update email for the CURRENT logged-in user
      const session = await auth();
      if (!session?.user?.email) {
        return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
      }

      await prisma.user.update({
        where: { email: session.user.email },
        data: { email: email, emailVerified: new Date() }
      });
    } else if (password && password.length >= 6) {
      // Password Reset flow
      const hashedPassword = await bcrypt.hash(password, 10);
      await prisma.user.update({
        where: { email },
        data: { password: hashedPassword, emailVerified: new Date() }
      });
    } else if (password) {
      return NextResponse.json({ message: "Password must be at least 6 characters" }, { status: 400 });
    }

    // Invalidate/Delete entries upon verification
    if (pendingSignup) await pendingModel.delete({ where: { id: pendingSignup.id } });
    if (existingOtp) await otpModel.delete({ where: { id: existingOtp.id } });

    return NextResponse.json({
      message: (type === "signup" || pendingSignup) ? "Account created successfully" : 
               (type === "email-change") ? "Email updated successfully" :
               "Password reset successful"
    }, { status: 200 });
  } catch (error) {
    console.error("VERIFY_OTP_ERROR:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
