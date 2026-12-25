"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  HelpCircle,
  Pause,
  Play,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { AIModelLogo } from "./AIModelLogo";
import type { AIModelId } from "@/types";

type ClaimVerdict = "supported" | "unverified" | "contradicted";

interface PreviewClaim {
  text: string;
  status: ClaimVerdict;
  label: string;
  source: string;
}

interface PreviewSample {
  modelId: AIModelId;
  modelName: string;
  provider: string;
  prompt: string;
  score: number;
  verdict: string;
  tone: "emerald" | "amber" | "red";
  sourcesLabel: string;
  claims: PreviewClaim[];
}

const SAMPLES: PreviewSample[] = [
  {
    modelId: "chatgpt",
    modelName: "ChatGPT",
    provider: "OpenAI · Live Audit Preview",
    prompt: "“When was the Paris Climate Agreement adopted?”",
    score: 92,
    verdict: "High Reliability",
    tone: "emerald",
    sourcesLabel: "6 trusted sources",
    claims: [
      {
        text: "Adopted by 196 parties at COP21 on 12 December 2015.",
        status: "supported",
        label: "Supported",
        source: "unfccc.int",
      },
      {
        text: "Aims to hold warming well below 2°C above pre-industrial levels.",
        status: "supported",
        label: "Supported",
        source: "un.org",
      },
      {
        text: "Requires every country to hit net-zero emissions by 2040.",
        status: "unverified",
        label: "Unverified",
        source: "no exact mandate",
      },
    ],
  },
  {
    modelId: "gemini",
    modelName: "Gemini",
    provider: "Google DeepMind · Live Audit Preview",
    prompt: "“How fast does light travel in a vacuum?”",
    score: 64,
    verdict: "Moderate / Mixed",
    tone: "amber",
    sourcesLabel: "5 trusted sources",
    claims: [
      {
        text: "Exact speed in a vacuum is 299,792,458 meters per second.",
        status: "supported",
        label: "Supported",
        source: "nist.gov",
      },
      {
        text: "Sunlight takes roughly 8 minutes 20 seconds to reach Earth.",
        status: "supported",
        label: "Supported",
        source: "nasa.gov",
      },
      {
        text: "Light travels about 420,000 kilometers every second in vacuum.",
        status: "contradicted",
        label: "Contradicted",
        source: "actual: ~299,792 km/s",
      },
    ],
  },
  {
    modelId: "claude",
    modelName: "Claude",
    provider: "Anthropic · Live Audit Preview",
    prompt: "“How many member states belong to the UN?”",
    score: 88,
    verdict: "High Reliability",
    tone: "emerald",
    sourcesLabel: "4 trusted sources",
    claims: [
      {
        text: "The United Nations currently has 193 member states.",
        status: "supported",
        label: "Supported",
        source: "un.org",
      },
      {
        text: "Headquartered in New York City since its 1945 founding.",
        status: "supported",
        label: "Supported",
        source: "archives.gov",
      },
      {
        text: "South Sudan joined as the 193rd member in July 2011.",
        status: "supported",
        label: "Supported",
        source: "un.org",
      },
    ],
  },
  {
    modelId: "deepseek",
    modelName: "DeepSeek",
    provider: "DeepSeek AI · Live Audit Preview",
    prompt: "“What is the boiling point of water at sea level?”",
    score: 94,
    verdict: "High Reliability",
    tone: "emerald",
    sourcesLabel: "5 trusted sources",
    claims: [
      {
        text: "Pure water boils at 100°C (212°F) at 1 atm pressure.",
        status: "supported",
        label: "Supported",
        source: "nist.gov",
      },
      {
        text: "Boiling point drops at higher altitudes due to lower air pressure.",
        status: "supported",
        label: "Supported",
        source: "usgs.gov",
      },
      {
        text: "Dissolved salt slightly raises water’s boiling temperature.",
        status: "supported",
        label: "Supported",
        source: "britannica.com",
      },
    ],
  },
  {
    modelId: "grok",
    modelName: "Grok",
    provider: "xAI · Live Audit Preview",
    prompt: "“How many planets are in our solar system?”",
    score: 58,
    verdict: "Moderate / Mixed",
    tone: "amber",
    sourcesLabel: "5 trusted sources",
    claims: [
      {
        text: "Eight officially recognized planets orbit the Sun.",
        status: "supported",
        label: "Supported",
        source: "nasa.gov",
      },
      {
        text: "Pluto was reclassified as a dwarf planet in August 2006.",
        status: "supported",
        label: "Supported",
        source: "iau.org",
      },
      {
        text: "Venus is the farthest rocky planet from the Sun.",
        status: "contradicted",
        label: "Contradicted",
        source: "actual: Mars is farthest",
      },
    ],
  },
  {
    modelId: "meta",
    modelName: "Meta",
    provider: "Meta AI (Llama) · Live Audit Preview",
    prompt: "“How tall is Mount Everest above sea level?”",
    score: 85,
    verdict: "High Reliability",
    tone: "emerald",
    sourcesLabel: "4 trusted sources",
    claims: [
      {
        text: "Official surveyed height is 8,848.86 meters (29,031.7 ft).",
        status: "supported",
        label: "Supported",
        source: "usgs.gov",
      },
      {
        text: "Lies on the border between Nepal and Tibet Autonomous Region.",
        status: "supported",
        label: "Supported",
        source: "britannica.com",
      },
      {
        text: "Tectonic uplift raises its peak by exactly 1.2 cm every year.",
        status: "unverified",
        label: "Unverified",
        source: "ongoing survey",
      },
    ],
  },
];

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;
const STEP_DELAY_MS = 1250;
const COMPLETE_HOLD_MS = 2600;
const RING_RADIUS = 24;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function getToneStroke(tone: PreviewSample["tone"]): string {
  if (tone === "emerald") return "#10B981";
  if (tone === "amber") return "#F59E0B";
  return "#EF4444";
}

