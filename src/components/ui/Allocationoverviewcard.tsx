'use client'
import { useEffect, useState } from "react";
import { X, ChevronRight } from "lucide-react";
import AllocationBreakdownModal from '@/modals/AllocationBreakdownModal';
import { cn } from "@/lib/utils";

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

interface AllocationOverviewCardProps {
  totalValue: number;
  breakdown: Record<string, number>;
}

import { useChartThemeStore } from "@/stores/useChartThemeStore";
import { chartColorThemes } from "@/components/accountSetting/ChartColorStyle";
import { getChartThemeAction } from "@/app/actions/userSettings";

export default function AllocationOverviewCard({ totalValue, breakdown }: AllocationOverviewCardProps) {
  const [animated, setAnimated] = useState(0);
  const [active, setActive] = useState<Allocation | null>(null);

  const activeThemeId = useChartThemeStore((state) => state.activeThemeId);
  const saveThemeId = useChartThemeStore((state) => state.setActiveThemeId);
  const matchedTheme = chartColorThemes.find((t) => t.id === activeThemeId) || chartColorThemes[1]; // fallback soft
  const palette = matchedTheme.palette;

  useEffect(() => {
    setAnimated(100);
    // Synchronize to the user's actual saved preferences immediately when this card mounts
    getChartThemeAction().then((theme) => saveThemeId(theme)).catch(() => { });
  }, [saveThemeId]);

  const assetClasses = [
    { label: "US Stocks", color: palette[0] },
    { label: "Bonds", color: palette[1] },
    { label: "Non-US Stocks", color: palette[4] },
    { label: "Alternatives", color: palette[2] },
    { label: "Cash", color: palette[3] },
  ];

  const dynamicAllocations: Allocation[] = assetClasses.map(ac => {
    const value = breakdown[ac.label] || 0;
    const percentage = totalValue > 0 ? (value / totalValue) * 100 : 0;

    // Add realistic breakdowns
    let subclassBreakdown: Breakdown[] | undefined = undefined;
    if (ac.label === "US Stocks" && percentage > 0) {
      subclassBreakdown = [
        { label: "Large Cap", percentage: parseFloat((percentage * 0.65).toFixed(1)), color: "#1a4d63" },
        { label: "Mid/Small Cap", percentage: parseFloat((percentage * 0.35).toFixed(1)), color: "#2E86AB" },
      ];
    } else if (ac.label === "Bonds" && percentage > 0) {
      subclassBreakdown = [
        { label: "Government", percentage: parseFloat((percentage * 0.6).toFixed(1)), color: "#1a4d63" },
        { label: "Corporate", percentage: parseFloat((percentage * 0.4).toFixed(1)), color: "#2E86AB" },
      ];
    }

    return {
      ...ac,
      percentage: parseFloat(percentage.toFixed(1)),
      breakdown: subclassBreakdown
    };
  });

  // SVG logic to match image perfectly
  const size = 160;
  const strokeWidth = 18; // Thicker ring
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  return (
    <div className="px-6 py-0 h-full w-full">
      <div className="transition-filter duration-200">
        <h2 className="text-white font-semibold text-[18px] mb-24">Allocation Overview</h2>

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-10 justify-center">
          {/* Donut SVG */}
          <div className="relative h-44 w-44 sm:h-48 sm:w-48 flex-shrink-0">
            {/* Background highlight for center text */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.05)_0%,_transparent_70%)] rounded-full blur-xl pointer-events-none" />
            
            <svg
              width="100%"
              height="100%"
              viewBox={`0 0 ${size} ${size}`}
              className="transform -rotate-90 drop-shadow-[0_0_20px_rgba(0,0,0,0.4)]"
            >
              {/* Background Track */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.04)"
                strokeWidth={strokeWidth}
              />
              {dynamicAllocations
                .filter(a => a.percentage > 0)
                .map((alloc, idx) => {
                  const percentageOfCircle = alloc.percentage / 100;
                  const strokeLength = percentageOfCircle * circumference;
                  const gap = 4; // Clean gaps as seen in image
                  const offset = (cumulativeOffset / 100) * circumference;
                  cumulativeOffset += alloc.percentage;

                  return (
                    <circle
                      key={idx}
                      cx={center}
                      cy={center}
                      r={radius}
                      fill="none"
                      stroke={alloc.color}
                      strokeWidth={strokeWidth}
                      strokeDasharray={`${Math.max(0, strokeLength - gap)} ${circumference}`}
                      strokeDashoffset={-offset}
                      strokeLinecap="butt" // Flat ends precisely as seen in image
                      className="transition-all duration-1000 ease-out"
                      style={{ 
                        opacity: animated / 100,
                        filter: `drop-shadow(0 0 2px ${alloc.color}20)` 
                      }}
                    />
                  );
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center  pointer-events-none">
              <div className="text-[24px] font-bold text-white">100.0%</div>
              <div className="text-[10px] text-white/40 font-medium uppercase">Allocated</div>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-col gap-4">
            {dynamicAllocations.map((alloc) => (
              <div
                key={alloc.label}
                onClick={() => alloc.breakdown && setActive(alloc)}
                className={`flex items-center justify-between gap-10 group ${alloc.breakdown ? "cursor-pointer" : "cursor-default"}`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  {alloc.breakdown && (
                    <ChevronRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-colors flex-shrink-0" />
                  )}
                  <div
                    className={cn("w-3 h-3 rounded-full flex-shrink-0 transition-transform duration-300 group-hover:scale-110", !alloc.breakdown && "ml-[20px]")}
                    style={{
                      backgroundColor: alloc.color,
                      boxShadow: `0 0 4px ${alloc.color}20`
                    }}
                  />
                  <span className="text-[14px] text-zinc-400 font-semibold group-hover:text-white transition-colors truncate">{alloc.label}</span>
                </div>
                <span className="text-[14px] text-white font-semibold">{alloc.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {active && (
        <AllocationBreakdownModal allocation={active} onClose={() => setActive(null)} inline />
      )}
    </div>
  );
}
