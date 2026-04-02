'use client'
import { Suspense, type ClipboardEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { signOut } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

import { Button } from "@/components/ui/button";

const otpSchema = z.object({
  otp: z.string().length(6, "Verification code must be 6 digits."),
  password: z.string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be at most 128 characters.")
    .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
    .regex(/[a-z]/, "Password must include at least one lowercase letter.")
    .regex(/[0-9]/, "Password must include at least one number.")
    .regex(/[^A-Za-z0-9]/, "Password must include at least one special character.")
    .regex(/^\S*$/, "Password cannot contain spaces.")
    .optional().or(z.literal('')),
});

type OtpFormValues = z.infer<typeof otpSchema>;

function OtpVerificationPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get('email') || '';
  const typeParam = searchParams.get('type') || 'reset'; // 'signup' or 'reset'
  const expiresAtParam = searchParams.get('expiresAt');

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isTimerReady, setIsTimerReady] = useState(false);

  // Sync with Backend DB on initial load or refresh
  useEffect(() => {
    let active = true;

    async function fetchTimer() {
      if (!emailParam) return;
      try {
        const res = await fetch(`/api/auth/check-otp-timer?email=${encodeURIComponent(emailParam)}&type=${typeParam}`);
        const data = await res.json();

        if (active) {
          if (data.isActive && data.expiresAt) {
            const remaining = Math.max(0, Math.floor((new Date(data.expiresAt).getTime() - Date.now()) / 1000));
            setTimeLeft(remaining);
            if (expiresAtParam) {
              setSuccessMsg("OTP already sent to your email.");
            }
          } else {
            setTimeLeft(0);
          }
          setIsTimerReady(true);
        }
      } catch {
        if (active) {
          setTimeLeft(0);
          setIsTimerReady(true);
        }
      }
    }

    fetchTimer();
    return () => { active = false; };
  }, [emailParam, typeParam, expiresAtParam]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const {
    register,
    handleSubmit,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: '',
      password: '',
    }
  });

  // Required if the user lands here without an email parameter
  useEffect(() => {
    if (!emailParam) {
      router.push(typeParam === 'signup' ? '/signup' : '/forgotPassword');
    }
  }, [emailParam, router, typeParam]);

  const handleResendCode = async () => {
    if (!emailParam || timeLeft > 0) return;
    setServerError('');
    setSuccessMsg('');
    setIsResending(true);

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailParam, type: typeParam }),
      });

      const data = await res.json();

      if (res.status === 429 && data.expiresAt) {
        // Sync timer with existing expiration from server
        const remaining = Math.max(0, Math.floor((new Date(data.expiresAt).getTime() - Date.now()) / 1000));
        setTimeLeft(remaining);
        setServerError(data.message || 'OTP already sent.');
        return;
      }

      if (!res.ok) {
        setServerError(data.message || 'Failed to resend code.');
      } else {
        setSuccessMsg('A new verification code has been sent.');
        setTimeLeft(300); // Reset timer to 5 minutes
      }
    } catch (err) {
      setServerError('An unexpected error occurred.');
    } finally {
      setIsResending(false);
    }
  };

  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  const updateOtpValue = (newOtp: string[]) => {
    setOtp(newOtp);
    const code = newOtp.join('');
    setValue('otp', code, { shouldValidate: true });
  };

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) return; // Prevention for multiple chars

    // Only allow numbers
    if (value && !/^[0-9]$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    updateOtpValue(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    // Basic keys that should work regardless
    const functionalKeys = ['Tab', 'Enter', 'ArrowLeft', 'ArrowRight', 'Delete'];
    if (functionalKeys.includes(e.key)) return;

    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        inputRefs[index - 1].current?.focus();
      }
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6).split('');
    const newOtp = [...otp];

    pasteData.forEach((char, index) => {
      if (index < 6) {
        newOtp[index] = char;
      }
    });

    updateOtpValue(newOtp);
    const nextIndex = Math.min(pasteData.length, 5);
    inputRefs[nextIndex].current?.focus();
  };

  const onSubmit = async (values: OtpFormValues) => {
    if (typeParam === 'reset' && !values.password) {
      setServerError("Please enter a new password.");
      return;
    }

    setServerError('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailParam,
          otp: values.otp,
          password: values.password,
          type: typeParam
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setServerError(data.message || "Verification failed.");
        setIsLoading(false);
        return;
      }

      // Success! Redirect to appropriate location
      if (typeParam === 'email-change') {
        // Destroy current session to force login with new credentials
        await signOut({ redirect: false });
        router.push('/login?msg=email-updated-relogin');
      } else {
        router.push('/login?registered=true');
      }
    } catch (err) {
      setServerError("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  }

  const riskData = [
    { day: 'MON', h: '38%' }, { day: 'TUE', h: '55%' }, { day: 'WED', h: '32%' },
    { day: 'THU', h: '88%' }, { day: 'FRI', h: '65%' }, { day: 'SAT', h: '78%' }, { day: 'SUN', h: '48%' }
  ];

  return (
    <div className="min-h-screen bg-[#06080a] text-white font-sans antialiased flex flex-col overflow-x-hidden">

      {/* --- HEADER --- */}
      <nav className="flex items-center justify-between px-6 sm:px-12 py-6 sm:py-10 w-full max-w-[1500px] mx-auto">
        <Link href="/" className="flex items-center gap-2.5 cursor-pointer group transition-opacity hover:opacity-90">
          <Image
            src="/logo.svg"
            alt="Lumos Logo"
            width={100}
            height={20}
            className="object-contain"
          />
        </Link>
        <Button
          asChild
          variant="outline"
          className="rounded-2xl border-zinc-800/60 bg-[#161b22]/10 text-white hover:bg-zinc-800 hover:text-white text-[11px] sm:text-[16px] font-medium h-10 px-3 transition-all cursor-pointer"
        >
          {typeParam === 'email-change' ? (
            <Link href="/home-dashboard">
              <span className="text-[16px] text-white font-medium hidden sm:inline"><ArrowLeft className="w-4 h-4" stroke="white" /></span> Back to Dashboard
            </Link>
          ) : (
            <Link href="/login">
              <span className="text-[16px] text-white font-medium hidden sm:inline"><ArrowLeft className="w-4 h-4" stroke="white" /></span> Back to Login
            </Link>
          )}
        </Button>
      </nav>

      {/* --- MAIN --- */}
      <main className="flex-1 w-full max-w-[1500px] mx-auto px-6 sm:px-12 flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-12 lg:gap-16 pt-4 pb-16 sm:pb-24">

        {/* LEFT SECTION (Branding & Risk Analysis) */}
        <section className="flex-1 space-y-8 sm:space-y-14 text-center lg:text-left">
          <div className="space-y-4 sm:space-y-6">
            <h1 className="text-[42px] sm:text-[64px] leading-[1.1] lg:leading-[0.95] font-bold tracking-tight text-white">
              {typeParam === 'signup' ? 'Verify Account.' : 'Secure Recovery.'}<br />
              <span className="text-[#FFFFFF] opacity-70">
                {typeParam === 'signup' ? 'Complete Signup.' : 'Reset Your Password.'}
              </span>
            </h1>
            <p className="max-w-[475px] mx-auto lg:mx-0 text-[#8b949e] text-[18px] sm:text-[18px] leading-relaxed font-normal">
              {typeParam === 'signup'
                ? "Enter the 6-digit verification code we've sent to your email to activate your account and access your dashboard."
                : "We'll send you a secure verification code to reset your password. Your account security is our top priority."}
            </p>
          </div>

          {/* Hidden on Mobile for focus, shown on SM+ */}
          <div className="hidden sm:block w-full max-w-[420px] mx-auto lg:mx-0 bg-white/3 border border-white/8 rounded-xl p-8 sm:p-9 shadow-2xl">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] font-bold text-white/40 uppercase">Portfolio Risk Analysis</span>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#23c55e]"></span>
                <span className="text-[12px] font-normal text-[#23c55e]">Live Updates</span>
              </div>
            </div>
            <h3 className="text-xl sm:text-[20px] font-semibold mb-8 sm:mb-12">Low Risk Status</h3>
            <div className="flex items-end justify-between h-[100px] sm:h-[110px] gap-2.5 sm:gap-3.5 px-1">
              {riskData.map((bar, i) => (
                <div key={i} className="flex flex-col items-center gap-3 sm:gap-4 flex-1 h-full justify-end">
                  <div className="w-full bg-[#3b82f6] rounded-[5px] sm:rounded-[7px]" style={{ height: bar.h }}></div>
                  <span className="text-[9px] sm:text-[11px] text-zinc-600 font-bold tracking-tight">{bar.day}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT SECTION (Verification Form) */}
        <section className="w-full max-w-[448px]">
          <div className="bg-white/4 border border-white/10 rounded-xl p-8 shadow-2xl">
            <div className="mb-8 text-left">
              <h2 className="text-[18px] sm:text-[24px] font-semibold text-white mb-2 tracking-tight">Verify Code</h2>
              <p className="text-white/50 text-[14px] font-normal leading-relaxed">
                We've sent a 6-digit code to <br className="sm:hidden" />
                <span className="text-white/50 font-bold break-all">{emailParam || "your email address"}</span>
              </p>
            </div>

            {serverError && (
              <div className="mb-6 flex items-center justify-center gap-3 p-3.5 bg-red-500/10 border border-red-500/50 rounded-xl text-red-500 text-[14px] font-medium transition-all animate-in fade-in slide-in-from-top-2 duration-300">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <div className="text-center leading-snug">
                  {serverError}
                </div>
              </div>
            )}

            {successMsg && (
              <div className="mb-6 flex items-center justify-center gap-3 p-3.5 bg-green-500/10 border border-green-500/50 rounded-xl text-green-500 text-[14px] font-medium transition-all animate-in fade-in slide-in-from-top-2 duration-300">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <div className="text-center leading-snug">
                  {successMsg}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 sm:space-y-10">
              <div className="space-y-6">

                {/* OTP Input Group */}
                <div className="space-y-4" onPaste={handlePaste}>
                  <label className="block text-center text-[12px] font-medium text-white/60 uppercase">
                    Enter Verification Code
                  </label>

                  <div className="flex justify-center items-center gap-2 sm:gap-2">
                    {[0, 1, 2, 3, 4, 5].map((idx) => (
                      <input
                        key={idx}
                        ref={inputRefs[idx]}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={otp[idx]}
                        onChange={(e) => handleChange(idx, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(idx, e)}
                        className="w-10 h-12 sm:w-12 sm:h-14 bg-[#1a1d23] border border-zinc-800 text-center text-base sm:text-lg font-bold text-white rounded-3xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all px-0"
                      />
                    ))}
                  </div>
                  {errors.otp && <div className="ml-4 text-[10px] text-red-500 font-bold uppercase tracking-tight text-center">{errors.otp.message}</div>}
                </div>

                {/* New Password Input - Hidden for signup & email-change */}
                {typeParam === 'reset' && (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center ml-1">
                      <label className="text-[10px] sm:text-[12px] font-medium text-white/60 tracking-widest uppercase">New Password</label>
                    </div>
                    <div className="relative group">
                      <input
                        {...register("password")}
                        type={showPassword ? "text" : "password"}
                        maxLength={128}
                        placeholder="••••••••"
                        autoComplete='off'
                        className={`w-full bg-white/4 border ${errors.password ? 'border-red-500/50' : 'border-zinc-800/80'} rounded-3xl py-3.5 sm:py-3 px-6 sm:px-8 text-[14px] sm:text-[15px] text-white placeholder:text-white/50 focus:outline-none focus:border-blue-500/50 transition-all`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-white/50 hover:text-zinc-500 transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {errors.password && <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight">{errors.password.message}</div>}
                  </div>
                )}

              </div>

              <div className="space-y-6">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full cursor-pointer bg-[#3b82f6] hover:bg-[#2563eb] text-white font-semibold h-12 rounded-3xl active:scale-[0.97] transition-all text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : (typeParam === 'signup' ? "Verify & Create Account" : typeParam === 'email-change' ? "Verify Email Change" : "Verify & Reset Password")}
                </Button>

                <div className="text-center space-y-6">
                  <div className="space-y-4">
                    <div className="flex flex-col items-center gap-2">
                      <p className="text-[12px] sm:text-[14px] text-zinc-600 font-normal">Didn't receive the code?</p>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={isResending || timeLeft > 0}
                          onClick={handleResendCode}
                          className="text-[#3b82f6] text-[12px] sm:text-[14px] font-semibold hover:text-blue-400 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isResending ? "Resending..." : (timeLeft > 0 ? "Resend Code" : "Resend Code")}
                        </button>
                        {/* <span className="w-1.5 h-1.5 rounded-full bg-white/10" /> */}
                        <span className={`text-[12px] font-normal  ${timeLeft < 30 && isTimerReady ? 'text-red-500' : 'text-white/50'}`}>
                          {!isTimerReady ? <Loader2 className="w-3 h-3 animate-spin inline" /> : (timeLeft > 0 ? `OTP expired in: ${formatTime(timeLeft)}` : 'OTP Expired')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-[12px] sm:text-[14px] text-zinc-500 font-normal pt-2 border-t border-zinc-800/50">
                    Remember your password? <Link href="/login" className="text-[#3b82f6] text-base font-semibold hover:underline ml-1.5">Login</Link>
                  </p>
                </div>
              </div>
            </form>
          </div>
        </section>
      </main>

      <footer className="py-8 sm:py-12 border-t border-zinc-900/30 w-full mt-auto">
        <p className="text-center text-[9px] sm:text-[12px] text-[#FFFFFF] opacity-30 font-normal uppercase px-4">
          © 2026 LUMOS TECHNOLOGIES. ALL RIGHTS RESERVED.
        </p>
      </footer>
    </div>
  );
}

function OtpVerificationPageFallback() {
  return (
    <div className="mx-auto flex min-h-screen items-center justify-center bg-[#06080a] text-white">
      <Loader2 className="h-8 w-8 animate-spin text-white/40" aria-hidden />
    </div>
  );
}

export default function OtpVerificationPage() {
  return (
    <Suspense fallback={<OtpVerificationPageFallback />}>
      <OtpVerificationPageContent />
    </Suspense>
  );
}