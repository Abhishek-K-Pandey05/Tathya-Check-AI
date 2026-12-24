"use client";

import React from "react";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { AIModelLogo } from "./AIModelLogo";
import { AI_MODELS } from "@/lib/models";
import type { AIModelId } from "@/types";

const NODE_POSITIONS: Array<{
  id: AIModelId;
  x: number;
  y: number;
  delay: number;
}> = [
  { id: "chatgpt", x: 14, y: 20, delay: 0 },
  { id: "gemini", x: 86, y: 20, delay: 0.4 },
  { id: "claude", x: 6, y: 52, delay: 0.8 },
  { id: "deepseek", x: 94, y: 52, delay: 1.2 },
  { id: "grok", x: 18, y: 82, delay: 1.6 },
  { id: "meta", x: 82, y: 82, delay: 2.0 },
];

export function HeroConstellation() {
  return (
    <div className="relative mx-auto aspect-[4/3] w-full max-w-[540px] select-none">
      {/* Ambient radial glow */}
      <div className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-blue-600/20 via-cyan-500/10 to-transparent blur-3xl" />

      {/* Outer orbital rings */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="beamGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#06B6D4" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.15" />
          </linearGradient>
          <filter id="glowBlur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="1.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <circle
          cx="50"
          cy="50"
          r="34"
          fill="none"
          stroke="rgba(59,130,246,0.14)"
          strokeWidth="0.35"
          strokeDasharray="2 2.2"
        />
        <circle
          cx="50"
          cy="50"
          r="21"
          fill="none"
          stroke="rgba(6,182,212,0.22)"
          strokeWidth="0.35"
        />

        {/* Animated connection beams from each model to center */}
        {NODE_POSITIONS.map((node) => (
          <g key={node.id}>
            <line
              x1={node.x}
              y1={node.y}
              x2={50}
              y2={50}
              stroke="url(#beamGrad)"
              strokeWidth="0.45"
              strokeLinecap="round"
            />
            <motion.circle
              r="1.15"
              fill="#67E8F9"
              filter="url(#glowBlur)"
              initial={{ cx: node.x, cy: node.y, opacity: 0 }}
              animate={{
                cx: [node.x, 50],
                cy: [node.y, 50],
                opacity: [0, 1, 1, 0],
              }}
              transition={{
                duration: 2.6,
                delay: node.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </g>
        ))}
      </svg>

      {/* Central Verification Engine Hub */}
      <motion.div
        animate={{ scale: [1, 1.03, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute left-1/2 top-1/2 z-20 flex h-32 w-32 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-3xl border border-cyan-400/40 bg-gradient-to-b from-[#172235] to-[#0E1525] p-3 text-center shadow-[0_0_50px_-10px_rgba(6,182,212,0.5)] backdrop-blur-xl sm:h-36 sm:w-36"
      >
        <div className="absolute -inset-2 rounded-[28px] border border-blue-500/20 animate-pulse-slow" />
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 shadow-lg shadow-blue-500/35">
          <ShieldCheck className="h-6 w-6 text-white" />
        </div>
        <span className="mt-2.5 text-xs font-bold tracking-tight text-white">
          Tathya Check
        </span>
        <span className="text-[10px] font-medium text-cyan-300">
          Verification Engine
        </span>
      </motion.div>

      {/* 6 Orbiting AI Model Nodes */}
      {NODE_POSITIONS.map((node, index) => {
        const model = AI_MODELS.find((m) => m.id === node.id)!;
        return (
          <motion.div
            key={node.id}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: [0, index % 2 === 0 ? -5 : 5, 0],
            }}
            transition={{
              opacity: { duration: 0.45, delay: index * 0.08 },
              scale: { duration: 0.45, delay: index * 0.08 },
              y: {
                duration: 4.5 + index * 0.3,
                repeat: Infinity,
                ease: "easeInOut",
              },
            }}
            style={{
              left: `${node.x}%`,
              top: `${node.y}%`,
            }}
            className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="group flex items-center gap-2 rounded-2xl border border-white/10 bg-[#171F2E]/95 px-2.5 py-2 shadow-xl backdrop-blur-md transition duration-200 hover:border-cyan-400/50 hover:bg-[#1E293B] sm:px-3.5 sm:py-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0B0F19] ring-1 ring-white/10 sm:h-8 sm:w-8">
                <AIModelLogo modelId={model.id} size={18} />
              </div>
              <div className="hidden flex-col leading-tight sm:flex">
                <span className="whitespace-nowrap text-xs font-semibold text-slate-100">
                  {model.name}
                </span>
                <span className="text-[10px] text-slate-400">
                  {model.provider.split(" ")[0]}
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
