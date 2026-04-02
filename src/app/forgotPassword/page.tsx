'use client'
import { useState } from 'react';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, AtSign, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

import { Button } from "@/components/ui/button";

const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

const LumosForgotPasswordPage = () => {
  const router = useRouter();

  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    }
  });

  const riskData = [
    { day: 'MON', h: '38%' }, { day: 'TUE', h: '55%' }, { day: 'WED', h: '32%' },
    { day: 'THU', h: '88%' }, { day: 'FRI', h: '65%' }, { day: 'SAT', h: '78%' }, { day: 'SUN', h: '48%' }
  ];

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setServerError('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.email })
      });

      const data = await res.json();

      if (!res.ok) {
        setServerError(data.message || "Failed to send verification code.");
        setIsLoading(false);
        return;
      }

      // Success! Pass email to the OTP page via query params so they don't have to re-type it
      router.push(`/otp-verfication?email=${encodeURIComponent(values.email)}`);
    } catch (err) {
      setServerError("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#06080a] text-white font-sans antialiased flex flex-col overflow-x-hidden">

      {/* --- HEADER: Optimized for all widths --- */}
      <nav className="h-20 sm:h-32 flex items-center justify-between px-6 md:px-12 w-full max-w-[1500px] mx-auto shrink-0">
        <Link href="/" className="flex items-center gap-2.5 cursor-pointer group">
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
          className="rounded-2xl border-zinc-800/60 bg-[#161b22]/10 text-white hover:bg-zinc-800 hover:text-white text-[11px] sm:text-[16px] font-medium h-10 px-3 transition-all"
        >
          <Link href="/login">
            <span className="text-[16px] text-white font-medium hidden sm:inline"><ArrowLeft className="w-4 h-4" stroke="white" /></span> Back to Login
          </Link>
        </Button>
      </nav>

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-6 md:px-12 flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-12 xl:gap-24 pb-12 lg:pb-0">

        {/* LEFT SECTION: Branding & Insights */}
        <section className="w-full lg:w-[55%] flex flex-col items-center lg:items-start text-center lg:text-left space-y-8 md:space-y-12">
          <div className="space-y-4 sm:space-y-6">
            <h1 className="text-[40px] md:text-[64px] leading-[1.1] xl:leading-[0.95] font-bold tracking-tight">
              Secure Recovery.<br />
              <span className="text-[#FFFFFF] opacity-70">Reset Your Password.</span>
            </h1>
            <p className="max-w-[475px] mx-auto lg:mx-0 text-white/50 text-sm sm:text-[18px] leading-relaxed font-normal">
              We'll send you a secure verification code to reset your password. Your account security is our top priority with multi-factor authentication.
            </p>
          </div>

          {/* RISK WIDGET: Hidden on small mobiles, becomes a compact dashboard on tablets */}
          <div className="hidden sm:block w-full max-w-[420px] bg-white/4 border border-zinc-800/50 rounded-xl p-7 md:p-9 shadow-2xl">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[12px] font-normal text-white/40 uppercase">Portfolio Risk Analysis</span>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#23c55e] "></span>
                {/* // animate-pulse */}
                <span className="text-[12px] font-normal text-[#23c55e]">Live Updates</span>
              </div>
            </div>
            <h3 className="text-xl md:text-[20px] font-semibold mb-8 md:mb-10 text-left">Low Risk Status</h3>
            <div className="flex items-end justify-between h-[80px] md:h-[110px] gap-2 md:gap-3 px-1">
              {riskData.map((bar, i) => (
                <div key={i} className="flex flex-col items-center gap-3 md:gap-4 flex-1 h-full justify-end">
                  <div className="w-full bg-[#3b82f6] rounded-[5px] transition-all hover:bg-blue-400" style={{ height: bar.h }}></div>
                  <span className="text-[9px] md:text-[10px] text-zinc-600 font-bold">{bar.day}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT SECTION: Form Card */}
        <section className="w-full max-w-[448px] lg:shrink-0">
          <div className="bg-white/4 border border-white/10 rounded-xl p-7 md:p-12 shadow-2xl">
            <div className="mb-8 md:mb-10 text-left">
              <h2 className="text-[18px] md:text-[24px] font-semibold text-white mb-2 tracking-tight">Forgot Password?</h2>
              <p className="text-zinc-500 text-xs md:text-sm font-normal">Enter your email to receive a verification code.</p>
            </div>

            {serverError && (
              <div className="mb-6 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-500 text-sm font-medium text-center">
                {serverError}
              </div>
            )}

            <form className="space-y-6 md:space-y-8" onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-2">
                <label className="text-[12px] font-medium text-white/60 uppercase ml-1">Email Address</label>
                <div className="relative group mt-1">
                  <input
                    {...register("email")}
                    type="email"
                    maxLength={50}
                    placeholder="name@company.com"
                    autoComplete='off'
                    className={`w-full mt-1 h-10 sm:h-12 bg-white/4 border ${errors.email ? 'border-red-500/50' : 'border-white/10'} rounded-3xl pl-4 pr-10 text-[14px] font-normal text-white placeholder:text-white/50 focus:outline-none focus:border-blue-500/50 transition-all`}
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                    <AtSign className="w-4 h-4 text-white/50 group-focus-within:text-blue-500/70 transition-colors" />
                  </div>
                </div>
                {errors.email && <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight">{errors.email.message}</div>}
              </div>

              <div className="space-y-5 md:space-y-6">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#3b82f6] hover:bg-blue-600 text-white font-semibold h-10 sm:h-12 rounded-3xl shadow-lg shadow-[#3B82F6]/30 active:scale-[0.98] transition-all text-sm sm:text-[16px] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Send Verification Code"}
                </Button>

                <div className="text-center">
                  <p className="text-[14px] text-zinc-500 font-normal">
                    Remember your password?
                    <Link href="/login" className="text-[#3b82f6] font-semibold hover:underline ml-1.5 text-[16px]">Login</Link>
                  </p>
                </div>
              </div>
            </form>
          </div>
        </section>
      </main>

      {/* --- FOOTER: Responsive Spacing --- */}
      <footer className="py-8 sm:py-12 border-t border-zinc-900/30 w-full mt-auto">
        <p className="text-center text-[9px] sm:text-[12px] text-[#FFFFFF] opacity-30 font-normal uppercase px-4">
          © 2026 LUMOS TECHNOLOGIES. ALL RIGHTS RESERVED.
        </p>
      </footer>
    </div>
  );
};

export default LumosForgotPasswordPage;