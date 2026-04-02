'use client';
import React, { useState } from 'react';

import { Check } from 'lucide-react';
import { toast } from 'sonner';

import { cn } from '@/lib/utils';

export interface MetricOption {
  id: string;
  label: string;
}

export const METRIC_OPTIONS: MetricOption[] = [
  { id: 'morningstar', label: 'Morningstar Rating' },
  { id: 'zacks', label: 'Zacks Rating' },
  { id: 'pe', label: 'P/E Ratio' },
  { id: 'beta', label: 'Beta' },
];

interface MetricsSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  selectedMetrics: string[];
  onApply: (metrics: string[]) => void;
}

export default function MetricsSelector({ isOpen, onClose, selectedMetrics, onApply }: MetricsSelectorProps) {
  const [tempSelected, setTempSelected] = useState<string[]>(selectedMetrics);

  // Sync tempSelected when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setTempSelected(selectedMetrics);
    }
  }, [isOpen, selectedMetrics]);

  if (!isOpen) return null;

  const toggleMetric = (id: string) => {
    setTempSelected((prev) => {
      if (prev.includes(id)) {
        return prev.filter((m) => m !== id);
      }
      if (prev.length >= 2) {
        toast.info('You can select only 2 metrics at a time.', {
          id: 'metrics-max-two',
        });
        return prev;
      }
      return [...prev, id];
    });
  };

  return (
    <div className="absolute right-0 top-full mt-2 w-[286px] bg-[#FFFFFF]/12 backdrop-blur-[20px] border border-white/20 rounded-[28px] shadow-2xl z-[100] animate-in fade-in zoom-in-95 duration-200 flex flex-col">
      {/* Header */}
      <div className="px-4 py-4 border-b border-white/[0.08] flex-shrink-0">
        <h3 className="text-[14px] font-semibold text-white tracking-tight">Select Metrics to Display</h3>
        <p className="text-[12px] text-white/40 mt-1">Choose up to 2 columns to show in the table</p>
      </div>

      {/* Body - Scrollable */}
      <div className="p-6 space-y-5 max-h-[320px] overflow-y-auto custom-scrollbar">
        <style jsx>{`
          .custom-scrollbar::-webkit-scrollbar {
            width: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.1);
            border-radius: 10px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: rgba(255, 255, 255, 0.2);
          }
        `}</style>
        {METRIC_OPTIONS.map((metric) => {
          const isSelected = tempSelected.includes(metric.id);
          return (
            <div 
              key={metric.id}
              onClick={() => toggleMetric(metric.id)}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className={cn(
                "w-[22px] h-[22px] rounded-md border flex items-center justify-center transition-all duration-200",
                isSelected 
                  ? "bg-[#2EA1CD] border-[#2EA1CD] shadow-[0_0_10px_rgba(46,161,205,0.3)]" 
                  : "bg-white/[0.03] border-white/10 group-hover:border-white/20"
              )}>
                {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3px]" />}
              </div>
              <span className={cn(
                 "text-[14px] font-medium transition-colors",
                 isSelected ? "text-white" : "text-white/60 group-hover:text-white/80"
              )}>
                {metric.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-white/[0.08] flex-shrink-0">
        <button 
          onClick={() => {
            onApply(tempSelected);
            onClose();
          }}
          className="w-full h-11 bg-[#1d5469] hover:bg-[#1d5469]/90 text-white text-[14px] font-semibold rounded-3xl shadow-lg shadow-[#1d5469]/20 transition-all active:scale-[0.98] flex items-center justify-center"
        >
          Apply
        </button>
      </div>
    </div>
  );
}
