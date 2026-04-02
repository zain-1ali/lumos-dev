'use client'

import { X } from 'lucide-react';

import ChangeEmailSection from '@/components/accountSetting/ChangeEmailSection';
import { ChangeNameSection } from '@/components/accountSetting/ChangeNameSection';
import ChangePasswordSection from '@/components/accountSetting/ChangePasswordSection';
import ChartColorStyle from '@/components/accountSetting/ChartColorStyle';

export default function AccountSettingsModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-3 animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-4xl bg-[#0c0c0e] border border-zinc-800/60 rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 max-h-[90vh]">

        <div className="shrink-0 p-6 flex justify-between items-center border-b border-white/8 bg-white/3 z-10">
          <div>
            <h2 className="text-xl sm:text-[24px] font-semibold text-white tracking-tight">Account Settings</h2>
            <p className="text-[11px] sm:text-[14px] font-normal text-zinc-500 mt-0.5">Manage your personal information and security preferences</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-white bg-white/5 hover:bg-white/10 rounded-2xl transition-all active:scale-90 border border-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-5 sm:px-8 py-6 sm:py-8 space-y-3">
          <ChangeNameSection />


          <ChangeEmailSection />

          <ChartColorStyle />

          <ChangePasswordSection />

        </div>

        {/* Decorative Blur Bottom to indicate scroll */}
        <div className="shrink-0 h-4 bg-gradient-to-t from-[#0c0c0e] to-transparent pointer-events-none" />
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #3f3f46;
        }
      `}</style>
    </div>
  );
}