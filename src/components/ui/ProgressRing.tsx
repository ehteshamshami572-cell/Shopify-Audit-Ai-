"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface ProgressRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function ProgressRing({
  score,
  size = 120,
  strokeWidth = 10,
  className,
}: ProgressRingProps) {
  const [offset, setOffset] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  useEffect(() => {
    const progressOffset = circumference - (score / 100) * circumference;
    setOffset(progressOffset);
  }, [score, circumference]);

  const getColor = (val: number) => {
    if (val >= 80) return "stroke-primary-emerald text-primary-emerald";
    if (val >= 50) return "stroke-primary-amber text-primary-amber";
    return "stroke-primary-rose text-primary-rose";
  };

  const getGlow = (val: number) => {
    if (val >= 80) return "shadow-emerald-500/20";
    if (val >= 50) return "shadow-amber-500/20";
    return "shadow-rose-500/20";
  };

  return (
    <div
      className={cn("relative flex items-center justify-center rounded-full transition-shadow duration-500", getGlow(score), className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background Circle */}
        <circle
          className="stroke-slate-200 dark:stroke-border-dark"
          fill="transparent"
          strokeWidth={strokeWidth}
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        {/* Foreground Circle */}
        <circle
          className={cn("score-circle transition-all duration-1000 ease-out", getColor(score))}
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold tracking-tight dark:text-white text-slate-900">
          {score}
        </span>
        <span className="text-[10px] font-medium tracking-wide uppercase text-muted-light dark:text-muted-dark">
          Score
        </span>
      </div>
    </div>
  );
}
