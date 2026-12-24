import React from "react";

export function BrandLogo({
  size = 34,
  showText = true,
}: {
  size?: number;
  showText?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="tcLogoGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop stopColor="#3B82F6" />
            <stop offset="1" stopColor="#06B6D4" />
          </linearGradient>
          <linearGradient id="tcLogoFill" x1="8" y1="6" x2="32" y2="34" gradientUnits="userSpaceOnUse">
            <stop stopColor="#1D4ED8" stopOpacity="0.28" />
            <stop offset="1" stopColor="#0891B2" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="10"
          fill="#0F172A"
          stroke="url(#tcLogoGrad)"
          strokeWidth="1.75"
        />
        <path
          d="M20 7.5L30.5 11.8V19.6C30.5 25.9 26.1 30.8 20 32.8C13.9 30.8 9.5 25.9 9.5 19.6V11.8L20 7.5Z"
          fill="url(#tcLogoFill)"
          stroke="url(#tcLogoGrad)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M15.2 20.1L18.5 23.4L25.4 16.4"
          stroke="#67E8F9"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showText && (
        <span className="flex flex-col leading-none">
          <span className="text-[17px] font-bold tracking-tight text-white">
            Tathya <span className="text-cyan-400">Check</span>
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400 mt-0.5">
            AI Verification
          </span>
        </span>
      )}
    </span>
  );
}
