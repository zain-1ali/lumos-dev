
'use client'

import { Download, Menu, Scissors } from 'lucide-react';
import { useSession } from "next-auth/react";

import { Button } from '@/components/ui/button';

interface HeaderProps {
  onMenuClick: () => void;
  onSnip?: () => void;
  onExport?: () => void;
  onProfileClick?: () => void;
  onRefresh?: () => void;
}

export default function Header({ onMenuClick, onSnip, onExport, onProfileClick, onRefresh }: HeaderProps) {
  const { data: session } = useSession();
  const userName = session?.user?.name || "";

  // Helper to get initials
  const getInitials = (name: string) => {
    if (!name) return "U";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + (parts[parts.length - 1][0] || "")).toUpperCase();
  };

  const initials = getInitials(userName);

  return (
    <header className="h-16 border-b border-zinc-800/50 bg-[#FFFFFF]/4">
      <div className="max-w-[1440px] mx-auto w-full h-full flex items-center justify-between px-4 sm:px-8">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 -ml-2 text-zinc-400 hover:text-white"
          >
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="text-zinc-100 font-semibold text-[10px] sm:text-[20px] truncate">
            Portfolio Rebalancing Engine
          </h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            onClick={onSnip}
            className="bg-[#3B82F6] hover:bg-[#2563EB] text-white rounded-full px-2 sm:px-3 h-9 text-xs sm:text-sm font-medium cursor-pointer"
          >
            <Scissors className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Snip It</span>
          </Button>
          <button
            onClick={onExport}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 hover:bg-[#000000] bg-zinc-800/50 border border-zinc-700/50 rounded-full text-xs sm:text-sm cursor-pointer text-[#FFFFFF]"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button
            onClick={onProfileClick}
            className="w-8 h-8 rounded-full bg-[#1D546D] hover:bg-[#3B82F6] text-white flex items-center justify-center text-xs font-bold shrink-0 cursor-pointer"
          >
            {initials}
          </button>
        </div>
      </div>
    </header>
  );
}
