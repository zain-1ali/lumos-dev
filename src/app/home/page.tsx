"use client"

import { useEffect, useState } from "react";

import Image from "next/image";
import Link from "next/link"

import { ArrowRight, BarChart3, Bot, CheckCircle2, DollarSign, Github, Linkedin, Send, Shield, Target, TrendingUp, Twitter, Zap } from 'lucide-react';
import { signOut, useSession } from "next-auth/react";

import { Button } from "@/components/ui/button"

const features = [
    {
        title: "Target Allocation",
        description: "Set and track target allocations with inline editing and real-time updates.",
        icon: <Target className="h-5 w-5 text-[#1D546D]" strokeWidth={1.5} />,
        borderColor: "border-blue-500/10",
        bgColor: "bg-blue-400/[0.03]",
    },
    {
        title: "Visual Analytics",
        description: "Interactive donut charts and risk gauges for instant portfolio insights.",
        icon: <BarChart3 className="h-5 w-5 text-sky-400" strokeWidth={1.5} />,
        borderColor: "border-blue-500/20",
        bgColor: "bg-blue-500/10",
    },
    {
        title: "Auto Rebalancing",
        description: "Intelligent trade calculations to maintain your optimal asset distribution.",
        icon: <TrendingUp className="h-5 w-5 text-green-400" strokeWidth={1.5} />,
        borderColor: "border-green-500/20",
        bgColor: "bg-green-500/10",
    },
    {
        title: "Risk Management",
        description: "Real-time risk scoring and monitoring to keep your portfolio in check.",
        icon: <Shield className="h-5 w-5 text-red-400" strokeWidth={1.5} />,
        borderColor: "border-red-500/20",
        bgColor: "bg-red-500/10",
    },
    {
        title: "Trade Execution",
        description: "Automated buy/sell recommendations with detailed transaction history.",
        icon: <DollarSign className="h-5 w-5 text-yellow-400" strokeWidth={1.5} />,
        borderColor: "border-yellow-500/20",
        bgColor: "bg-yellow-500/10",
    },
    {
        title: "AI Chat Assistant",
        description: "Get instant answers about your portfolio with our AI-powered chatbot.",
        icon: <Zap className="h-5 w-5 text-[#1D546D]" strokeWidth={1.5} />,
        borderColor: "border-sky-500/10",
        bgColor: "bg-sky-500/[0.03]",
    }
];

