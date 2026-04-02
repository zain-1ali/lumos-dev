'use client'

import { AlertTriangle, CheckCircle, TrendingDown, TrendingUp } from 'lucide-react';

interface ExecuteRebalanceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    buyTotal?: number;
    sellTotal?: number;
}

export default function ExecuteRebalanceModal({
    isOpen,
    onClose,
    onConfirm,
    buyTotal = 0,
    sellTotal = 0,
}: ExecuteRebalanceModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[140] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/80"
                // style={{ backdropFilter: '' }}
                onClick={onClose}
            />

            {/* Modal */}
            <div
                className="relative w-full max-w-xl flex flex-col backdrop-blur-[1px] overflow-hidden bg-black/50 border border-white/20 rounded-[20px] shadow-[0_40px_100px_rgba(0,0,0,0.2)] p-8 "
            // style={{
            //     background: '#121213ff',
            //     border: '1px solid rgba(255,255,255,0.05)',
            //     borderRadius: '20px',
            //     boxShadow: '0 40px 100px rgba(0,0,0,0.2)',
            //     padding: '40px 32px 32px',
            // }}
            >
                {/* Icon + Title + Subtitle */}
                <div className="flex flex-row items-start mb-10 pl-1">
                    {/* Icon bubble with shadow */}
                    <div
                        className="w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 bg-blue-500/10 border border-blue-500/20 shadow-[0_40px_100px_rgba(0,0,0,0.2)]"
                    >
                        <TrendingUp className="w-7 h-7 text-[#3B82F6]" />
                    </div>
                    <div className='flex flex-col ml-5 pt-1'>
                        <h2 className="text-[20px] font-semibold text-white tracking-tight leading-none">
                            Execute Rebalance
                        </h2>
                        <p className="text-[14px] font-normal text-white/60 mt-3">
                            You are about to execute the following trades:
                        </p>
                    </div>
                </div>

                {/* Grouped Buy / Sell Order Block */}
                <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 mb-6">
                    <div className="grid grid-cols-2 gap-12">
                        {/* Buy Orders */}
                        <div>
                            <div className="flex items-center gap-2.5 mb-4">
                                <TrendingUp className="w-4 h-4 text-[#22C55E]" />
                                <span className="text-[12px] font-normal text-white/50  tracking-widest">
                                    Buy Orders
                                </span>
                            </div>
                            <div className="text-[32px] font-bold text-[#22C55E] tracking-tight leading-none">
                                ${buyTotal.toLocaleString()}
                            </div>
                        </div>

                        {/* Sell Orders */}
                        <div>
                            <div className="flex items-center gap-2.5 mb-4">
                                <TrendingDown className="w-4 h-4 text-[#EF4444]" />
                                <span className="text-[12px] font-normal text-white/50  tracking-widest">
                                    Sell Orders
                                </span>
                            </div>
                            <div className="text-[32px] font-bold text-[#EF4444] tracking-tight leading-none">
                                ${sellTotal.toLocaleString()}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Warning banner */}
                <div
                    className="flex items-start gap-4 rounded-[20px] px-5 py-5 mb-8"
                    style={{
                        background: 'rgba(234,179,8,0.03)',
                        border: '1px solid rgba(234,179,8,0.15)',
                    }}
                >
                    <AlertTriangle className="w-5 h-5 text-[#EAB308] shrink-0 mt-0.5" />
                    <p className="text-[12px] font-normal text-white/70 leading-relaxed">
                        This action will update your portfolio allocations to match target
                        values. This cannot be undone.
                    </p>
                </div>

                {/* Action buttons */}
                <div className="flex gap-4">
                    <button
                        onClick={onClose}
                        className="flex-1 h-14 rounded-3xl text-[16px] font-semibold text-white bg-white/15 border border-white/25 hover:bg-white/10 transition-all active:scale-95"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={onConfirm}
                        className="flex-1 h-14 rounded-3xl text-[16px] font-semibold text-white flex items-center justify-center gap-2.5 transition-all active:scale-95 bg-[#2563EB] shadow-[0_8px_25px_rgba(59,130,246,0.15)] hover:bg-[#2563EB]"
                    >
                        <CheckCircle className="w-4 h-4" />
                        Confirm & Execute
                    </button>
                </div>

            </div>


        </div>
    );
}