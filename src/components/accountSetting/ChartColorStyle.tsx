import { useEffect, useState } from "react";

import { Palette, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

import { updateChartThemeAction } from "@/app/actions/userSettings";
import { useChartThemeStore } from "@/stores/useChartThemeStore";

export const chartColorThemes = [
  {
    id: "default",
    label: "Default",
    accent: "accent-blue-500",
    colors: ["bg-[#1E546D]", "bg-[#3B82F6]", "bg-[#EAB308]", "bg-[#6B7280]", "bg-[#22C55E]"],
    palette: ["#1E546D", "#3B82F6", "#EAB308", "#6B7280", "#22C55E"],
  },
  {
    id: "soft",
    label: "Soft Theme",
    accent: "accent-purple-500",
    colors: ["bg-[#8B5CF6]", "bg-[#EC4899]", "bg-[#F59E0B]", "bg-[#10B981]", "bg-[#06B6D4]"],
    palette: ["#8B5CF6", "#EC4899", "#F59E0B", "#10B981", "#06B6D4"],
  },
  {
    id: "high-contrast",
    label: "High Contrast",
    accent: "accent-red-500",
    colors: ["bg-[#FF0000]", "bg-[#0000FF]", "bg-[#FFFF00]", "bg-[#00FF00]", "bg-[#FF00FF]"],
    palette: ["#FF0000", "#0000FF", "#FFFF00", "#00FF00", "#FF00FF"],
  },
  {
    id: "colorblind",
    label: "Colorblind Friendly",
    accent: "accent-blue-500",
    colors: ["bg-[#0173B2]", "bg-[#DE8F05]", "bg-[#029E73]", "bg-[#CC78BC]", "bg-[#ECE133]"],
    palette: ["#0173B2", "#DE8F05", "#029E73", "#CC78BC", "#ECE133"],
  },
];

const legend = [
  { label: "US Stocks", value: "64%", color: "#f472b6" },
  { label: "Bonds", value: "15%", color: "#c084fc" },
  { label: "Alternatives", value: "8%", color: "#fb923c" },
  { label: "Cash", value: "0.5%", color: "#4ade80" },
  { label: "Non-US Stocks", value: "12.5%", color: "#22d3ee" },
];

// Donut chart segments
function DonutChart({ palette }: { palette: string[] }) {
  const segments = [
    { pct: 64, color: palette[0] ?? "#A855F7" },
    { pct: 15, color: palette[1] ?? "#f472b6" },
    { pct: 8, color: palette[2] ?? "#fb923c" },
    { pct: 0.5, color: palette[3] ?? "#22c55e" },
    { pct: 12.5, color: palette[4] ?? "#22d3ee" },
  ];

  const r = 54;
  const cx = 70;
  const cy = 70;
  const strokeWidth = 16;
  const circumference = 2 * Math.PI * r;

  let cumulativePct = 0;
  const arcs = segments.map((seg) => {
    const offset = circumference * (1 - cumulativePct / 100);
    const dash = (seg.pct / 100) * circumference;
    cumulativePct += seg.pct;
    return { ...seg, offset, dash };
  });

  return (
    <svg width="140" height="140" viewBox="0 0 140 140">
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="#27272a"
        strokeWidth={strokeWidth}
      />
      {arcs.map((arc, i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={arc.color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${arc.dash} ${circumference - arc.dash}`}
          strokeDashoffset={arc.offset}
          strokeLinecap="butt"
          style={{ transform: "rotate(-90deg)", transformOrigin: `${cx}px ${cy}px` }}
        />
      ))}
      <text
        x={cx}
        y={cy - 6}
        textAnchor="middle"
        fill="white"
        fontSize="20"
        fontWeight="700"
        fontFamily="sans-serif"
      >
        100%
      </text>
      <text
        x={cx}
        y={cy + 11}
        textAnchor="middle"
        fill="#71717a"
        fontSize="9"
        fontFamily="sans-serif"
        letterSpacing="1"
      >
        ALLOCATED
      </text>
    </svg>
  );
}

export default function ChartColorStyle() {
  const globalThemeId = useChartThemeStore((state) => state.activeThemeId);
  const saveThemeId = useChartThemeStore((state) => state.setActiveThemeId);
  
  const [selected, setSelected] = useState(globalThemeId || "soft");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Optionally synchronize if background state somehow changes
    if (globalThemeId && !selected) setSelected(globalThemeId);
  }, [globalThemeId]);

  const activeTheme = chartColorThemes.find((t) => t.id === selected);

  const handleSaveTheme = async () => {
    setIsSaving(true);
    saveThemeId(selected);
    try {
      await updateChartThemeAction(selected);
      toast.success("Chart color style updated successfully");
    } catch (e: any) {
      toast.error(e.message || "Failed to update color scheme");
    } finally {
      setIsSaving(false);
    }
  };

  // Update dynamic legend colors based on active theme
  const dynamicLegend = [
    { label: "US Stocks", value: "64%", color: activeTheme?.palette[0] },
    { label: "Bonds", value: "15%", color: activeTheme?.palette[1] },
    { label: "Alternatives", value: "8%", color: activeTheme?.palette[2] },
    { label: "Cash", value: "0.5%", color: activeTheme?.palette[3] },
    { label: "Non-US Stocks", value: "12.5%", color: activeTheme?.palette[4] },
  ];

  return (
    <section className="bg-white/4 border border-white/8 rounded-xl p-6 sm:p-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="shrink-0 w-12 h-12 rounded-3xl bg-purple-500/10 border border-purple-500/40 flex items-center justify-center text-purple-500">
          <Palette className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <h3 className="text-[18px] font-semibold text-white tracking-tight">Chart Color Style</h3>
          <p className="text-[12px] font-normal text-white/50">Customize your chart color palette</p>
        </div>
      </div>

      {/* Body: two columns */}
      <div className="flex flex-col sm:flex-row gap-6 sm:gap-10 mb-6">
        {/* Left: Theme selector */}
        <div className="flex-1 space-y-4">
          <p className="text-[12px] font-medium text-white/60 uppercase ml-1">
            SELECT THEME
          </p>
          <div className="space-y-3">
            {chartColorThemes.map((theme) => {
              const isActive = selected === theme.id;
              return (
                <label
                  key={theme.id}
                  onClick={() => setSelected(theme.id)}
                  className={`flex items-center justify-between gap-3 px-5 py-3 rounded-3xl cursor-pointer transition-all border ${isActive
                    ? "border-purple-500/40 bg-purple-500/10 shadow-[0_8px_16px_rgba(168,85,247,0.15)]"
                    : "border-zinc-700/50 bg-[#1a1a20] hover:bg-zinc-800/50"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${isActive ? "border-purple-500" : "border-zinc-700"
                        }`}
                    >
                      {isActive && (
                        <div className="w-2 h-2 rounded-full bg-purple-500" />
                      )}
                    </div>
                    <span
                      className={`text-[14px] font-medium ${isActive ? "text-white" : "text-zinc-400"
                        }`}
                    >
                      {theme.label}
                    </span>
                  </div>
                  {/* Color dots */}
                  <div className="flex gap-1">
                    {theme.colors.map((c, i) => (
                      <span key={i} className={`w-3.5 h-3.5 rounded-full border border-black/20 ${c}`} />
                    ))}
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* Right: Preview */}
        <div className="flex-1 space-y-4">
          <p className="text-[12px] font-medium text-white/60 uppercase ml-1">
            PREVIEW
          </p>
          <div className="rounded-2xl border border-white/8 p-6 flex flex-col items-center gap-6 bg-white/2">
            {/* Donut */}
            <DonutChart palette={activeTheme?.palette ?? []} />

            {/* Legend */}
            <div className="w-full space-y-2">
              {dynamicLegend.map((item) => (
                <div key={item.label} className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-zinc-500 font-medium">{item.label}</span>
                  </div>
                  <span className="text-white font-bold">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="pt-2">
        <button 
          onClick={handleSaveTheme}
          disabled={isSaving}
          className="w-full sm:w-auto h-11 px-8 bg-[#A855F7] hover:bg-purple-600 text-white text-[15px] font-semibold rounded-full shadow-[0_10px_20px_rgba(168,85,247,0.2)] transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          <span>{isSaving ? "Saving..." : "Save Color Theme"}</span>
        </button>
      </div>
    </section>
  );
}