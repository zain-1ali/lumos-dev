import { NextResponse } from 'next/server';

import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');
    const type = searchParams.get('type') || 'reset';
    
    if (!email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 });
    }

    const isSignup = type === 'signup';
    const pendingModel = (prisma as any).signupPending || (prisma as any).SignupPending;
    const otpModel = (prisma as any).otp || (prisma as any).otps;

    const model = isSignup ? pendingModel : otpModel;
    
    // Check if an unexpired OTP exists for this email
    const existingEntry = await model.findFirst({
      where: { 
        email,
        expires_at: { gt: new Date() }
      }
    });

    if (existingEntry) {
      return NextResponse.json({ 
        expiresAt: existingEntry.expires_at,
        isActive: true
      }, { status: 200 });
    }

    // No active OTP
    return NextResponse.json({ 
      expiresAt: null,
      isActive: false
    }, { status: 200 });

  } catch (error) {
    console.error("CHECK_OTP_TIMER_ERROR:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
