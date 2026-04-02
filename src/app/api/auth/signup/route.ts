import { NextResponse } from "next/server";

import bcrypt from "bcryptjs";
import nodemailer from 'nodemailer';

import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 }
      );
    }

    // Check if email already exists in User table
    const emailExists = await prisma.user.findUnique({
      where: { email }
    });
    if (emailExists) {
      return NextResponse.json({ message: "Email already exists." }, { status: 409 });
    }

    // Check if name (username) already exists in User table
    if (name) {
      const nameExists = await prisma.user.findFirst({
        where: { name }
      });
      if (nameExists) {
        return NextResponse.json({ message: "This name is already taken." }, { status: 409 });
      }
    }

    const pendingModel = (prisma as any).signupPending || (prisma as any).SignupPending;

    // Check if an unexpired OTP already exists for this email in SignupPending
    const existingPending = await pendingModel.findFirst({
      where: {
        email,
        expires_at: { gt: new Date() }
      }
    });

    if (existingPending) {
      return NextResponse.json({
        message: "OTP already sent. Please verify your email.",
        email,
        expiresAt: existingPending.expires_at,
        type: 'signup'
      }, { status: 429 });
    }

    // Check if name is pending registration by someone else
    if (name) {
      const pendingNameExists = await pendingModel.findFirst({
        where: {
          name,
          email: { not: email } // Only block if it belongs to someone else
        }
      });
      if (pendingNameExists) {
        return NextResponse.json({ message: "This Username is already being registered." }, { status: 409 });
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate 6 digit OTP for email verification
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    // Clear existing pending for this email
    await pendingModel.deleteMany({ where: { email } });

    // Save pending registration
    await pendingModel.create({
      data: {
        email,
        otp,
        name: name || "User",
        password: hashedPassword,
        expires_at: expiresAt
      }
    });

    console.log(`[SIGNUP] PENDING REGISTRATION for ${email}: ${otp}`);

    // Send the Verification Email
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: 587,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: `"Lumos Security" <${process.env.SMTP_USER}>`,
        to: email,
        subject: "Verify Your Lumos Account",
        text: `Your verification code is: ${otp}\nThis code will expire in 5 minutes.`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #3b82f6;">Account Verification</h2>
            <p>Welcome to Lumos! Please use the following code to activate your account:</p>
            <div style="background-color: #f4f4f4; padding: 15px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 5px; margin: 20px 0; border-radius: 8px; color: #333;">
              ${otp}
            </div>
            <p style="color: #666; font-size: 14px;">This code will expire in 5 minutes. If you didn't create an account, please ignore this email.</p>
          </div>
        `
      });
    } catch (mailError) {
      console.error("Signup Mail Error:", mailError);
    }

    return NextResponse.json(
      { message: "Verification code sent. Please verify your email to complete registration.", email },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { message: "An error occurred during signup" },
      { status: 500 }
    );
  }
}