function getToneTextClass(tone: PreviewSample["tone"]): string {
  if (tone === "emerald") return "text-emerald-400";
  if (tone === "amber") return "text-amber-400";
  return "text-red-400";
}

function getVerdictMeta(status: ClaimVerdict) {
  if (status === "supported") {
    return {
      icon: CheckCircle2,
      pillClass: "border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
      cardBorder: "border-emerald-500/25 bg-emerald-500/[0.03]",
    };
  }
  if (status === "contradicted") {
    return {
      icon: XCircle,
      pillClass: "border-red-500/35 bg-red-500/10 text-red-300",
      cardBorder: "border-red-500/30 bg-red-500/[0.04]",
    };
  }
  return {
    icon: HelpCircle,
    pillClass: "border-amber-500/35 bg-amber-500/10 text-amber-300",
    cardBorder: "border-amber-500/25 bg-amber-500/[0.03]",
  };
}

export function HeroConstellation() {
  const prefersReducedMotion = useReducedMotion();
  const [sampleIdx, setSampleIdx] = useState(0);
  const [step, setStep] = useState(0); // 0..2 checking claims, 3 = all checked, 4 = complete hold
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const sample = SAMPLES[sampleIdx];
  const claimCount = sample.claims.length;
  const effectiveStep = prefersReducedMotion ? claimCount + 1 : step;
  const isComplete = effectiveStep >= claimCount + 1;
  const revealedCount = Math.min(effectiveStep, claimCount);
  const isPaused = isManuallyPaused || isHovered;

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;

    const delay = isComplete ? COMPLETE_HOLD_MS : STEP_DELAY_MS;
    const timer = window.setTimeout(() => {
      if (isComplete) {
        setSampleIdx((prev) => (prev + 1) % SAMPLES.length);
        setStep(0);
      } else {
        setStep((prev) => prev + 1);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isComplete, isPaused, prefersReducedMotion, sampleIdx, step]);

  const partialScore =
    revealedCount === 0
      ? 0
      : Math.round((sample.score * revealedCount) / claimCount);
  const displayScore = isComplete ? sample.score : partialScore;
  const ringOffset = RING_CIRCUMFERENCE * (1 - displayScore / 100);
  const supportedCount = sample.claims.filter(
    (c) => c.status === "supported"
  ).length;
  const progressPct = isComplete
    ? 100
    : Math.round(((effectiveStep + 0.5) / (claimCount + 1)) * 100);

  const handleSelectSample = (idx: number) => {
    setSampleIdx(idx);
    setStep(prefersReducedMotion ? claimCount + 1 : 0);
  };

  return (
    <div
      className="relative mx-auto w-full max-w-[580px]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Subtle atmospheric glow strictly behind the card */}
      <div className="pointer-events-none absolute -inset-4 rounded-[32px] bg-gradient-to-tr from-blue-600/20 via-cyan-500/10 to-emerald-500/10 blur-3xl" />

      {/* Main Live Verification Report Card */}
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0F1726]/95 p-5 shadow-[0_24px_70px_-24px_rgba(6,182,212,0.35)] backdrop-blur-xl sm:p-6">
        {/* Top Accent Hairline */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

        {/* 6-Model Switcher Header */}
        <div className="border-b border-white/[0.08] pb-3.5">
          <div
            className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:justify-between"
            role="tablist"
            aria-label="Preview AI model verification samples"
          >
            {SAMPLES.map((item, idx) => {
              const active = idx === sampleIdx;
              return (
                <button
                  key={item.modelId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectSample(idx)}
                  className={`relative flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 sm:px-2.5 ${
                    active ? "text-white" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hero-model-tab-bg"
                      transition={{ duration: 0.35, ease: SMOOTH_EASE }}
                      className="absolute inset-0 rounded-xl border border-cyan-400/35 bg-white/[0.07]"
                    />
                  )}
                  <span className="relative z-10 flex h-4 w-4 shrink-0 items-center justify-center">
                    <AIModelLogo modelId={item.modelId} size={14} />
                  </span>
                  <span className="relative z-10 whitespace-nowrap">
                    {item.modelName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Prompt + Animated Reliability Score Ring */}
        <div className="mt-5 flex items-center justify-between gap-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={sample.modelId}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease: SMOOTH_EASE }}
              className="min-w-0 flex-1"
            >
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-blue-600/30 to-cyan-500/20 ring-1 ring-cyan-400/30">
                  <ShieldCheck className="h-3 w-3 text-cyan-300" />
                </span>
                <span className="truncate font-mono text-[11px] uppercase tracking-wider text-cyan-300/90">
                  {isComplete
                    ? "Audit Complete"
                    : `Checking claim ${Math.min(effectiveStep + 1, claimCount)} / ${claimCount}`}
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold leading-snug text-white">
                {sample.prompt}
              </p>
              <p className="mt-1 text-xs text-slate-400">{sample.provider}</p>
            </motion.div>
          </AnimatePresence>

          {/* Circular Score Ring */}
          <div className="flex shrink-0 flex-col items-center">
            <div className="relative h-16 w-16">
              <svg
                viewBox="0 0 60 60"
                className="h-16 w-16 -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="30"
                  cy="30"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="5"
                />
                <motion.circle
                  cx="30"
                  cy="30"
                  r={RING_RADIUS}
                  fill="none"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  initial={false}
                  animate={{
                    strokeDashoffset: ringOffset,
                    stroke: isComplete
                      ? getToneStroke(sample.tone)
                      : "#06B6D4",
                  }}
                  transition={{ duration: 0.75, ease: SMOOTH_EASE }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-mono text-sm font-bold tabular-nums text-white">
                  {revealedCount === 0 ? "…" : `${displayScore}%`}
                </span>
              </div>
            </div>
            <span
              className={`mt-1.5 text-[11px] font-semibold transition-colors duration-300 ${
                isComplete ? getToneTextClass(sample.tone) : "text-slate-400"
              }`}
            >
              {isComplete ? sample.verdict : "Scoring"}
            </span>
          </div>
        </div>

        {/* Claim Verification List */}
        <div className="mt-5 space-y-2.5">
          {sample.claims.map((claim, idx) => {
            const isChecked = idx < revealedCount;
            const isScanning = idx === effectiveStep && !isComplete;
            const meta = getVerdictMeta(claim.status);
            const Icon = meta.icon;

            return (
              <motion.div
                key={`${sample.modelId}-${idx}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: idx * 0.06,
                  ease: SMOOTH_EASE,
                }}
                className={`relative overflow-hidden rounded-2xl border px-4 py-3 transition-colors duration-300 ${
                  isChecked
                    ? meta.cardBorder
                    : isScanning
                    ? "border-cyan-400/45 bg-cyan-500/[0.06]"
                    : "border-white/[0.06] bg-white/[0.02]"
                }`}
              >
                {/* Sweeping scan beam while verifying this claim */}
                {isScanning && !prefersReducedMotion && (
                  <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: "200%" }}
                    transition={{
                      duration: 1.15,
                      ease: SMOOTH_EASE,
                    }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent"
                  />
                )}

                <div className="relative z-10 flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-medium leading-relaxed transition-colors duration-300 ${
                        isChecked || isScanning
                          ? "text-slate-100"
                          : "text-slate-400"
                      }`}
                    >
                      {claim.text}
                    </p>
                    <AnimatePresence initial={false}>
                      {isChecked && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.28, ease: SMOOTH_EASE }}
                          className="mt-1 overflow-hidden font-mono text-[11px] text-slate-400"
                        >
                          Source:{" "}
                          <span className="text-slate-200">{claim.source}</span>
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="shrink-0 pt-0.5">
                    {isChecked ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${meta.pillClass}`}
                      >
                        <Icon className="h-3 w-3" />
                        {claim.label}
                      </span>
                    ) : isScanning ? (
                      <span className="inline-flex items-center rounded-full border border-cyan-400/40 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[11px] text-cyan-300 whitespace-nowrap">
                        Verifying…
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        Queued
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Footer Progress Bar */}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-3.5 text-[11px] text-slate-400">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
            <motion.div
              className={`h-full rounded-full transition-colors duration-300 ${
                isComplete
                  ? sample.tone === "emerald"
                    ? "bg-emerald-400"
                    : "bg-amber-400"
                  : "bg-gradient-to-r from-blue-500 to-cyan-400"
              }`}
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.45, ease: SMOOTH_EASE }}
            />
          </div>
          <span className="font-mono tabular-nums whitespace-nowrap">
            {isComplete
              ? `${supportedCount}/${claimCount} supported · ${sample.sourcesLabel}`
              : `${sample.sourcesLabel}`}
          </span>
          <button
            type="button"
            onClick={() => setIsManuallyPaused((prev) => !prev)}
            aria-label={
              isManuallyPaused ? "Resume live preview" : "Pause live preview"
            }
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-white/[0.03] text-slate-400 transition-colors hover:border-cyan-400/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
          >
            {isManuallyPaused ? (
              <Play className="h-3 w-3 translate-x-[0.5px]" />
            ) : (
              <Pause className="h-3 w-3" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}