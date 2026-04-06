'use client'

import { useState } from 'react';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, AtSign, Eye, EyeOff, Loader2, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

import { Button } from "@/components/ui/button";

const signupSchema = z.object({
  name: z.string()
    .min(3, "Username must be at least 3 characters.")
    .max(30, "Username must be at most 30 characters.")
    .regex(/^\S*$/, "Username cannot contain spaces.")
    .regex(/^[A-Za-z0-9_\-]+$/, "Only letters, numbers, underscores, and hyphens are allowed.")
    .regex(/[A-Za-z]/, "Username must contain at least one alphabet character."),
  email: z.string()
    .email("Please enter a valid email address.")
    .max(254, "Email address is too long.")
    .regex(/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+$/, "Please enter a valid email address with a proper domain."),
  password: z.string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be at most 128 characters.")
    .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
    .regex(/[a-z]/, "Password must include at least one lowercase letter.")
    .regex(/[0-9]/, "Password must include at least one number.")
    .regex(/[^A-Za-z0-9]/, "Password must include at least one special character.")
    .regex(/^\S*$/, "Password cannot contain spaces."),
  confirmPassword: z.string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be at most 128 characters."),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});

type SignupFormValues = z.infer<typeof signupSchema>;

const LumosSignUpPage = () => {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    }
  });

  const riskData = [
    { day: 'MON', h: '35%' }, { day: 'TUE', h: '45%' }, { day: 'WED', h: '30%' },
    { day: 'THU', h: '75%' }, { day: 'FRI', h: '55%' }, { day: 'SAT', h: '65%' }, { day: 'SUN', h: '40%' }
  ];

  const onSubmit = async (values: SignupFormValues) => {
    setServerError('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/signup', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          password: values.password
        })
      });

      const data = await res.json();

      if (res.status === 429 && data.expiresAt) {
        // Redircet and sync the timer if OTP is already sent
        router.push(`/otp-verfication?email=${encodeURIComponent(values.email)}&type=signup&expiresAt=${encodeURIComponent(data.expiresAt)}`);
        return;
      }

      if (!res.ok) {
        setServerError(data.message || "Something went wrong during signup.");
        setIsLoading(false);
        return;
      }

      router.push(`/otp-verfication?email=${encodeURIComponent(values.email)}&type=signup`);
    } catch (err) {
      setServerError("An unexpected error occurred. Please try again later.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#06080a] text-white font-sans antialiased flex flex-col overflow-x-hidden">

      {/* --- HEADER --- */}
      <nav className="h-24 sm:h-32 flex items-center justify-between px-6 sm:px-12 w-full max-w-[1500px] mx-auto shrink-0">
        <Link href="/" className="flex items-center gap-2.5 cursor-pointer group transition-opacity hover:opacity-90">
          <Image
            src="/logo.svg"
            alt="Lumos Logo"
            width={100}
            height={20}
            className="object-contain"
          />
        </Link>


        {/* BACK BUTTON: Navigates to Login */}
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

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 w-full max-w-[1500px] mx-auto px-6 sm:px-12 flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-16 lg:gap-8 pb-16 lg:pb-0">

        {/* LEFT SECTION */}
        <section className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left space-y-10 sm:space-y-14">
          <div className="space-y-6">
            <h1 className="text-[44px] text-white sm:text-[64px] leading-[1] font-bold tracking-tight">
              Start Your Journey.<br />
              <span className="text-[#FFFFFF] opacity-70">Join LUMOS Today.</span>
            </h1>
            <p className="max-w-[475px] mx-auto lg:mx-0 text-[#8b949e] text-[18px]  font-normal">
              Experience institutional-grade portfolio management with AI-powered insights. Get started in minutes with enterprise-level security and real-time analytics.
            </p>
          </div>

          {/* RISK CARD */}
          <div className="hidden md:block w-full max-w-[420px] bg-white/4 border border-white/8 rounded-xl p-9 shadow-2xl">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[12px] font-normal text-white/40 uppercase">Portfolio Risk Analysis</span>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#23c55e]"></span>
                <span className="text-[12px] font-normal text-[#23c55e] tracking-tight">Live Updates</span>
              </div>
            </div>
            <h3 className="text-[20px] font-semibold mb-10 text-left">Low Risk Status</h3>
            <div className="flex items-end justify-between h-[100px] gap-3 px-1">
              {riskData.map((bar, i) => (
                <div key={i} className="flex flex-col items-center gap-4 flex-1 h-full justify-end">
                  <div className="w-full bg-[#3b82f6] rounded-[6px] transition-all hover:bg-blue-400" style={{ height: bar.h }}></div>
                  <span className="text-[10px] text-zinc-600 font-bold">{bar.day}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT SECTION: SIGNUP FORM */}
        <section className="w-full max-w-[448px] shrink-0">
          <div className="bg-white/4 border border-zinc-800/60 rounded-xl p-8 sm:p-12 shadow-2xl">
            <div className="mb-10 text-left">
              <h2 className="text-[18px] sm:text-[24px] font-semibold text-white mb-2 tracking-tight">Create Account</h2>
              <p className="text-zinc-500 text-[14px] font-normal">Get started with your LUMOS portfolio dashboard.</p>
            </div>

            {serverError && (
              <div className="mb-6 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-500 text-sm font-medium text-center">
                {serverError}
              </div>
            )}

            <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[12px] font-medium text-white/60 tracking-widest uppercase ml-1">Username</label>
                  <div className="relative">
                    <input
                      {...register("name")}
                      type="text"
                      maxLength={30}
                      autoComplete="off"
                      placeholder="Enter your username"
                      className={`w-full mt-1 bg-white/4 border ${errors.name ? 'border-red-500/50' : 'border-zinc-800/80'} rounded-3xl pl-4 pr-10 py-3 text-[14px] font-normal text-white placeholder:text-white/50 focus:outline-none focus:border-blue-500/50 transition-all`}
                    />
                    <User className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50 group-focus-within:text-blue-500/70 transition-colors" />
                  </div>
                  {errors.name && <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight">{errors.name.message}</div>}
                </div>

                <div className="space-y-2">
                  <label className="text-[12px] font-medium text-white/60 tracking-widest uppercase ml-1">Email Address</label>
                  <div className="relative">
                    <input
                      {...register("email")}
                      type="email"
                      maxLength={254}
                      autoComplete="off"
                      placeholder="name@company.com"
                      className={`w-full mt-1 bg-white/4 border ${errors.email ? 'border-red-500/50' : 'border-zinc-800/80'} rounded-3xl pl-4 pr-10 py-3 text-[14px] font-normal text-white placeholder:text-white/50 focus:outline-none focus:border-blue-500/50 transition-all`}
                    />
                    <AtSign className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50 group-focus-within:text-blue-500/70 transition-colors" />
                  </div>
                  {errors.email && <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight">{errors.email.message}</div>}
                </div>

                <div className="space-y-2">
                  <label className="text-[12px] font-medium text-white/60 tracking-widest uppercase ml-1">Password</label>
                  <div className="relative">
                    <input
                      {...register("password")}
                      type={showPassword ? "text" : "password"}
                      maxLength={128}
                      placeholder="••••••••"
                      autoComplete='off'
                      className={`w-full mt-1 bg-white/4 border ${errors.password ? 'border-red-500/50' : 'border-zinc-800/80'} rounded-3xl pl-4 pr-10 py-3 text-[14px] font-normal text-white placeholder:text-white/50 focus:outline-none focus:border-blue-500/50 transition-all`}
                    />
                    {showPassword ? (
                      <EyeOff
                        onClick={() => setShowPassword(false)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50 cursor-pointer hover:text-zinc-500 transition-colors"
                      />
                    ) : (
                      <Eye
                        onClick={() => setShowPassword(true)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50 cursor-pointer hover:text-zinc-500 transition-colors"
                      />
                    )}
                  </div>
                  {errors.password && <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight">{errors.password.message}</div>}
                </div>
                <div className="space-y-2">
                  <label className="text-[12px] font-medium text-white/60 tracking-widest uppercase ml-1">CONFIRM PASSWORD</label>
                  <div className="relative">
                    <input
                      {...register("confirmPassword")}
                      type={showConfirmPassword ? "text" : "password"}
                      maxLength={128}
                      placeholder="••••••••"
                      autoComplete='off'
                      className={`w-full mt-1 bg-white/4 border ${errors.confirmPassword ? 'border-red-500/50' : 'border-zinc-800/80'} rounded-3xl pl-4 pr-10 py-3 text-[14px] font-normal text-white placeholder:text-white/50 focus:outline-none focus:border-blue-500/50 transition-all`}
                    />
                    {showConfirmPassword ? (
                      <EyeOff
                        onClick={() => setShowConfirmPassword(false)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50 cursor-pointer hover:text-zinc-500 transition-colors"
                      />
                    ) : (
                      <Eye
                        onClick={() => setShowConfirmPassword(true)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50 cursor-pointer hover:text-zinc-500 transition-colors"
                      />
                    )}
                  </div>
                  {errors.confirmPassword && <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight">{errors.confirmPassword.message}</div>}
                </div>
              </div>

              <div className="pt-6 space-y-4">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="cursor-pointer w-full bg-[#3b82f6] hover:bg-blue-600 text-[16px] text-white font-semibold h-12 rounded-3xl shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Sign Up"}
                </Button>

                {/* <div className="relative flex items-center justify-center py-2">
                  <div className="flex-grow border-t border-zinc-800/50"></div>
                  <span className="px-2 text-[12px] text-white/30 font-normal uppercase tracking-widest">
                    OR CONTINUE WITH
                  </span>
                  <div className="flex-grow border-t border-zinc-800/50"></div>
                </div> */}
                {/* <Button
                  type="button"
                  variant="outline"
                  onClick={() => signIn("google", { callbackUrl: "/home-dashboard" })}
                  className="w-full border-zinc-800 bg-white/5 hover:bg-zinc-800/80 text-[#FFFFFF] hover:text-white font-medium h-12 text-[16px] rounded-3xl flex items-center justify-center gap-3 transition-all shadow-[0_4px_12px_rgba(0,0,0,0.4)] cursor-pointer"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                  Google
                </Button> */}
              </div>
            </form>

            <p className="mt-8 text-center text-sm text-zinc-500 font-medium">
              Already have an account? <Link href="/login" className="text-[#3b82f6] font-bold hover:underline ml-1">Login</Link>
            </p>
          </div>
        </section>
      </main>

      {/* --- FOOTER --- */}
      <footer className="py-8 sm:py-12 border-t border-zinc-900/30">
        <p className="text-center text-[9px] sm:text-[12px] text-[#FFFFFF] opacity-30 font-normal uppercase px-4">
          © 2026 LUMOS TECHNOLOGIES. ALL RIGHTS RESERVED.
        </p>
      </footer>
    </div>
  );
};

export default LumosSignUpPage;