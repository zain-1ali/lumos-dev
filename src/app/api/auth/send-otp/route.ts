import { NextResponse } from 'next/server';

import nodemailer from 'nodemailer';

import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const { email, type } = await req.json();
    if (!email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 });
    }

    const isSignup = type === 'signup';
    const isEmailChange = type === 'email-change';
    const pendingModel = (prisma as any).signupPending || (prisma as any).SignupPending;
    const otpModel = (prisma as any).otp || (prisma as any).otps;

    // Strict validation for Email Change requests
    if (isEmailChange) {
      // 1. Check if email is fully registered
      const emailExists = await prisma.user.findUnique({ where: { email } });
      if (emailExists) {
        return NextResponse.json({ message: "This email is already associated with an account." }, { status: 409 });
      }

      // 2. Check if email is currently midway through registration
      const pendingEmail = await pendingModel.findFirst({ where: { email } });
      if (pendingEmail) {
        return NextResponse.json({ message: "This email is currently being registered." }, { status: 409 });
      }
    }

    // Check if an unexpired OTP already exists for this email
    const model = isSignup ? pendingModel : otpModel;
    const existingEntry = await model.findFirst({
      where: { 
        email,
        expires_at: { gt: new Date() }
      }
    });

    if (existingEntry) {
      return NextResponse.json({ 
        message: "OTP already sent to your email", 
        expiresAt: existingEntry.expires_at 
      }, { status: 429 });
    }

    if (!isSignup && !isEmailChange) {
      // Forgot Password / Reset Flow: MUST verify user exists in the primary User table
      const existingUser = await prisma.user.findUnique({
        where: { email }
      });

      if (!existingUser) {
        return NextResponse.json({ message: "No account found with that email" }, { status: 404 });
      }
    }

    // Generate 6 digit OTP for email verification
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 mins

    if (isSignup) {
      // During Signup: Update the SignupPending record
      await pendingModel.updateMany({
        where: { email },
        data: { otp, expires_at: expiresAt }
      });
    } else {
      // During Reset: Update the Otp record
      await otpModel.deleteMany({ where: { email } });
      await otpModel.create({
        data: { email, otp, expires_at: expiresAt }
      });
    }

    // console.log(`[RESEND ${type?.toUpperCase()}] OTP for ${email}: ${otp}`);

    // Setup Nodemailer
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: 587,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    let subject: string;
    let title: string;
    let bodyText: string;

    if (isSignup) {
      subject = "Verify Your Lumos Account";
      title = "Account Verification";
      bodyText = "to activate your Lumos account";
    } else if (isEmailChange) {
      subject = "Verify Your New Email";
      title = "Email Change Request";
      bodyText = "to update your account email";
    } else {
      subject = "Your Lumos Verification Code"; // Keep original subject for non-signup
      title = "Password Reset Request";
      bodyText = "to reset your Lumos password";
    }

    // Send email
    await transporter.sendMail({
      from: `"Lumos Security" <${process.env.SMTP_USER}>`,
      to: email,
      subject: subject,
      text: `Your verification code is: ${otp}\nThis code will expire in 5 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #3b82f6;">${title}</h2>
          <p>Please use the following code ${bodyText}:</p>
          <div style="background-color: #f4f4f4; padding: 15px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 5px; margin: 20px 0; border-radius: 8px; color: #333;">
            ${otp}
          </div>
          <p style="color: #666; font-size: 14px;">This code will expire in 5 minutes. If you didn't request this, please ignore this email.</p>
        </div>
      `
    });

    return NextResponse.json({ message: "OTP sent successfully" }, { status: 200 });
  } catch (error) {
    console.error("SEND_OTP_ERROR:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
