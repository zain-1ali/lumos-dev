'use client';
import { useEffect, useState } from 'react';

import { Loader2, Save, X } from 'lucide-react';
import { toast } from 'sonner';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface EditAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  asset: {
    id: string;
    symbol: string;
    name: string;
    quantity: string;
    price: string;
    assetClass: string;
    target: string;
    allocation?: string;
    totalPortfolioValue?: number;
  } | null;
  onSave: (updatedAsset: any) => void;
}

const ASSET_CLASSES = ['US Stocks', 'Non-US Stocks', 'Bonds', 'Alternatives', 'Cash'];

export default function EditAssetModal({ isOpen, onClose, asset, onSave }: EditAssetModalProps) {
  const [form, setForm] = useState({
    symbol: '',
    name: '',
    quantity: '',
    price: '',
    assetClass: 'US Stocks',
    targetAllocation: '',
    currentAllocation: '',
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (asset) {
      setForm({
        symbol: asset.symbol || '',
        name: asset.name || '',
        quantity: asset.quantity?.replace(/[^0-9.]/g, '') || '',
        price: asset.price?.replace(/[$,]/g, '') || '',
        assetClass: asset.assetClass || 'US Stocks',
        targetAllocation: asset.target?.replace('%', '') || '',
        currentAllocation: asset.allocation?.replace('%', '') || '',
      });
    }
  }, [asset]);

  const totalValue = (parseFloat(form.quantity) || 0) * (parseFloat(form.price) || 0);

  // Mock current allocation for display as seen in image (usually passed from parent in real app)
  const currentAllocation = asset?.allocation?.replace('%', '') || '5';

  const handleSave = async () => {
    if (!asset) return;
    if (!form.symbol.trim()) { toast.error('Symbol is required.'); return; }

    setIsSaving(true);
    try {
      const res = await fetch('/api/portfolio-assets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: asset.id,
          symbol: form.symbol.toUpperCase(),
          name: form.name,
          quantity: parseFloat(form.quantity) || 0,
          price: parseFloat(form.price) || 0,
          assetClass: form.assetClass,
          targetAllocation: parseFloat(form.targetAllocation) || 0,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to save.');
      }

      const { data } = await res.json();
      toast.success(`${form.symbol.toUpperCase()} updated successfully!`);
      onSave(data);
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen || !asset) return null;

  return (
    <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-[4px] animate-in fade-in duration-200"
        onClick={!isSaving ? onClose : undefined}
      />

      {/* Modal */}
      <div className="relative w-full max-w-[672px] bg-white/10 backdrop-blur-xl border border-white/20 rounded-[16px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[95vh]">

        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-white/5 shrink-0">
          <h2 className="text-[24px] font-semibold text-white tracking-tight">Edit Security</h2>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-500 hover:text-white border border-zinc-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="p-8 space-y-3 overflow-y-auto flex-1 custom-scrollbar">
          {/* Symbol */}
          <div className="space-y-2.5">
            <Label className="text-[14px] font-semibold text-white/80">Symbol</Label>
            <Input
              value={form.symbol}
              onChange={(e) => setForm(f => ({ ...f, symbol: e.target.value.toUpperCase() }))}
              placeholder="e.g. AAPL"
              className="h-12 bg-white/5 border-white/12 rounded-[22px] text-white text-[14px] font-normal placeholder:text-white/50 focus:ring-1 focus:ring-blue-500/50"
            />
          </div>

          {/* Security Name */}
          <div className="space-y-2.5">
            <Label className="text-[14px] font-semibold text-white/80">Security Name</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Apple Inc."
              className="h-12 bg-white/5 border-white/12 rounded-[22px] text-white text-[14px] font-normal placeholder:text-white/50 focus:ring-1 focus:ring-blue-500/50"
            />
          </div>

          {/* Asset Class */}
          <div className="space-y-2.5">
            <Label className="text-[14px] font-semibold text-white/80">Asset Class</Label>
            <Select
              value={form.assetClass}
              onValueChange={(value) => setForm(f => ({ ...f, assetClass: value }))}
            >
              <SelectTrigger className="w-full h-12 bg-white/5 border-white/12 rounded-[22px] px-4 text-white font-normal placeholder:text-white/50 focus:ring-1 focus:ring-blue-500/50 transition-all cursor-pointer">
                <SelectValue placeholder="Select asset class" />
              </SelectTrigger>
              <SelectContent className="bg-[#121214] border-white/10 rounded-xl overflow-hidden shadow-2xl z-[200]">
                {ASSET_CLASSES.map(cls => (
                  <SelectItem 
                    key={cls} 
                    value={cls}
                    className="text-white focus:bg-[#2A7A9B]/30 focus:text-white cursor-pointer py-2.5 px-4 transition-colors"
                  >
                    {cls}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Allocations Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2.5">
              <Label className="text-[14px] font-semibold text-white/80">Current Allocation (%)</Label>
              <Input
                type="number"
                value={form.currentAllocation}
                onChange={(e) => {
                  const newAlloc = e.target.value;
                  setForm(f => ({ ...f, currentAllocation: newAlloc }));
                  
                  // Calculate dynamic quantity based on allocation change
                  const allocVal = parseFloat(newAlloc) || 0;
                  const price = parseFloat(form.price) || 1;
                  const totalPort = asset?.totalPortfolioValue || 0;
                  if (totalPort > 0 && price > 0) {
                    const newQty = (allocVal / 100 * totalPort) / price;
                    setForm(f => ({ ...f, quantity: newQty.toFixed(2), currentAllocation: newAlloc }));
                  }
                }}
                className="h-12 bg-white/5 border-white/12 rounded-[22px] text-white font-normal focus:ring-1 focus:ring-blue-500/50"
              />
            </div>
            <div className="space-y-2.5">
              <Label className="text-[14px] font-semibold text-white/80">Target Allocation (%)</Label>
              <Input
                type="number"
                value={form.targetAllocation}
                onChange={(e) => setForm(f => ({ ...f, targetAllocation: e.target.value }))}
                placeholder="0"
                className="h-12 bg-white/5 border-white/12 rounded-[22px] text-white font-normal focus:ring-1 focus:ring-blue-500/50"
              />
            </div>
          </div>

          {/* Qty + Market Value Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2.5">
              <Label className="text-[14px] font-semibold text-white/80">Quantity (Shares)</Label>
              <Input
                type="number"
                value={form.quantity}
                onChange={(e) => setForm(f => ({ ...f, quantity: e.target.value }))}
                className="h-12 bg-white/5 border-white/12 rounded-[22px] text-white font-normal focus:ring-1 focus:ring-blue-500/50"
              />
            </div>
            <div className="space-y-2.5">
              <Label className="text-[14px] font-semibold text-white/80">Market Value ($)</Label>
              <Input
                readOnly
                value={totalValue.toFixed(0)}
                className="h-12 bg-white/5 border-white/12 rounded-[22px] text-white font-normal cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 pb-8 flex gap-4 shrink-0">
          <button
            onClick={onClose}
            className="flex-1 h-14 bg-white/8 hover:bg-white/12 text-white text-[16px] font-semibold rounded-[28px] border border-white/15 transition-all active:scale-95"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 h-14 bg-[#1d546d] hover:bg-[#1d546d]/90 text-white text-[16px] font-semibold rounded-[28px] shadow-lg shadow-[#1d546d]/20 flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
