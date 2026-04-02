'use client'
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const GAUGE_VALUE = 100;
const MAX = 100;

function GaugeMeter({ value = 100 }) {
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    const duration = 1500;
    let startTime: number | null = null;

    const animate = (time: number) => {
      if (!startTime) startTime = time;
      const progress = Math.min((time - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setAnimated(eased * value);
      if (progress < 1) requestAnimationFrame(animate);
    };

    const raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  const cx = 100, cy = 110, r = 75;
  const HALF_CIRC = Math.PI * r; // ≈ 235.62

  // Both needle and arc are purely driven by `animated` — no CSS transitions on the arc
  const needleRotation = -180 + (animated / MAX) * 180;
  const arcOffset = HALF_CIRC - (animated / MAX) * HALF_CIRC;

  return (
    <div className="w-full flex justify-center py-3">
      <svg viewBox="0 0 200 130" className="w-full max-w-[280px] overflow-visible">
        <defs>
          <linearGradient id="riskGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22c55e" />
            <stop offset="50%" stopColor="#b58d4a" /> {/* Blend point */}
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
        </defs>

        {/* Track */}
        <path
          d="M 25 110 A 75 75 0 0 1 175 110"
          fill="none"
          stroke="#1e293b"
          strokeWidth="16"
          strokeLinecap="square"
        />

        {/* Gradient arc — NO CSS transition, driven purely by JS `animated` */}
        <path
          d="M 25 110 A 75 75 0 0 1 175 110"
          fill="none"
          stroke="url(#riskGradient)"
          strokeWidth="16"
          strokeLinecap="square"
          strokeDasharray={HALF_CIRC}
          strokeDashoffset={arcOffset}
        />

        {/* Tick labels */}
        {[0, 20, 40, 60, 80, 100].map((tick) => {
          const angle = -180 + (tick / MAX) * 180;
          const labelR = r + 18;
          const x = cx + labelR * Math.cos((angle * Math.PI) / 180);
          const y = cy + labelR * Math.sin((angle * Math.PI) / 180);
          return (
            <text
              key={tick}
              x={x}
              y={y}
              textAnchor="middle"
              fontSize="8"
              fontWeight="700"
              fill="#71717a"
            >
              {tick}
            </text>
          );
        })}

        {/* Needle — rotates around cx,cy using same `animated` value */}
        <g transform={`rotate(${needleRotation}, ${cx}, ${cy})`}>
          <path
            d={`M ${cx} ${cy - 4} L ${cx + r - 5} ${cy} L ${cx} ${cy + 4} Z`}
            fill="white"
          />
          <circle cx={cx} cy={cy} r="6" fill="white" />
        </g>

        {/* Value */}
        <text
          x={cx}
          y={cy + 35}
          textAnchor="middle"
          fontSize="22"
          fontWeight="700"
          fill="white"
          letterSpacing="-1"
        >
          {Math.round(animated)}
        </text>
      </svg>
    </div>
  );
}

interface RiskProfileCardProps {
  totalValue: number;
  totalAssets: number;
  breakdown: Record<string, number>;
  weightedBeta: number;
}

export default function RiskProfileCard({ totalValue, totalAssets, breakdown, weightedBeta }: RiskProfileCardProps) {
  const stockValue = (breakdown['US Stocks'] || 0) + (breakdown['Non-US Stocks'] || 0);
  const bondValue = breakdown['Bonds'] || 0;

  const stockPercentage = totalValue > 0 ? (stockValue / totalValue) * 100 : 0;

  // Advanced risk calculation: (Equity weight * Beta weight) - Bond stabilizer
  // Baseline 20. Beta of 1.0 adds 30 pts. 100% Equity adds 30 pts.
  const rawScore = totalAssets === 0 ? 0 : 20 + (stockPercentage * 0.4) + (weightedBeta * 20);
  const riskScore = totalAssets === 0 ? 0 : Math.min(Math.max(rawScore, 10), 99);

  const stats = [
    { value: totalAssets.toString(), label: "Total Securities" },
    { value: "$ " + (totalValue / 1000).toFixed(1) + "k", label: "Total Value" },
    { value: weightedBeta.toFixed(2), label: "Portfolio Beta" },
  ];

  const getObjective = (score: number) => {
    if (totalAssets === 0) return { label: "Growth", color: "text-[#22C55E]" };
    if (score < 35) return { label: "Conservative", color: "text-[#22C55E]" };
    if (score < 60) return { label: "Moderate", color: "text-[#EAB308]" };
    if (score < 80) return { label: "Balanced", color: "text-[#3B82F6]" };
    return { label: "Aggressive", color: "text-[#EF4444]" };
  };

  const objective = getObjective(riskScore);

  return (
    <div className="bg-[#0c0c0d]/10 px-6">
      <h2 className="text-white text-[20px] font-semibold mb-2 tracking-tight">Risk Profile</h2>

      <GaugeMeter value={riskScore} />

      <div className="text-center mt-12 mb-10">
        <p className="text-zinc-500 text-[13px] font-medium">
          Target Objective:{" "}
          <span className={cn(objective.color, "font-bold")}>{objective.label} ({riskScore.toFixed(0)})</span>
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4 pt-4">
        {stats.map(({ value, label }) => (
          <div key={label} className="flex justify-center">
            <div className="flex flex-col items-start min-w-[80px]">
              <div className="text-white text-[20px] font-bold leading-tight tracking-tight whitespace-nowrap">{value}</div>
              <div className="text-zinc-500 text-[11px] font-medium mt-1">{label}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
