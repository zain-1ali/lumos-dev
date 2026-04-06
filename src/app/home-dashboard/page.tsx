'use client'
import React, { useEffect, useState } from 'react';

import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import {
  executeRebalanceAction,
  normalizePortfolioTargetsAction,
  updateAssetTargetAction,
} from '@/app/actions/assets';
import { refreshMarketDataAction } from '@/app/actions/market';
import ChatToggleButton from '@/buttons/ChatToggleButton';
import { AIChat } from '@/components/ai/AIChat';
import AllocationOverviewCard from '@/components/ui/Allocationoverviewcard';
import { Card } from "@/components/ui/card";
import RiskProfileCard from '@/components/ui/RiskProfileCard';
import { exportPortfolioToPDF } from '@/lib/exportUtils';
import {
  computeTradeRecommendations,
  resolveDisplayTradeAction,
  type TradeRecommendation,
  toDecimal,
} from '@/lib/portfolioEngine';
import AccountSettingsModal from '@/modals/AccountSettingsModal';
import AddSecurityModal from '@/modals/AddSecurityModal';
import LogoutModal from '@/modals/LogoutModal';
import PortfolioSnipModal from '@/modals/PortfolioSnipModal';
import TradeHistoryModal from '@/modals/TradeHistoryModal';

import Header from './Header';
import PortfolioTable, { RowData } from './PortfolioTable';
import SearchBar from './SearchBar';
// new child components
import Sidebar from './Sidebar';
import SummarySection from './SummarySection';

