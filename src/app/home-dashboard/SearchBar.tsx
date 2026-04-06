import { useEffect, useMemo, useRef, useState } from 'react';

import { Filter, Search, } from 'lucide-react';

import { chartColorThemes } from "@/components/accountSetting/ChartColorStyle";
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import MetricsSelector from '@/modals/MetricsSelector';
import { useChartThemeStore } from "@/stores/useChartThemeStore";

interface SearchBarProps {
  onAdd: () => void;
  isHidden?: boolean;
  onSearchActive?: (isActive: boolean) => void;
  selectedMetrics: string[];
  onMetricsChange: (metrics: string[]) => void;
  assets: any[]; // Data from the same source as PortfolioTable
}

export default function SearchBar({ onAdd, isHidden, onSearchActive, selectedMetrics, onMetricsChange, assets }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isMetricsOpen, setIsMetricsOpen] = useState(false);
  const selectorRef = useRef<HTMLDivElement>(null);

  const activeThemeId = useChartThemeStore((state) => state.activeThemeId);
  const activeTheme = chartColorThemes.find((t) => t.id === activeThemeId) || chartColorThemes[0];

  // Helper to get color of asset class based on theme
  const getAssetColor = (assetClass: string) => {
    const classMap: Record<string, number> = {
      "US Stocks": 0,
      "Bonds": 1,
      "Alternatives": 2,
      "Cash": 3,
      "Non-US Stocks": 4
    };
    const index = classMap[assetClass] ?? 0;
    return activeTheme.palette[index];
  };

  // Debouncing logic
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300); // 300ms delay
    return () => clearTimeout(timer);
  }, [query]);

  const results = useMemo(() => {
    if (!debouncedQuery) return [];
    const q = debouncedQuery.toLowerCase();
    return assets.filter(
      (r) => 
        r.symbol?.toLowerCase().includes(q) || 
        r.name?.toLowerCase().includes(q)
    ).slice(0, 10); // Increased limit for better visibility
  }, [debouncedQuery, assets]);

  const hasResults = results.length > 0;

  useEffect(() => {
    onSearchActive?.(hasResults);
  }, [hasResults, onSearchActive]);

  // Click outside handler for metrics selector
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectorRef.current && !selectorRef.current.contains(event.target as Node)) {
        setIsMetricsOpen(false);
      }
    };
    if (isMetricsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMetricsOpen]);

  return (
    <>
      <style jsx global>{`
        .dropdown-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .dropdown-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .dropdown-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .dropdown-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
      {/* full-screen blur/backdrop when dropdowns open */}
      {(hasResults || (debouncedQuery && !hasResults) || isMetricsOpen) && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-[4px] z-[80] animate-in fade-in duration-300"
          onClick={() => {
            setQuery('');
            setIsMetricsOpen(false);
          }}
        />
      )}
      <div className={`mb-6 relative z-[90] transition-opacity duration-200 ${isHidden ? 'opacity-0 pointer-events-none' : ''}`}>  {/* container for dropdown positioning */}
        <div className="flex flex-col gap-3 pt-3 bg-[#09090b] border border-zinc-500/30 rounded-[22px] sm:rounded-xl shadow-2xl">
          <div className='flex items-center gap-3 px-4'>
            <div className="relative flex-1 w-full h-11">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 w-[16px]" />
              <Input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (e.target.value) setIsMetricsOpen(false);
                }}
                placeholder="Search by symbol, name or CUSIP"
                className="w-full h-full bg-[#121214] text-zinc-200 pl-11 rounded-full border border-white/10 text-sm"
              />
              {/* dropdown list */}
              {debouncedQuery && !hasResults && (
                <div className="absolute left-0 top-full mt-2 w-full bg-[#1c1c21] backdrop-blur-md border border-white/20 rounded-2xl shadow-[0_10px_20px_rgba(0,0,0,0.5)] p-8 text-center text-zinc-500">
                   <div className="flex flex-col items-center gap-3">
                     <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                        <Search className="w-5 h-5 text-zinc-600" />
                     </div>
                     <p className="text-[14px] font-medium tracking-tight">No matching assets found</p>
                     <p className="text-[12px] opacity-60">Try searching for a different symbol or name</p>
                   </div>
                </div>
              )}

              {hasResults && (
                <div className="absolute left-0 top-full mt-2 w-full bg-[#1c1c21] backdrop-blur-md border border-white/20 rounded-2xl shadow-[0_10px_20px_rgba(0,0,0,0.5)] overflow-y-auto max-h-[300px] dropdown-scrollbar">
                  {results.map((r, idx) => (
                    <div
                      key={r.symbol}
                      className={cn(
                        "flex items-center justify-between px-6 py-4 cursor-pointer transition-colors group",
                        idx === 0 ? "bg-white/[0.03] backdrop-blur-md" : "bg-transparent hover:bg-white/[0.02]",
                        idx !== results.length - 1 && "border-b border-white/[0.05]"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-2 h-2 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.2)]"
                          style={{ backgroundColor: getAssetColor(r.assetClass) }}
                        />
                        <div>
                          <span className="font-bold text-[14px] text-white tracking-tight">{r.symbol}</span>
                          <span className="text-white/30 text-[14px] ml-2">— {r.name}</span>
                        </div>
                      </div>
                      <span
                        className="text-[11px] font-semibold px-3 py-1 rounded-2xl border transition-colors"
                        style={{ 
                          backgroundColor: `${getAssetColor(r.assetClass)}15`,
                          borderColor: `${getAssetColor(r.assetClass)}30`,
                          color: getAssetColor(r.assetClass)
                        }}
                      >
                        {r.assetClass}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Filter Toggle */}
            <div className="relative" ref={selectorRef}>
              <button 
                onClick={() => {
                  const newState = !isMetricsOpen;
                  setIsMetricsOpen(newState);
                  if (newState) setQuery(''); // Clear search results when opening metrics
                }}
                className={cn(
                   "w-11 sm:w-16 h-11 flex items-center justify-center rounded-3xl transition-all border",
                   isMetricsOpen 
                     ? "bg-[#3B82F6] border-[#3B82F6] text-white shadow-lg shadow-blue-500/20 scale-95" 
                     : "bg-[#3B82F6] hover:bg-blue-400 border-[#3B82F6] text-white shadow-lg shadow-blue-500/10"
                )}
              >
                <Filter className="w-4 h-4" />
              </button>

              <MetricsSelector 
                isOpen={isMetricsOpen}
                onClose={() => setIsMetricsOpen(false)}
                selectedMetrics={selectedMetrics}
                onApply={onMetricsChange}
              />
            </div>

          </div>
          <div className='flex items-center pb-5'>
            <p className="text-[10px] sm:text-[12px] text-[#FFFFFF]/40 pl-6 font-normal">
              Tip: Enter symbols separated by commas to add multiple securities
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
