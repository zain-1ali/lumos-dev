"use client";

import { useEffect, useState } from "react";

import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** Minimal row context for editing target % (avoids circular import with PortfolioTable). */
export interface TargetAllocationRowContext {
  id: string;
  symbol: string;
  name: string;
  /** e.g. "12.5%" */
  target: string;
}

interface EditTargetAllocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  row: TargetAllocationRowContext | null;
  onSave: (assetId: string, value: number) => void | Promise<void>;
}

export default function EditTargetAllocationModal({
  isOpen,
  onClose,
  row,
  onSave,
}: EditTargetAllocationModalProps) {
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (row && isOpen) {
      setValue(row.target.replace("%", "").trim());
    }
  }, [row, isOpen]);

  const handleOpenChange = (open: boolean) => {
    if (!open && !saving) onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!row) return;
    const num = parseFloat(value);
    if (Number.isNaN(num) || num < 0 || num > 100) return;
    const prev = parseFloat(row.target.replace("%", "").trim());
    if (!Number.isNaN(prev) && num === prev) {
      onClose();
      return;
    }
    setSaving(true);
    try {
      await Promise.resolve(onSave(row.id, num));
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        closeDisabled={saving}
        onPointerDownOutside={(e) => {
          if (saving) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (saving) e.preventDefault();
        }}
        className="border-white/15 bg-[#0d0d0f] text-white sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle className="text-white">Edit target allocation</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Set the portfolio weight you are targeting for this holding. Targets
            across all positions should sum to 100% before executing a full
            rebalance.
          </DialogDescription>
        </DialogHeader>

        {row && (
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <p className="text-[13px] font-bold text-white">{row.symbol}</p>
              <p className="text-[12px] text-zinc-500 line-clamp-2">{row.name}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="target-allocation-pct" className="text-zinc-300">
                Target allocation (%)
              </Label>
              <div className="flex max-w-xs items-center gap-2">
                <Input
                  id="target-allocation-pct"
                  type="text"
                  inputMode="decimal"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  disabled={saving}
                  className="w-28 border-zinc-700 bg-zinc-900/80 text-left text-white tabular-nums"
                  placeholder="0.0"
                />
                <span className="text-sm text-zinc-500 shrink-0">%</span>
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                className={cn(
                  "border-zinc-600 bg-transparent text-white hover:bg-white/10",
                  saving && "pointer-events-none opacity-40",
                )}
                disabled={saving}
                aria-busy={saving}
                onClick={() => onClose()}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-[#1d5469] text-white hover:bg-[#1d5469]/90"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  "Save"
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
