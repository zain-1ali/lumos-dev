"use client";

import { cn } from "@/lib/utils";

const pts = "12,0.5 15.3,7.8 23.5,9.5 17.3,15 18.7,23.5 12,19 5.3,23.5 6.7,15 0.5,9.5 8.7,7.8";


interface StarSVGProps {
    filled: boolean;
    half: boolean;
    size: number;
    index: number;
}

function StarSVG({ filled, half, size, index }: StarSVGProps) {
    const clipId = `star-half-${index}`;

    if (filled) {
        return (
            <svg width={size} height={size} viewBox="0 0 24 24">
                <polygon
                    points={pts}
                    fill="#EAB308"
                    stroke="#EAB308"
                    strokeWidth="0.8"
                // strokeLinejoin="miter"
                />
            </svg>
        );
    }

    if (half) {
        return (
            <svg width={size} height={size} viewBox="0 0 24 24">
                <defs>
                    <clipPath id={clipId}>
                        {/* width 14 = fills a bit past center so border side looks filled */}
                        <rect x="0" y="0" width="14" height="24" />
                    </clipPath>
                </defs>

                {/* Outline */}
                <polygon
                    points={pts}
                    fill="none"
                    stroke="#EAB308"
                    strokeWidth="1.4"
                // strokeLinejoin="miter"
                />

                {/* Filled portion */}
                <polygon
                    points={pts}
                    fill="#EAB308"
                    stroke="none"
                    clipPath={`url(#${clipId})`}
                />
            </svg>
        );
    }

    // Empty
    return (
        <svg width={size} height={size} viewBox="0 0 24 24">
            <polygon
                points={pts}
                fill="none"
                stroke="#EAB308"
                strokeWidth="2.5"
            // strokeLinejoin="miter"
            />
        </svg>
    );
}

interface StarRatingProps {
    rating: number;
    max?: number;
    size?: number;
    showValue?: boolean;
    className?: string;
}

export default function StarRating({
    rating,
    max = 5,
    size = 18,
    showValue = false,
    className,
}: StarRatingProps) {
    return (
        <div className={cn("flex items-center gap-[3px]", className)}>
            {Array.from({ length: max }).map((_, i) => {
                const filled = rating >= i + 1;
                const half = !filled && rating >= i + 0.5;
                return (
                    <StarSVG
                        key={i}
                        index={i}
                        filled={filled}
                        half={half}
                        size={size}
                    />
                );
            })}
            {showValue && (
                <span className="ml-1 text-[12px] font-medium text-zinc-400">
                    {rating.toFixed(1)}
                </span>
            )}
        </div>
    );
}
