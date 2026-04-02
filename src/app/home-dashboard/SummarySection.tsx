import React from 'react';

import { DollarSign, TrendingDown, TrendingUp } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import ExecuteRebalanceModal from '@/modals/ExecuteRebalanceModal';

interface StatProps {
  icon: React.ElementType;
  label: string;
  value: string;
  color?: string;
  labelColor?: string;
  size?: number;
}

function SummaryStat({ icon: Icon, label, value, color = "text-white", labelColor = "text-zinc-500", size }: StatProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Icon className={cn("w-4 h-4", labelColor)} />
        <span className={cn("text-[9px] sm:text-[12px] font-normal opacity-70", labelColor)}>{label}</span>
      </div>
      <p className={cn("text-xl sm:text-2xl font-bold tracking-tighter", color)}>{value}</p>
    </div>
  );
}

interface SummarySectionProps {
  totalValue: number;
  totalBuy: number;
  totalSell: number;
  targetAllocationSum: number;
  targetsValid: boolean;
  onNormalizeTargets: () => void | Promise<void>;
  onExecute: () => void;
}

export default function SummarySection({
  totalValue,
  totalBuy,
  totalSell,
  targetAllocationSum,
  targetsValid,
  onNormalizeTargets,
  onExecute,
}: SummarySectionProps) {
  const [rebalanceOpen, setRebalanceOpen] = React.useState(false);
  const [normalizing, setNormalizing] = React.useState(false);

  const netImpact = totalBuy - totalSell;

  const handleNormalize = async () => {
    setNormalizing(true);
    try {
      await onNormalizeTargets();
    } finally {
      setNormalizing(false);
    }
  };

  return (
    <>
      <ExecuteRebalanceModal
        isOpen={rebalanceOpen}
        onClose={() => setRebalanceOpen(false)}
        onConfirm={() => {
          onExecute();
          setRebalanceOpen(false);
        }}
        buyTotal={totalBuy}
        sellTotal={totalSell}
      />

      <div className="mt-8">
        <div className="bg-white/5 border border-white/20 shadow-2xl rounded-[24px] p-6 sm:p-8">
          <h3 className="text-[18px] font-semibold text-zinc-100 mb-8 tracking-tight">Rebalancing Summary</h3>

          {!targetsValid && (
            <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-[13px] text-amber-100/90 leading-snug">
                Target allocations sum to{" "}
                <span className="font-semibold tabular-nums">
                  {targetAllocationSum.toFixed(2)}%
                </span>
                . Rebalancing requires a total of{" "}
                <span className="font-semibold">100%</span> (±0.05%). Normalize
                proportionally or edit individual targets.
              </p>
              <Button
                type="button"
                variant="outline"
                disabled={normalizing}
                onClick={() => void handleNormalize()}
                className="shrink-0 border-amber-500/40 text-black hover:bg-amber-500/20"
              >
                {normalizing ? "Normalizing…" : "Normalize to 100%"}
              </Button>
            </div>
          )}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
            <SummaryStat icon={DollarSign} label="Total Portfolio Value" value={`$${totalValue.toLocaleString()}`} />
            <SummaryStat icon={TrendingUp} label="Total Buy Orders" value={`$${totalBuy.toLocaleString()}`} color="text-[#22c55e]" labelColor="text-[#22c55e]" />
            <SummaryStat icon={TrendingDown} label="Total Sell Orders" value={`$${totalSell.toLocaleString()}`} color="text-[#ef4444]" labelColor="text-[#ef4444]" />
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-medium text-zinc-500">Net Impact</span>
              </div>
              <p className={cn("text-xl sm:text-2xl font-bold", netImpact >= 0 ? "text-white" : "text-zinc-400")}>
                {netImpact >= 0 ? "+" : "-"}${Math.abs(netImpact).toLocaleString()}
              </p>
            </div>
          </div>
          <Button
            onClick={() => setRebalanceOpen(true)}
            className="w-full h-14 bg-blue-600 hover:bg-blue-500 text-white font-bold text-[16px] rounded-full shadow-2xl shadow-blue-600/20 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
          >
            Execute Rebalance
          </Button>
        </div>
      </div>
    </>
  );
}
