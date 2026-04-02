'use client'
import { useState } from 'react';

import { useRouter } from 'next/navigation';

import { Loader2, LogOut, TriangleAlert } from 'lucide-react';
import { signOut } from 'next-auth/react';

export default function LogoutModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleLogout = async () => {
    setIsLoading(true);
    await signOut({ callbackUrl: '/' });
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-2 animate-in fade-in duration-300"
        onClick={onClose}
      />
      <div className="relative w-full max-w-[446px] backdrop-blur-[1.5px] border border-white/15 rounded-2xl p-7 shadow-[0_25px_60px_rgba(0,0,0,0.8)] overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-2 duration-300">

        <div className="absolute -top-16 -left-16 w-40 h-40 bg-red-500/10 blur-[60px] pointer-events-none" />

        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5 sm:gap-6">

            <div className="w-16 h-16 sm:w-14 sm:h-14 rounded-4xl bg-red-500/10 border border-red-500/20 flex items-center justify-center flex-shrink-0">
              <TriangleAlert className="w-6 h-6 sm:w-7 sm:h-7 text-red-500" />
            </div>

            <div className="space-y-2">
              <h2 className="text-[16px] sm:text-[20px] font-semibold text-white tracking-tight">
                Confirm Logout
              </h2>
              <p className="text-[12px] sm:text-[14px] font-normal text-white/60  max-w-[280px] sm:max-w-none">
                Are you sure you want to log out of your LUMOS account?
              </p>
            </div>
          </div>

          {/* --- Action Buttons --- */}
          <div className="flex flex-col-reverse sm:flex-row items-center gap-3 mt-6 sm:mt-8">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="w-full sm:flex-1 h-12 px-6 bg-white/8 hover:bg-white/[0.08] text-white font-semibold cursor-pointer rounded-2xl transition-all border border-white/15 active:scale-95 text-[15px] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              onClick={handleLogout}
              disabled={isLoading}
              className="w-full sm:flex-1 h-12 px-5 bg-[#EF4444] hover:bg-[#dc2626] text-white font-semibold cursor-pointer rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-[#EF4444]/40 transition-all active:scale-95 text-[16px] disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <LogOut className="w-5 h-5" />
                  Logout
                </>
              )}
            </button>
          </div>
        </div>


        {/* <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-red-500/20 to-transparent" /> */}
      </div>
    </div>
  );
}