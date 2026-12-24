"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getScoreTone } from "@/lib/models";

export function ReliabilityMeter({
  score,
  label,
  size = 188,
}: {
  score: number;
  label?: string;
  size?: number;
}) {
  const [displayScore, setDisplayScore] = useState(0);
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const tone = getScoreTone(clamped);

  const strokeWidth = 13;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  useEffect(() => {
    setDisplayScore(0);
    const start = performance.now();
    const duration = 950;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(eased * clamped));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [clamped]);

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-label={`Reliability score ${clamped} percent`}
      >
        <defs>
          <filter id="meterGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={tone.stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          filter="url(#meterGlow)"
        />
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-4xl font-extrabold tracking-tight text-white">
          {displayScore}%
        </span>
        <span className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Reliability Score
        </span>
        <span
          className={`mt-2 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${tone.bgClass} ${tone.textClass} ${tone.borderClass}`}
        >
          {label || tone.label}
        </span>
      </div>
    </div>
  );
}