export default function LandingPage() {
    const [currentYear, setCurrentYear] = useState<number | null>(null);

    const { data: session } = useSession();

    useEffect(() => {
        // compute year only on client
        setCurrentYear(new Date().getFullYear());

        // Auto-logout if user visits home page while authenticated
        if (session) {
            signOut({ redirect: false });
        }
    }, [session]);

    return (
        <div className="bg-black text-white min-h-screen font-sans selection:bg-blue-500/30 overflow-x-hidden">
            {/* --- HEADER: Standardized Alignment --- */}
            <header className="w-full border-b border-white/10 bg-black/80 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-[1440px] mx-auto flex h-20 items-center justify-between px-3 lg:px-12">
                    <Link href="/" className="flex items-center gap-3 transition-opacity hover:opacity-90">
                        <Image
                            src="/logo.svg"
                            alt="Lumos Logo"
                            width={100}
                            height={20}
                            className="object-contain"
                        />
                    </Link>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <Button
                            asChild variant="ghost"
                            className="rounded-full px-3 py-3 sm:px-[22px] sm:py-[22px] text-sm sm:text-[16px] font-semibold text-zinc-100 bg-white/10 transition-all">
                            <Link href="/login">Login</Link>
                        </Button>
                        <Button asChild className="rounded-full bg-[#1e5d83] px-3 py-3 sm:px-[22px] sm:py-[22px] text-sm sm:text-[16px] font-semibold text-white hover:bg-[#2673a1] shadow-lg shadow-blue-900/20 border border-white/10">
                            <Link href="/signup">Sign Up</Link>
                        </Button>
                    </div>
                </div>
            </header>

            {/* --- HERO SECTION --- */}
            <section className="relative w-full overflow-hidden pt-16 lg:pt-20">
                <div className="max-w-[1440px] mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <div className="flex flex-col space-y-8 text-center lg:text-left items-center lg:items-start">
                        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-20 text-white">
                            Intelligent <br />
                            <span className="relative inline-block">
                                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[100%] bg-[#3B82F6]/20 blur-[20px] rounded-full" />
                                <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-br from-blue-400 to-sky-600">
                                    Portfolio
                                </span>
                            </span>
                            <br />
                            Rebalancing
                        </h1>
                        <p className="text-[#FFFFFF] opacity-60 text-sm sm:text-[18px] font-normal max-w-[494px]">
                            AI-powered portfolio management with real-time insights and automated rebalancing.
                        </p>
                        <Button asChild className="rounded-2xl bg-[#1e5d83] py-7 text-white font-semibold text-sm hover:bg-[#2673a1] transition-all group shadow-[0_20px_40px_-10px_rgba(30,93,131,0.5)]">
                            <Link href="/login">
                                <p className="ml-5">Get Started</p>
                                <ArrowRight className="ml-2 mr-5 h-5 w-5 transition-transform group-hover:translate-x-1" />
                            </Link>
                        </Button>
                    </div>

                    <div className="bg-[#0c0c0d] p-8 rounded-[20px] border border-white/5 w-full shadow-2xl">
                        {/* Header Section */}
                        <div className="mb-8">
                            <div className="flex items-baseline gap-2">
                                <h1 className="text-white text-[48px] font-extrabold">$1.24M</h1>
                                <div className="bg-[#22C55E]/15 px-2 py-0.5 rounded-full flex items-center gap-1">
                                    <TrendingUp className="h-5 w-5 text-green-400" /><span className="text-[#22C55E] text-[12px] font-bold">+ 12.5%</span>
                                </div>
                            </div>
                            <p className="text-[#FFFFFF] opacity-40 text-[14px] mt-1 font-normal">Total Portfolio Value</p>
                        </div>

                        {/* Donut Chart Section */}
                        <div className="relative flex justify-center py-4">
                            <div className="h-52 w-52 rounded-full flex items-center justify-center relative">
                                <div
                                    className="absolute inset-0 rounded-full [background:conic-gradient(#1a4d63_0deg_108deg,transparent_108deg_110deg,#3b82f6_110deg_208deg,transparent_208deg_210deg,#22c55e_210deg_278deg,transparent_278deg_280deg,#eab308_280deg_333deg,transparent_333deg_335deg,#ef4444_335deg_358deg,transparent_358deg_360deg)] [mask-image:radial-gradient(transparent_52%,black_55%)] [-webkit-mask-image:radial-gradient(transparent_52%,black_55%)]"
                                />

                                {/* Center Text */}
                                <div className="text-center z-10">
                                    <div className="text-[40px] font-extrabold text-white leading-tight">100%</div>
                                    <div className="text-[12px] text-[#FFFFFF] opacity-40 font-semibold uppercase tracking-[0.2em] mt-1">Allocated</div>
                                </div>
                            </div>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-3 gap-4 mt-12">
                            {[
                                { v: "+20.3%", l: "Gain", c: "text-green-500" },
                                { v: "30%", l: "Cash", c: "text-blue-400" },
                                { v: "22", l: "Assets", c: "text-white" }
                            ].map((stat, i) => (
                                <div key={i} className="text-center">
                                    <div className={`${stat.c} font-extrabold text-[24px]`}>{stat.v}</div>
                                    <div className="text-[12px] text-[#FFFFFF] opacity-40 font-semibold uppercase mt-1 tracking-widest">{stat.l}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* --- FEATURES SECTION --- */}
            <section className="w-full py-20">
                <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
                    <div className="text-center mb-16 space-y-4 pl-8">
                        <h2 className="text-[36px] font-bold text-white tracking-tight">Powerful Features</h2>
                        <p className="text-[#FFFFFF] opacity-70 text-[18px] font-normal">
                            Everything you need to optimize your investment portfolio
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, index) => (
                            <div key={index} className="group relative rounded-[20px] border border-white/15 bg-[#0c0c0e] p-8 transition-all hover:border-white/10 hover:-translate-y-1 duration-300">
                                <div className={`mb-8 flex h-12 w-12 items-center justify-center rounded-3xl border ${feature.borderColor} ${feature.bgColor}`}>
                                    {feature.icon}
                                </div>
                                <h3 className="mb-4 text-xl font-bold text-white tracking-tight">{feature.title}</h3>
                                <p className="text-sm leading-relaxed text-zinc-500 font-medium">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* --- AI ASSISTANT SECTION --- */}
            <section className="w-full ">
                <div className="max-w-[1440px] mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                    <div className="flex flex-col space-y-10 order-2 lg:order-1">
                        <div className="space-y-6">
                            <h2 className="text-[32px] lg:text-[48px] font-bold text-white tracking-tighter leading-[1.05]">
                                Your On-Screen <br />
                                <span className="text-[#1D546D]">Financial AI Assistant</span>
                            </h2>
                            <p className="text-[#FFFFFF] opacity-60 text-[14px] lg:text-[18px] font-normal leading-relaxed max-w-[540px]">
                                LUMOS doesn't just show numbers; it explains them. Chat with your portfolio to understand market exposure, tax implications, and performance drivers.
                            </p>
                        </div>
                        <ul className="space-y-4">
                            {["Context-aware financial insights", "Natural language trade execution", "Automated rebalance reporting"].map((item, i) => (
                                <li key={i} className="flex items-center gap-4 text-[#FFFFFF] opacity-80">
                                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-500/10 border border-blue-500/20">
                                        <CheckCircle2 className="h-4 w-4 text-[#1D546D]" />
                                    </div>
                                    <span className="text-[16px] font-normal">{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="relative order-1 lg:order-2">
                        <div className="absolute -inset-10 blur-[120px]" />
                        <div className="relative w-full md:w-[582px] min-h-[512px] rounded-[20px] border border-white/15 bg-white/8 shadow-[0px_8px_32px_0px_#0000004D] overflow-hidden">
                            <div className="flex items-center gap-4 border-b border-white/5 px-6 pt-10 pb-2 mx-4">
                                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1D546D] shadow-md shadow-blue-600/20">
                                    <Bot className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h4 className="text-[14px] font-semibold text-white uppercase">LUMOS AI</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        {/* <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" /> */}
                                        <p className="text-[12px] text-white/50 font-normal">Always ready to help</p>
                                    </div>
                                </div>
                            </div>
                            <div className="p-5 space-y-3 min-h-[320px]">
                                <div className="flex justify-end animate-in fade-in slide-in-from-right-4">
                                    <div className="max-w-[80%] rounded-xl bg-white/5 border border-white/15 p-2 text-sm text-zinc-300 font-medium">
                                        How can I reduce my overall Beta risk given the current volatility in tech?
                                    </div>
                                </div>
                                <div className="flex justify-start animate-in fade-in slide-in-from-left-4">
                                    <div className="max-w-[85%] rounded-xl bg-[#1D546D]/8 border border-[#1D546D]/30 p-2 text-sm text-zinc-200 leading-relaxed font-medium">
                                        Based on your holdings, I suggest <span className="text-[#1D546D] font-semibold decoration-blue-400/30">selling 15% of TSLA</span> and  <span className="text-[#3B82F6] font-semibold">increasing BND exposure by 10%</span>This would lower your portfolio Beta from 1.45 to 1.12. Would you like me to calculate the specific trade amounts?
                                    </div>
                                </div>
                                <div className="flex justify-end animate-in fade-in slide-in-from-right-4">
                                    <div className="max-w-[80%] rounded-xl bg-white/5 border border-white/15 p-2 text-sm text-zinc-300 font-medium">
                                        Yes, proceed with calculation.
                                    </div>
                                </div>
                            </div>
                            <div className="p-8 pt-0">
                                <div className="relative flex items-center bg-white/4 rounded-2xl border border-white/15 p-2">
                                    <input type="text" placeholder="Ask LUMOS anything..." className="flex-1 bg-transparent py-2 pl-1 text-sm text-white/30 focus:outline-none placeholder:text-zinc-700 font-medium" />
                                    <button className="w-4 h-4 sm:h-8 sm:w-8 flex items-center justify-center rounded-full bg-[#2A7A9B] text-white shadow-lg hover:bg-blue-500 transition-all"><Send className="h-2.5 w-2.5 sm:h-4 sm:w-4" /></button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- OPTIMIZATION CTA SECTION --- */}
            <section className="w-full py-16 md:py-[64px] px-4 sm:px-12 flex items-center justify-center">
                <div
                    className="w-full flex flex-col items-center justify-center rounded-[20px] border border-[#1D546D]/20 p-8 md:p-14 relative overflow-hidden shadow-2xl transition-all duration-300 hover:border-[#1D546D]/10 bg-gradient-to-br from-[rgba(29,84,109,0.1)] to-[rgba(29,84,109,0.05)]"
                >
                    <div className="absolute -top-24 -right-24 h-64 w-64 bg-[#1D546D]/10 blur-[100px] rounded-full pointer-events-none hidden md:block" />

                    <h2 className="relative z-10 text-white mb-4 md:mb-6 text-center font-['Inter'] font-bold text-[32px] md:text-[48px] leading-[36px] md:leading-[48px] tracking-tight">
                        Ready to optimize <br className="sm:hidden" /> your portfolio?
                    </h2>

                    <p className="relative z-10 text-white/70 mb-8 md:mb-10 max-w-[680px] text-center font-['Inter'] font-normal text-[16px] md:text-[20px] leading-[24px] md:leading-[28px] tracking-[0px]">
                        Join thousands of investors using LUMOS to manage and rebalance their portfolios with confidence.
                    </p>
                    <Link href="/login">
                    <Button
                        className=" cursor-pointer group relative z-10 flex w-full sm:w-auto items-center justify-center gap-3 px-6 md:px-9 py-4 md:py-8 rounded-xl md:rounded-[22px] bg-[linear-gradient(135deg,#1D546D_0%,#2A7A9B_100%)] text-white font-semibold text-[16px] md:text-[18px] transition-all duration-300 hover:scale-[1.02] hover:brightness-110 shadow-[0_20px_70px_-10px_rgba(29,84,109,0.5)]"
                    >
                        <span className="pl-8">Get Started Now</span>
                        <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1 mr-8" />
                    </Button>
                    </Link>
                </div>
            </section>

            {/* --- FOOTER --- */}
            <footer className="w-full border-t border-white/5 bg-[#050505] pt-24 pb-12">
                <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12">

                        <div className="col-span-2 space-y-6 place-items-center md:place-items-start">
                            <Link href="/" className="flex items-center gap-3 transition-opacity hover:opacity-90">
                                <Image
                                    src="/logo.svg"
                                    alt="Lumos Logo"
                                    width={100}
                                    height={20}
                                    className="object-contain"
                                />
                            </Link>
                            <p className="text-zinc-500 text-sm leading-relaxed max-w-[240px]">
                                Professional portfolio rebalancing engine powered by AI intelligence.
                            </p>
                            <div className="flex items-center gap-3">
                                {[Twitter, Linkedin, Github].map((Icon, index) => (
                                    <Link
                                        key={index}
                                        href="#"
                                        className="h-9 w-9 flex items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 transition-all"
                                    >
                                        <Icon className="h-4 w-4" />
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {[
                            {
                                title: "Product",
                                links: ["Features", "Pricing", "AI Assistant", "Analytics", "Security"],
                            },
                            {
                                title: "Company",
                                links: ["About Us", "Careers", "Blog", "Press Kit", "Contact"],
                            },
                            {
                                title: "Legal",
                                links: ["Privacy Policy", "Terms of Service", "Cookie Policy", "Licenses", "Disclaimer"],
                            },
                        ].map((col, i) => (
                            <div key={i}>
                                <h4 className="text-white text-sm font-semibold mb-6">{col.title}</h4>
                                <ul className="space-y-4">
                                    {col.links.map((link) => (
                                        <li key={link}>
                                            <Link
                                                href="#"
                                                className="text-zinc-500 text-sm hover:text-white transition-colors"
                                            >
                                                {link}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div className="mt-24 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                        <p className="text-zinc-600 text-[13px]" suppressHydrationWarning>
                            © {currentYear || new Date().getFullYear()} LUMOS. All rights reserved.
                        </p>

                        <div className="flex items-center gap-6">
                            {["Status", "Documentation", "API"].map((item) => (
                                <Link
                                    key={item}
                                    href="#"
                                    className="text-zinc-600 text-[13px] hover:text-white transition-colors"
                                >
                                    {item}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    )
}