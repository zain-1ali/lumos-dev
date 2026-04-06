'use client'

import { Suspense, useEffect, useState } from 'react';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, AtSign, CheckCircle2, Eye, EyeOff, Loader2, } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

import { Button } from "@/components/ui/button";

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+$/;
const USERNAME_REGEX = /^[A-Za-z0-9_\-]+$/;

const loginSchema = z.object({
  email: z.string()
    .min(3, "Username or Email must be at least 3 characters.")
    .max(254, "Entry is too long.")
    .regex(/^\S*$/, "Username or Email cannot contain spaces.")
    .refine(val => {
      if (val.includes('@')) {
        return EMAIL_REGEX.test(val);
      }
      return USERNAME_REGEX.test(val) && /[A-Za-z]/.test(val);
    }, "Please enter a valid email address or registered username."),
  password: z.string()
    .min(8, "")
    .max(128, "Password must be at most 128 characters.")
    .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
    .regex(/[a-z]/, "Password must include at least one lowercase letter.")
    .regex(/[0-9]/, "Password must include at least one number.")
    .regex(/[^A-Za-z0-9]/, "Password must include at least one special character.")
    .regex(/^\S*$/, "Password cannot contain spaces."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Form State
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
    }
  });

  useEffect(() => {
    // Check if user just registered successfully
    if (searchParams.get('registered') === 'true') {
      setSuccessMsg("Account created successfully. You can now log in.");
    }
  }, [searchParams]);

  const riskData = [
    { day: 'MON', h: '42%' }, { day: 'TUE', h: '58%' }, { day: 'WED', h: '35%' },
    { day: 'THU', h: '92%' }, { day: 'FRI', h: '68%' }, { day: 'SAT', h: '82%' }, { day: 'SUN', h: '54%' }
  ];

  const onSubmit = async (values: LoginFormValues) => {
    setServerError('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      const res = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false
      });

      if (res?.error) {
        setServerError("Invalid email or password.");
        setIsLoading(false);
      } else if (res?.ok) {
        router.push('/home-dashboard');
      }
    } catch (err) {
      setServerError("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto bg-[#06080a] text-white font-sans antialiased flex flex-col overflow-x-hidden min-h-screen">

      {/* --- HEADER --- */}
      <nav className="flex items-center justify-between px-6 sm:px-12 py-6 sm:py-10 w-full max-w-[1440px] mx-auto">
        <Link href="/" className="flex items-center gap-2.5 cursor-pointer group">
          <Image
            src="/logo.svg"
            alt="Lumos Logo"
            width={100}
            height={20}
            className="object-contain"
          />
        </Link>

        {/* BACK BUTTON: Navigates to Home */}
        <Button
          asChild
          variant="outline"
          className="rounded-2xl border-zinc-800/60 bg-[#161b22]/10 text-white hover:bg-zinc-800 hover:text-white text-[11px] sm:text-[16px] font-medium h-10 px-3 transition-all"
        >
          <Link href="/">
            <span className="text-[16px] text-white font-medium hidden sm:inline"><ArrowLeft className="w-4 h-4" stroke="white" /></span> Back to Home
          </Link>
        </Button>
      </nav>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 w-full max-w-[1500px] mx-auto px-6 sm:px-12 flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-12 lg:gap-16 pt-6 pb-16 sm:pb-24">

        {/* LEFT SECTION */}
        <section className="flex-1 space-y-10 sm:space-y-14 w-full text-center lg:text-left">
          <div className="space-y-4 sm:space-y-6">
            <h1 className="text-[48px] sm:text-[64px] leading-[1] sm:leading-[0.95] font-bold tracking-tight text-[#FFFFFF]">
              Secure. Intelligent.<br />
              <span className="text-[#FFFFFF] opacity-70">Institutional Grade.</span>
            </h1>
            <p className="max-w-[475px] mx-auto lg:mx-0 text-[#FFFFFF]/50 text-[16px] sm:text-[18px] leading-relaxed font-normal">
              LUMOS protects your portfolio data with enterprise-level encryption and AI-powered safeguards. Monitor risk in real-time with our advanced diagnostic engine.
            </p>
          </div>

          {/* PORTFOLIO RISK ANALYSIS CARD */}
          <div className="hidden sm:block w-full max-w-[420px] mx-auto lg:mx-0 bg-white/4 border border-white/8 rounded-xl p-6 sm:p-9 shadow-2xl">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[12px] font-normal text-white/40 uppercase">Portfolio Risk Analysis</span>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#23c55e]"></span>
                <span className="text-[12px] font-normal text-[#23c55e] tracking-tight">Live Updates</span>
              </div>
            </div>
            <h3 className="text-xl sm:text-[20px] font-semibold mb-8 sm:mb-12 text-left">Low Risk Status</h3>
            <div className="flex items-end justify-between h-[80px] sm:h-[110px] gap-2 sm:gap-3.5 px-1">
              {riskData.map((bar, i) => (
                <div key={i} className="flex flex-col items-center gap-3 sm:gap-4 flex-1 h-full justify-end">
                  <div className="w-full bg-[#3b82f6] rounded-[4px] sm:rounded-[7px] transition-all duration-500 hover:bg-[#60a5fa]" style={{ height: bar.h }}></div>
                  <span className="text-[9px] sm:text-[11px] text-zinc-600 font-bold">{bar.day}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT SECTION: LOGIN FORM */}
        <section className="w-full max-w-[448px]">
          <div className="bg-white/4 border border-white/10 rounded-xl p-8 sm:p-12 shadow-2xl">
            <div className="mb-8 sm:mb-12 text-left">
              <h2 className="text-[18px] sm:text-[24px] font-semibold text-white mb-2 tracking-tight">Welcome Back</h2>
              <p className="text-zinc-500 text-[14px] font-normal tracking-tight">Access your portfolio dashboard and AI tools.</p>
            </div>

            {serverError && (
              <div className="mb-6 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-500 text-sm font-medium text-center">
                {serverError}
              </div>
            )}

            {successMsg && (
              <div className="mb-6 flex items-center justify-center gap-3 p-3.5 bg-green-500/10 border border-green-500/50 rounded-xl text-green-500 text-[14px] font-medium transition-all animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <div className="text-center leading-snug">
                    {successMsg}
                  </div>
                </div>
              </div>
            )}

            {/* FORM HANDLING LOGIN */}
            <form className="space-y-6 sm:space-y-8" onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-4 sm:space-y-5">
                <div className="space-y-2.5">
                  <label className="text-[12px] font-medium text-white/60 tracking-widest uppercase ml-1">Username or Email</label>
                  <div className="relative group mt-2">
                    <input
                      {...register("email")}
                      type="text"
                      maxLength={50}
                      autoComplete="off"
                      placeholder="name@company.com"
                      className={`w-full bg-white/4 border ${errors.email ? 'border-red-500/50' : 'border-zinc-800/80'} rounded-3xl py-3.5 sm:py-3 pl-4 pr-10 text-[14px] font-normal text-white placeholder:text-white/50 focus:outline-none focus:border-blue-500/50 transition-all`}
                    />
                    <AtSign className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50 group-focus-within:text-blue-500/70 transition-colors" />
                  </div>
                  {errors.email && <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight">{errors.email.message}</div>}
                </div>

                <div className="space-y-2.5">
                  <label className="text-[12px] font-medium text-white/60 tracking-widest uppercase ml-1">Password</label>
                  <div className="relative group mt-2">
                    <input
                      {...register("password")}
                      type={showPassword ? "text" : "password"}
                      maxLength={128}
                      placeholder="••••••••"
                      autoComplete='off'
                      className={`w-full bg-white/4 border ${errors.password ? 'border-red-500/50' : 'border-zinc-800/80'} rounded-3xl py-3.5 sm:py-3 pl-4 pr-10 text-[14px] font-normal text-white placeholder:text-white/50 focus:outline-none focus:border-blue-500/50 transition-all`}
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
              </div>

              <div className="flex justify-end pr-2">
                <Link href="/forgotPassword" className="text-[12px] sm:text-[16px] font-semibold text-[#3B82F6] hover:text-blue-400 transition-colors">Forgot Password?</Link>
              </div>

              <div className="space-y-4">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#3b82f6] hover:bg-[#2563eb] text-white font-semibold h-12 rounded-3xl active:scale-[0.97] transition-all shadow-lg shadow-blue-500/20 text-[15px] sm:text-[16px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Login"}
                </Button>

                {/* <div className="relative py-2 flex items-center justify-center">
                  <div className="flex-grow border-t border-zinc-800/50"></div>
                  <span className="px-2 text-[12px] text-white/30 font-normal uppercase tracking-widest">
                    OR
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

            <p className="mt-4 sm:mt-6 text-center text-[14px] text-zinc-500 font-medium">
              Don't have an account? <Link href="/signup" className="text-[#3b82f6] font-semibold hover:underline ml-1 text-[16px]">Sign Up</Link>
            </p>
          </div>
        </section>
      </main>

      {/* --- FOOTER --- */}
      <footer className="py-8 sm:py-12 border-t border-zinc-900/30 w-full mt-auto">
        <p className="text-center text-[9px] sm:text-[12px] text-[#FFFFFF] opacity-30 font-normal uppercase px-4">
          © 2026 LUMOS TECHNOLOGIES. ALL RIGHTS RESERVED.
        </p>
      </footer>
    </div>
  );
}

function LoginPageFallback() {
  return (
    <div className="mx-auto flex min-h-screen items-center justify-center bg-[#06080a] text-white">
      <Loader2 className="h-8 w-8 animate-spin text-white/40" aria-hidden />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginPageFallback />}>
      <LoginPageContent />
    </Suspense>
  );
}