'use client'

import { X } from 'lucide-react';

interface Breakdown {
    label: string;
    percentage: number;
    color: string;
}

interface Allocation {
    label: string;
    percentage: number;
    color: string;
    breakdown?: Breakdown[];
}

interface Props {
    allocation: Allocation;
    onClose: () => void;
    inline?: boolean;
}

export default function AllocationBreakdownModal({ allocation, onClose, inline = false }: Props) {

    const outerClass = inline
        ? "absolute inset-0 z-[200] flex items-center justify-center p-4"
        : "fixed inset-0 z-[200] flex items-center justify-center p-4";

    return (
        <div className={outerClass}>
            {/* Backdrop */}
            <div
                className={`absolute inset-0 bg-white/3 backdrop-blur-sm ${inline ? 'rounded-[24px]' : ''}`}
                onClick={onClose}
            />

            {/* Card */}
            <div
                className="relative w-full max-w-[400px] max-h-[342px] 
                            backdrop-blur-[18px]
                            rounded-[18px]
                            p-[18px]
                            bg-white/6
                            border border-[1px] border-white/20
                            "

            >
                {/* Header */}
                <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-[#3B82F6] rounded-full" style={{ backgroundColor: allocation.color }} />
                        <span className="text-[20px] font-semibold text-white">{allocation.label}</span>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-zinc-500 hover:text-white transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <p className="text-[14px] font-normal text-white/50 mb-4 pl-5">Detailed breakdown</p>

                {/* Breakdown rows */}
                <div className="space-y-2">
                    {allocation.breakdown?.map((item) => (
                        <div
                            key={item.label}
                            className="flex items-center justify-between bg-white/3 border border-white/10 px-3 py-3.5 rounded-2xl"
                            style={{ background: "rgba(255,255,255,0.04)" }}
                        >
                            <div className="flex items-center gap-2.5">
                                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                                <span className="text-[14px] text-white/85 font-normal">{item.label}</span>
                            </div>
                            <span className="text-[14px] text-white font-semibold">{item.percentage}%</span>
                        </div>
                    ))}
                </div>

                {/* Total */}
                <div
                    className="flex items-center justify-between mt-4 pt-3"
                    style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
                >
                    <span className="text-[14px] text-white/90 font-semibold">Total</span>
                    <span className="text-[16px] text-white font-bold">{allocation.percentage}%</span>
                </div>
            </div>
        </div>
    );
}