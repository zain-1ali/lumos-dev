"use client";

import Image from 'next/image';
import Link from 'next/link';

import { History, LayoutDashboard, LogOut, Settings, X } from 'lucide-react';

import { cn } from '@/lib/utils';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectItem: (name: string) => void;
  onLogout: () => void;
  onLogoClick?: () => void;
}

const navItems = [
  { name: 'Portfolio', icon: LayoutDashboard },
  { name: 'Trade History', icon: History },
  { name: 'Account Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose, onSelectItem, onLogout, onLogoClick }: SidebarProps) {
  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-[70] w-[260px] bg-[#FFFFFF]/2 border-r border-[2px] border-white/6 flex flex-col transition-transform duration-300 lg:relative lg:translate-x-0 transition-opacity",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="p-8 flex items-center justify-between border-b border-white/6">
        <Link 
          href="/home-dashboard" 
          className="flex items-center gap-3 transition-opacity hover:opacity-90"
          onClick={(e) => {
            if (onLogoClick) {
              e.preventDefault();
              onLogoClick();
            }
          }}
        >
          <Image
            src="/logo.svg"
            alt="Lumos Logo"
            width={100}
            height={20}
            className="object-contain"
          />
        </Link>
        <button onClick={onClose} className="lg:hidden text-zinc-500">
          <X className="w-6 h-6" />
        </button>
      </div>

      <nav className="flex-1 px-4 mt-4 space-y-2">
        {navItems.map((item) => (
          <div key={item.name} className="relative group">
            <button
              onClick={() => {
                onSelectItem(item.name);
                onClose();
              }}
              className={cn(
                "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer relative overflow-hidden",
                item.name === 'Portfolio'
                  ? "bg-[#1e5d83]/10 text-[#1D546D]"
                  : "text-zinc-300 hover:bg-zinc-500/70"
              )}
            >
              {item.name === 'Portfolio' && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-7 w-[3px] bg-[#1D546D] rounded-r-full shadow-[0_0_8px_rgba(56,189,248,0.6)]" />
              )}

              <item.icon
                className={cn("w-5 h-5 ml-1", item.name === 'Portfolio' ? "text-[#1D546D]" : "text-zinc-300")}
              />
              <span className="text-[15px] font-semibold">{item.name}</span>
            </button>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/6">
        <button
          onClick={() => {
            onLogout();
            onClose();
          }}
          className="cursor-pointer flex items-center gap-3 px-4 py-3 text-white/70 hover:text-red-400 transition-colors w-full"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-[16px] font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}
