'use client';
import { useState } from 'react';

import { ChevronLeft, ChevronRight, Loader2, Pencil } from 'lucide-react';

import StarRating from '@/components/StartRating';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import EditAssetModal from '@/modals/EditAssetModal';
import EditTargetAllocationModal from '@/modals/EditTargetAllocationModal';

export interface RowData {
  id: string;
  symbol: string;
  name: string;
  assetClass: string;
  assetColor?: string;
  allocation: string;
  qty: string;
  value: string;
  target: string;
  price?: number;
  morningstar?: number;
  zacks?: number;
  zacksLabel?: string;
  zacksColor?: string;
  zackbg?: string;
  zacksborder?: string;
  action: string;
  variant: 'buy' | 'sell';
  pe?: number;
  beta?: number;
}

interface PortfolioTableProps {
  data: RowData[];
  onUpdateTarget?: (id: string, value: number) => void | Promise<void>;
  onAssetUpdated?: () => void;
  currentPage: number;
  totalPages: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  selectedMetrics: string[];
  totalPortfolioValue: number;
}

export default function PortfolioTable({
  data,
  onUpdateTarget,
  onAssetUpdated,
  currentPage,
  totalPages,
  totalCount,
  onPageChange,
  pageSize,
  selectedMetrics,
  totalPortfolioValue
}: PortfolioTableProps) {
  const startIdx = (currentPage - 1) * pageSize + 1;
  const endIdx = Math.min(currentPage * pageSize, totalCount);

  const [editingAsset, setEditingAsset] = useState<RowData | null>(null);
  const [targetModalRow, setTargetModalRow] = useState<RowData | null>(null);
  const [pendingTargetIds, setPendingTargetIds] = useState(() => new Set<string>());

  const handleEditClick = (row: RowData) => {
    setEditingAsset(row);
  };

  const handleSaved = () => {
    setEditingAsset(null);
    onAssetUpdated?.();
  };

  const startTargetSave = (id: string) => {
    setPendingTargetIds((prev) => new Set(prev).add(id));
  };

  const endTargetSave = (id: string) => {
    setPendingTargetIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const showMorningstar = selectedMetrics.includes('morningstar');
  const showZacks = selectedMetrics.includes('zacks');
  const showPE = selectedMetrics.includes('pe');
  const showBeta = selectedMetrics.includes('beta');

  return (
    <TooltipProvider delayDuration={400}>
      <>
      <div className="w-full border border-white/15 rounded-xl overflow-hidden shadow-2xl [background:radial-gradient(ellipse_at_0%_0%,_#12121c_0%,_#0d0d0f_50%)]">
        <div className="overflow-x-auto">
          <Table className="min-w-[800px] lg:min-w-full">
            <TableHeader>
              <TableRow className="border-zinc-800/60 hover:bg-transparent">
                {/* edit icon column */}
                <TableHead className="w-10 pl-4" />
                <TableHead className="text-[13px] text-white/60 font-semibold h-14 pl-2 w-[160px]">
                  Security
                </TableHead>
                <TableHead className="text-[13px] text-white/60 font-semibold h-14 text-start">
                  Asset Class
                </TableHead>
                <TableHead className="text-[13px] text-white/60 font-semibold h-14 text-end">
                  Allocation
                </TableHead>
                <TableHead className="text-[13px] text-white/60 font-semibold h-14 text-end">
                  Quantity
                </TableHead>
                <TableHead className="text-[13px] text-white/60 font-semibold h-14 text-end">
                  Market Value
                </TableHead>
                <TableHead className="text-[13px] text-white/60 font-semibold h-14 text-end">
                  Target Allocation
                </TableHead>
                
                {showMorningstar && (
                  <TableHead className="text-[13px] text-white/60 font-semibold h-14 text-center">
                    Morningstar
                  </TableHead>
                )}
                {showZacks && (
                  <TableHead className="text-[13px] text-white/60 font-semibold h-14 text-center">
                    Zacks
                  </TableHead>
                )}
                {showPE && (
                  <TableHead className="text-[13px] text-white/60 font-semibold h-14 text-center">
                    P/E Ratio
                  </TableHead>
                )}
                {showBeta && (
                  <TableHead className="text-[13px] text-white/60 font-semibold h-14 text-center">
                    Beta
                  </TableHead>
                )}
                <TableHead className="text-[13px] text-white/60 font-semibold h-14 text-right pr-8">
                  Trade Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={15} className="h-64 text-center text-zinc-500">
                    No assets found. Upload a portfolio screenshot to get started.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((row) => (
                  <TableRow key={row.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/20 group">

                    {/* Edit Button */}
                    <TableCell className="py-3 pl-4">
                      <button
                        onClick={() => handleEditClick(row)}
                        className="w-7 h-7 rounded-full border-2 border-[#1D546D]/30 flex items-center justify-center text-[#1D546D] hover:bg-[#1D546D] hover:border-[#1D546D] hover:text-white transition-all"
                        title="Edit asset"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </TableCell>

                    {/* Security */}
                    <TableCell className="py-4 pl-2 align-top">
                      <div className="font-bold text-[14px] text-white leading-tight">{row.symbol}</div>
                      <div className="text-[11px] text-zinc-500 font-medium leading-tight mt-1 whitespace-normal">
                        {row.name}
                      </div>
                    </TableCell>

                    <TableCell className="py-3 text-start text-[13px] font-medium text-zinc-400">
                      <span className="inline-flex items-center gap-2">
                        {row.assetColor && <span className={cn("h-2.5 w-2.5 rounded-full", row.assetColor)} />}
                        {row.assetClass}
                      </span>
                    </TableCell>

                    <TableCell className="py-3 text-end text-[13px] font-bold text-white">{row.allocation}</TableCell>
                    <TableCell className="py-3 text-end text-[13px] font-bold text-white">{row.qty}</TableCell>
                    <TableCell className="py-3 text-end text-[13px] font-bold text-white">{row.value}</TableCell>

                    {/* Target Allocation — click opens modal; hover shows hint */}
                    <TableCell className="py-3 text-end text-[13px] font-bold text-white">
                      <div
                        className="flex items-center justify-end gap-1"
                        aria-busy={pendingTargetIds.has(row.id)}
                      >
                        {pendingTargetIds.has(row.id) ? (
                          <div className="min-w-[3.5rem] h-7 flex items-center justify-end pr-1">
                            <Loader2
                              className="w-4 h-4 animate-spin text-[#2EA1CD]"
                              aria-label="Saving target allocation"
                            />
                          </div>
                        ) : (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                type="button"
                                key={`${row.id}-${row.target}`}
                                aria-label={`Edit target allocation for ${row.symbol}`}
                                onClick={() => setTargetModalRow(row)}
                                className={cn(
                                  "inline-flex items-baseline justify-end gap-0.5 rounded-md px-2 py-1 -mr-1",
                                  "text-right tabular-nums text-white",
                                  "border border-transparent hover:border-[#2EA1CD]/40 hover:bg-[#2EA1CD]/10",
                                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EA1CD]/50",
                                  "transition-colors cursor-pointer",
                                )}
                              >
                                <span>{row.target.replace("%", "").trim()}</span>
                                <span className="text-white/60 font-medium">%</span>
                              </button>
                            </TooltipTrigger>
                            <TooltipContent
                              side="top"
                              sideOffset={6}
                              className="border border-white/10 bg-zinc-800 text-zinc-100 text-[11px]"
                            >
                              Click to edit target allocation
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                    </TableCell>

                    {/* Morningstar */}
                    {showMorningstar && (
                      <TableCell className="py-3 text-end">
                        <div className="flex items-center justify-center">
                          <StarRating rating={row.morningstar || 0} size={12} />
                        </div>
                      </TableCell>
                    )}

                    {/* Zacks */}
                    {showZacks && (
                      <TableCell className="py-3 text-center">
                        <div className="flex flex-col items-center gap-1">
                        {row.zacks !== undefined && (
                          <>
                            <span
                              className={cn(
                                "inline-flex items-center justify-center w-6 h-6 rounded-full text-[11px] font-bold border-1 transition-all",
                                row.zacksColor,
                                row.zacksColor?.replace('text-', 'border-'),
                                row.zackbg ? row.zackbg : "bg-transparent"
                              )}
                            >
                              {row.zacks}
                            </span>
                            {row.zacksLabel && (
                              <span className="text-[10px] font-medium tracking-tight text-white/30">
                                {row.zacksLabel}
                              </span>
                            )}
                          </>
                        )}
                        </div>
                      </TableCell>
                    )}

                    {/* New Metrics */}
                    {showPE && (
                      <TableCell className="py-3 text-center text-[13px] font-medium text-white">
                        {row.pe || <span className="text-white/30">—</span>}
                      </TableCell>
                    )}
                    {showBeta && (
                      <TableCell className="py-3 text-center text-[13px] font-medium text-white">
                        {row.beta || <span className="text-white/30">—</span>}
                      </TableCell>
                    )}

                    {/* Trade Action */}
                    <TableCell className="py-3 text-right pr-4">
                      {row.assetClass !== 'Cash' && row.assetClass !== 'Alternatives' && (
                        <Button size="sm" className={cn(
                          "h-8 px-4 rounded-full text-[12px] font-bold border transition-all hover:scale-105",
                          row.variant === 'buy'
                            ? "bg-[#22C55E]/30 text-[#22C55E] border-[#22C55E]/30 hover:bg-[#22C55E]/40"
                            : "bg-[#EF4444]/30 text-[#EF4444] border-[#EF4444]/30 hover:bg-[#EF4444]/40"
                        )}
                          style={{
                            boxShadow: row.variant === 'buy'
                              ? '0 0 8px rgba(34, 197, 94, 0.15), 0 2px 6px rgba(34, 197, 94, 0.1)'
                              : '0 0 8px rgba(239, 68, 68, 0.15), 0 2px 6px rgba(239, 68, 68, 0.1)',
                          }}>
                          {row.action}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-8 py-4 bg-[#FFFFFF]/5 border-t border-white/5">
          <p className="text-[13px] text-white/40 font-medium">
            Showing <span className="text-white/80 font-bold">{totalCount > 0 ? startIdx : 0}-{endIdx}</span> of <span className="text-white/80 font-bold">{totalCount}</span> securities
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
              className="p-2.5 rounded-full bg-white/5 text-white/40 hover:text-white transition-all border border-white/5 shadow-inner disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => onPageChange(page)}
                className={cn(
                  "w-9 h-9 rounded-full text-[13px] font-bold transition-all transform hover:scale-110 border border-white/5",
                  currentPage === page
                    ? "bg-[#2A7A9B] shadow-[#2A7A9B]/20 text-white shadow-[0_0_15px_rgba(26,74,107,0.4)]"
                    : "bg-white/5 text-white/40 hover:bg-white/10 hover:text-white"
                )}
              >
                {page}
              </button>
            ))}
            <button
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
              className="p-2.5 rounded-full bg-white/5 text-white/40 hover:text-white transition-all border border-white/5 shadow-inner disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Edit Asset Modal */}
      <EditAssetModal
        isOpen={!!editingAsset}
        onClose={() => setEditingAsset(null)}
        asset={editingAsset ? {
          id: editingAsset.id,
          symbol: editingAsset.symbol,
          name: editingAsset.name,
          quantity: editingAsset.qty,
          price: editingAsset.price ? `${editingAsset.price}` : editingAsset.value?.replace('$', '').replace(',', ''),
          assetClass: editingAsset.assetClass,
          target: editingAsset.target,
          allocation: editingAsset.allocation,
          totalPortfolioValue: totalPortfolioValue
        } : null}
        onSave={handleSaved}
      />

      <EditTargetAllocationModal
        isOpen={!!targetModalRow}
        onClose={() => setTargetModalRow(null)}
        row={targetModalRow}
        onSave={async (assetId, val) => {
          if (!onUpdateTarget) return;
          startTargetSave(assetId);
          try {
            await Promise.resolve(onUpdateTarget(assetId, val));
          } finally {
            endTargetSave(assetId);
          }
        }}
      />
      </>
    </TooltipProvider>
  );
}