export default function RebalancingDashboard() {
  const [isModalOpen, setModalOpen] = useState(false);
  const [isChatOpen, setChatOpen] = useState(false);
  const [isTradeHistoryOpen, setIsTradeHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isSnipModalOpen, setIsSnipModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // mobile sidebar
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);

  const scrollToTop = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(['morningstar', 'zacks']);

  const [assets, setAssets] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [isLoadingAssets, setIsLoadingAssets] = useState(true);

  const [summary, setSummary] = useState<{
    totalValue: number;
    totalBuy: number;
    totalSell: number;
    totalAssets: number;
    breakdown: Record<string, number>;
    weightedBeta: number;
    targetAllocationSum: number;
    targetsValid: boolean;
    tradeRecommendations: TradeRecommendation[];
  }>({
    totalValue: 0,
    totalBuy: 0,
    totalSell: 0,
    totalAssets: 0,
    breakdown: {},
    weightedBeta: 1.0,
    targetAllocationSum: 0,
    targetsValid: true,
    tradeRecommendations: [],
  });

  const isAnyModalOpen = isModalOpen || isTradeHistoryOpen || isSettingsOpen || isLogoutOpen || isSnipModalOpen;

  const fetchAssets = async (page: number) => {
    setIsLoadingAssets(true);
    try {
      const res = await fetch(`/api/portfolio-assets?page=${page}&limit=${pageSize}`);
      if (res.ok) {
        const result = await res.json();
        setAssets(result.data);
        setTotalCount(result.total);
        setTotalPages(result.totalPages);
      }
    } catch (error) {
      console.error("Failed to fetch assets:", error);
    } finally {
      setIsLoadingAssets(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const res = await fetch('/api/portfolio/summary');
      if (res.ok) {
        const data = await res.json();
        setSummary({
          totalValue: data.totalValue ?? 0,
          totalBuy: data.totalBuy ?? 0,
          totalSell: data.totalSell ?? 0,
          totalAssets: data.totalAssets ?? 0,
          breakdown: data.breakdown ?? {},
          weightedBeta: data.weightedBeta ?? 1,
          targetAllocationSum: data.targetAllocationSum ?? 0,
          targetsValid: data.targetsValid ?? true,
          tradeRecommendations: data.tradeRecommendations ?? [],
        });
      }
    } catch (error) {
      console.error("Failed to fetch summary:", error);
    }
  };

  useEffect(() => {
    fetchAssets(currentPage);
    fetchSummary();
  }, [currentPage, isSnipModalOpen]);


  const handleUpdateTarget = async (id: string, value: number) => {
    try {
      await updateAssetTargetAction(id, value);
      fetchAssets(currentPage);
      fetchSummary();
      toast.success("Target allocation updated");
    } catch (error: any) {
      toast.error(error.message || "Failed to update target");
    }
  };

  const handleRefreshPrices = async () => {
    try {
      await refreshMarketDataAction();
      fetchAssets(currentPage);
      fetchSummary();
      toast.success("Market prices updated (Simulated)");
    } catch (error: any) {
      toast.error(error.message || "Failed to refresh prices");
    }
  };

  const handleExecuteRebalance = async () => {
    try {
      await executeRebalanceAction();
      fetchAssets(currentPage);
      fetchSummary();
      toast.success("Rebalance executed successfully");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to execute rebalance";
      toast.error(message);
    }
  };

  const handleNormalizeTargets = async () => {
    try {
      await normalizePortfolioTargetsAction();
      await fetchAssets(currentPage);
      await fetchSummary();
      toast.success("Target allocations normalized to total 100%");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to normalize targets";
      toast.error(message);
    }
  };

  const handleMenuSelect = (name: string) => {
    if (name === 'Portfolio') scrollToTop();
    if (name === 'Trade History') setIsTradeHistoryOpen(true);
    if (name === 'Account Settings') setIsSettingsOpen(true);
  };

  const handleExport = async () => {
    try {
      // Fetch ALL assets for the export, not just the current page
      const res = await fetch(`/api/portfolio-assets?page=1&limit=1000`);
      if (res.ok) {
        const result = await res.json();
        exportPortfolioToPDF(result.data, summary);
        toast.success("Portfolio exported to PDF");
      } else {
        throw new Error("Failed to fetch assets for export");
      }
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Failed to export PDF");
    }
  };

  const recById = React.useMemo(() => {
    return new Map(
      (summary.tradeRecommendations ?? []).map((r) => [r.assetId, r]),
    );
  }, [summary.tradeRecommendations]);

  // Map real database assets to table format (Decimal.js engine + analyst heuristics)
  const tableData: RowData[] = assets.map((a: Record<string, unknown>) => {
    const zacksValue = (a.zacksRating as number) || 0;
    const targetAllocation = (a.targetAllocation as number) || 0;
    const totalDec = toDecimal(summary.totalValue);

    let rec = recById.get(a.id as string);
    if (!rec && !totalDec.isZero()) {
      const [one] = computeTradeRecommendations(
        [
          {
            id: String(a.id),
            symbol: (a.symbol as string) || null,
            name: (a.name as string) || "",
            quantity: Number(a.quantity) || 0,
            price: Number(a.price) || 0,
            totalValue: Number(a.totalValue) || 0,
            targetAllocation,
            betaValue: (a.betaValue as number) ?? null,
            assetClass: (a.assetClass as string) || null,
          },
        ],
        totalDec,
      );
      rec = one;
    }

    const stub: TradeRecommendation = rec ?? {
      assetId: String(a.id),
      symbol: String(a.symbol ?? ""),
      currentAllocationPct: 0,
      targetAllocationPct: targetAllocation,
      deltaAllocationPct: 0,
      dollarAmount: 0,
      side: "hold",
      quantityToTrade: 0,
      projectedAllocationPct: targetAllocation,
    };

    const { action, variant } = resolveDisplayTradeAction(stub, {
      zacksRating: zacksValue,
      recommendation: (a.recommendation as string) || "",
      positionMarketValue: Number(a.totalValue) || 0,
      price: Number(a.price) || 1,
    });


    const zacksLabels: Record<number, { label: string, color: string, bg: string, border: string }> = {
      0: { label: 'N/A', color: 'text-zinc-500', bg: 'bg-zinc-500/10', border: 'border-zinc-800' },
      1: { label: 'Strong Buy', color: 'text-[#22C55E]', bg: 'bg-[#22C55E]/30', border: 'border-[#22C55E]' },
      2: { label: 'Buy', color: 'text-[#22C55E]', bg: 'bg-[#22C55E]/30', border: 'border-[#22C55E]' },
      3: { label: 'Hold', color: 'text-[#EAB308]', bg: 'bg-[#EAB308]/30', border: 'border-[#EAB308]' },
      4: { label: 'Sell', color: 'text-[#EF4444]', bg: 'bg-[#EF4444]/30', border: 'border-[#EF4444]' },
      5: { label: 'Strong Sell', color: 'text-[#EF4444]', bg: 'bg-[#EF4444]/30', border: 'border-[#EF4444]' },
    };
    const zacksInfo = zacksLabels[zacksValue] || zacksLabels[0];

    return {
      id: String(a.id),
      symbol: (a.symbol as string) || String(a.name ?? "").split(" ")[0] || "?",
      name: String(a.name ?? ""),
      assetClass: (a.assetClass as string) || "US Stocks",
      assetColor: a.assetClass === "Bonds" ? "bg-blue-400" : "bg-green-500",
      allocation: `${stub.currentAllocationPct.toFixed(1)}%`,
      qty: String(a.quantity ?? ""),
      value: `$${Number(a.totalValue).toLocaleString()}`,
      target: `${targetAllocation.toFixed(1)}%`,
      morningstar: (a.morningstarRating as number) || 0,
      zacks: zacksValue,
      zacksLabel: zacksInfo.label,
      zacksColor: zacksInfo.color,
      zackbg: zacksInfo.bg,
      zacksborder: zacksInfo.border,
      price: Number(a.price) || 0,
      action,
      variant,
      pe: (a.peRatio as number) || undefined,
      beta: (a.betaValue as number) || undefined,
    };
  });

  return (
    <div className="flex h-screen bg-[#050505] text-white overflow-hidden font-sans">

      {/* Sidebar Overlay (Mobile Only) */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onSelectItem={handleMenuSelect}
        onLogout={() => setIsLogoutOpen(true)}
        onLogoClick={scrollToTop}
      />

      <div className="flex-1 flex flex-col overflow-hidden w-full">
        <Header
          onMenuClick={() => setIsSidebarOpen(true)}
          onSnip={() => setIsSnipModalOpen(true)}
          onExport={handleExport}
          onProfileClick={() => setIsSettingsOpen(true)}
          onRefresh={handleRefreshPrices}
        />

        <main 
          ref={scrollContainerRef}
          className="flex-1 p-4 sm:p-8 overflow-y-auto overflow-x-hidden"
        >
          <div className="max-w-[1440px] mx-auto w-full">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
              <Card className="bg-[#FFFFFF]/5 border-white/20 shadow-2xl rounded-[24px]">
                <RiskProfileCard
                  totalValue={summary.totalValue}
                  totalAssets={totalCount}
                  breakdown={summary.breakdown || {}}
                  weightedBeta={summary.weightedBeta || 1.0}
                />
              </Card>
              <Card className="relative overflow-hidden rounded-[24px] text-white border border-white/20 bg-[#FFFFFF]/15 [background:radial-gradient(ellipse_at_100%_100%,_#0a1e2e1a_0%,_#070c10_10%)]">
                <AllocationOverviewCard
                  totalValue={summary.totalValue}
                  breakdown={summary.breakdown || {}}
                />
              </Card>
            </div>

            <SearchBar 
              onAdd={() => setModalOpen(true)} 
              isHidden={isModalOpen || isChatOpen || isTradeHistoryOpen || isSettingsOpen || isLogoutOpen || isSidebarOpen} 
              onSearchActive={setIsSearchActive} 
              selectedMetrics={selectedMetrics}
              onMetricsChange={setSelectedMetrics}
              assets={tableData}
            />


            {isLoadingAssets ? (
              <div className="w-full h-64 bg-white/5 border border-white/10 rounded-xl flex flex-col items-center justify-center space-y-4 animate-pulse">
                <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
                <p className="text-zinc-500 font-medium">Loading your portfolio data...</p>
              </div>
            ) : (
              <PortfolioTable
                data={tableData}
                onUpdateTarget={handleUpdateTarget}
                onAssetUpdated={() => { fetchAssets(currentPage); fetchSummary(); }}
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
                onPageChange={setCurrentPage}
                pageSize={pageSize}
                selectedMetrics={selectedMetrics}
                totalPortfolioValue={summary.totalValue}
              />
            )}


            <SummarySection
              totalValue={summary.totalValue}
              totalBuy={summary.totalBuy}
              totalSell={summary.totalSell}
              targetAllocationSum={summary.targetAllocationSum}
              targetsValid={summary.targetsValid}
              onNormalizeTargets={handleNormalizeTargets}
              onExecute={handleExecuteRebalance}
            />
          </div>
        </main>
      </div>

      <LogoutModal isOpen={isLogoutOpen} onClose={() => setIsLogoutOpen(false)} />
      <AddSecurityModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} onAssetAdded={() => { fetchAssets(currentPage); fetchSummary(); }} />
      <TradeHistoryModal isOpen={isTradeHistoryOpen} onClose={() => setIsTradeHistoryOpen(false)} />
      <AccountSettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <PortfolioSnipModal isOpen={isSnipModalOpen} onClose={() => setIsSnipModalOpen(false)} />
      <AIChat isOpen={isChatOpen && !isAnyModalOpen} onClose={() => setChatOpen(false)} />
      <ChatToggleButton isOpen={isChatOpen} onClick={() => setChatOpen(!isChatOpen)} isHidden={isAnyModalOpen} />
    </div>
  );
}


