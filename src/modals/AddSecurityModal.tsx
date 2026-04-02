'use client'
import React, { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { Check, ChevronDown, Plus, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from '@/lib/utils';

const addSecuritySchema = z.object({
  symbol: z.string().min(1, "Required."),
  companyName: z.string().min(1, "Required."),
  assetClass: z.string().min(1, "Please select an asset class."),
  quantity: z.string().min(1, "Required."),
  marketValue: z.string().min(1, "Required."),
  allocation: z.string().min(1, "Required."),
});

type AddSecurityFormValues = z.infer<typeof addSecuritySchema>;

interface AddSecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAssetAdded?: () => void;
}

export default function AddSecurityModal({ isOpen, onClose, onAssetAdded }: AddSecurityModalProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const assetClasses = ["US Stocks", "Non-US Stocks", "Bonds", "Cash", "Alternative"];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<AddSecurityFormValues>({
    resolver: zodResolver(addSecuritySchema),
    defaultValues: {
      symbol: '',
      companyName: '',
      assetClass: '',
      quantity: '0',
      marketValue: '0',
      allocation: '0',
    }
  });

  const selectedAssetClass = watch("assetClass");

  const handleNumericKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Only allow 0-9, Backspace, Tab, Enter, dots (for decimals)
    const allowedKeys = ['Backspace', 'Tab', 'Enter', 'ArrowLeft', 'ArrowRight', 'Delete', '.'];
    const isNumber = /^[0-9]$/.test(e.key);
    
    if (!isNumber && !allowedKeys.includes(e.key)) {
      e.preventDefault();
    }
  };

  const onSubmit = async (data: AddSecurityFormValues) => {
    setIsSubmitting(true);
    try {
      const quantity = parseFloat(data.quantity);
      const marketValue = parseFloat(data.marketValue);
      const price = quantity > 0 ? (marketValue / quantity) : 0;

      const res = await fetch('/api/portfolio-assets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          symbol: data.symbol,
          name: data.companyName,
          quantity: quantity,
          price: price, // Derived from Market Value / Quantity
          assetClass: data.assetClass,
          targetAllocation: parseFloat(data.allocation) || 0,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to add security");
      }

      reset();
      onAssetAdded?.();
      onClose();
    } catch (error) {
      console.error("Error adding security:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6">
     
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-md animate-in fade-in duration-300" 
        onClick={onClose} 
      />

      {/* --- Modal Card ---*/}
      <div className="relative w-full max-w-[520px] bg-[#0c0c0e] border border-zinc-800/60 rounded-[24px] sm:rounded-[32px] shadow-[0_0_50px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 max-h-[95vh] sm:max-h-[90vh]">
        
        {/* --- Header --- */}
        <div className="shrink-0 flex items-center justify-between px-6 sm:px-10 pt-6 sm:pt-8 pb-4 bg-[#0c0c0e]">
          <div className="space-y-1">
            <h2 className="text-[20px] sm:text-[20px] font-semibold text-white tracking-tight">
              Add New Security
            </h2>
            {/* <p className="text-[11px] sm:text-[13px] text-zinc-500 font-medium">Add an asset to your institutional portfolio</p> */}
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-zinc-500 hover:text-white bg-zinc-900/50 hover:bg-zinc-800 rounded-full transition-all active:scale-90"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 sm:px-10 pb-8 pt-2 custom-scrollbar space-y-5 sm:space-y-6">
            
              <div className="sm:col-span-1 space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <Label className="text-[14px] font-semibold text-[#FFFFFF] uppercase tracking-widest">Symbol</Label>
                </div>
                <Input 
                  {...register("symbol")}
                  placeholder="AAPL" 
                  className={`h-12 bg-[#161618] ${errors.symbol ? 'border-red-500/50' : 'border-zinc-800/50'} rounded-full text-zinc-200 placeholder:text-zinc-700 focus-visible:ring-1 focus-visible:ring-blue-500/40`}
                />
                {errors.symbol && <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight tracking-widest uppercase">{errors.symbol.message}</div>}
              </div>
              {/* Full Name - Larger on desktop grid */}
              <div className="sm:col-span-2 space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <Label className="text-[14px] font-semibold text-[#FFFFFF] uppercase tracking-widest">Company Name</Label>
                </div>
                <Input 
                  {...register("companyName")}
                  placeholder="e.g., Apple Inc" 
                  className={`h-12 bg-[#161618] ${errors.companyName ? 'border-red-500/50' : 'border-zinc-800/50'} rounded-full text-zinc-200 placeholder:text-zinc-700 focus-visible:ring-1 focus-visible:ring-blue-500/40`}
                />
                {errors.companyName && <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight tracking-widest uppercase">{errors.companyName.message}</div>}
              </div>

            {/* Asset Class Field */}
            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <Label className="text-[14px] font-semibold text-[#FFFFFF] uppercase tracking-widest">Asset Class</Label>
              </div>
              <div className="relative group">
                <div 
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className={`h-12 bg-[#161618] border ${errors.assetClass ? 'border-red-500/50' : 'border-zinc-800/50'} rounded-full px-5 flex items-center justify-between text-zinc-200 text-sm cursor-pointer hover:bg-[#1c1c1e] hover:border-zinc-700 transition-all`}
                >
                  <span className={selectedAssetClass ? "text-zinc-200" : "text-zinc-500"}>
                    {selectedAssetClass || "Select asset class..."}
                  </span>
                  <ChevronDown className={cn("w-4 h-4 text-zinc-600 group-hover:text-zinc-400 transition-transform", isDropdownOpen && "rotate-180")} />
                </div>
                
                {isDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-[#161618] border border-zinc-800 rounded-2xl py-2 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-200">
                    {assetClasses.map((ac) => (
                      <div 
                        key={ac}
                        onClick={() => {
                          setValue("assetClass", ac, { shouldValidate: true });
                          setIsDropdownOpen(false);
                        }}
                        className="px-5 py-2.5 text-sm text-zinc-400 hover:text-white hover:bg-zinc-800/50 flex items-center justify-between cursor-pointer transition-colors"
                      >
                        {ac}
                        {selectedAssetClass === ac && <Check className="w-4 h-4 text-blue-500" />}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {errors.assetClass && <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight tracking-widest uppercase">{errors.assetClass.message}</div>}
            </div>

            {/* Metrics Grid: Switches to 2 columns on tablets+ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <Label className="text-[14px] font-semibold text-[#FFFFFF] uppercase tracking-widest">Quantity</Label>
                </div>
                <Input 
                  {...register("quantity")}
                  onKeyDown={handleNumericKeyDown}
                  type="text"
                  placeholder="0"
                  className={`h-12 bg-[#161618] ${errors.quantity ? 'border-red-500/50' : 'border-zinc-800/50'} rounded-full text-zinc-200 focus-visible:ring-blue-500/40`}
                />
                {errors.quantity && <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight tracking-widest uppercase">{errors.quantity.message}</div>}
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <Label className="text-[14px] font-semibold text-[#FFFFFF] uppercase tracking-widest">Market Value ($)</Label>
                </div>
                <Input 
                  {...register("marketValue")}
                  onKeyDown={handleNumericKeyDown}
                  type="text"
                  placeholder="0"
                  className={`h-12 bg-[#161618] ${errors.marketValue ? 'border-red-500/50' : 'border-zinc-800/50'} rounded-full text-zinc-200 focus-visible:ring-blue-500/40`}
                />
                {errors.marketValue && <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight tracking-widest uppercase">{errors.marketValue.message}</div>}
              </div>
            </div>

            {/* Allocation Field */}
            <div className="space-y-2 pb-2">
              <div className="flex justify-between items-center ml-1">
                <Label className="text-[14px] font-semibold text-[#FFFFFF] uppercase tracking-widest">Target Allocation (%)</Label>
              </div>
              <div className="relative">
                <Input 
                  {...register("allocation")}
                  onKeyDown={handleNumericKeyDown}
                  type="text"
                  placeholder="0"
                  className={`h-12 bg-[#161618] ${errors.allocation ? 'border-red-500/50' : 'border-zinc-800/50'} rounded-full text-zinc-200 pr-12 focus-visible:ring-blue-500/40`}
                />
                <span className="absolute right-5 top-1/2 -translate-y-1/2 text-[12px] font-bold text-zinc-700">%</span>
              </div>
              {errors.allocation && <div className="ml-4 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight tracking-widest uppercase">{errors.allocation.message}</div>}
            </div>
          </div>

          {/* --- Footer: Always pinned --- */}
          <div className="shrink-0 p-6 sm:px-10 sm:pb-10 pt-4 bg-[#0c0c0e] border-t border-zinc-900/50 flex flex-col-reverse sm:flex-row items-center gap-3">
            <Button 
              type="button"
              variant="outline" 
              onClick={onClose}
              className="px-0 w-full sm:flex-1 h-12 sm:h-13 border-zinc-800 bg-transparent text-zinc-400 font-bold rounded-full hover:bg-zinc-900 hover:text-white transition-all cursor-pointer"
            >
              Cancel Request
            </Button>
            <Button 
              type="submit"
              disabled={isSubmitting}
              className="px-0 w-full sm:flex-1 h-12 sm:h-13 bg-[#3b82f6] hover:bg-[#2563eb] text-white font-bold rounded-full shadow-[0_12px_24px_-8px_rgba(59,130,246,0.4)] transition-all active:scale-[0.97] cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                "Adding..."
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-1.5 stroke-[3px]" />
                  Add Security
                </>
              )}
            </Button>
          </div>
        </form>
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
      `}</style>
    </div>
  );
}