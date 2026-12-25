"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, Check } from "lucide-react";
import { VERIFICATION_STAGES } from "@/lib/models";

const STEP_DURATION_MS = 1800;
const COMPLETE_PAUSE_MS = 1400;

export function PipelinePreview() {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0); // 0..5 active, 6 = all complete pause
  const [isPaused, setIsPaused] = useState(false);

  const totalSteps = VERIFICATION_STAGES.length;
  const allComplete = activeIndex === totalSteps;
  const displayActiveIndex = allComplete ? totalSteps - 1 : activeIndex;

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;

    const delay = allComplete ? COMPLETE_PAUSE_MS : STEP_DURATION_MS;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev >= totalSteps ? 0 : prev + 1));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [activeIndex, allComplete, isPaused, prefersReducedMotion, totalSteps]);

  const progressPct = allComplete
    ? 100
    : Math.round((displayActiveIndex / (totalSteps - 1)) * 100);

  return (
    <div
      className="lg:col-span-7"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Top 6-Step Animated Progress Rail */}
      <div className="mb-5 px-1">
        <div className="relative flex items-center justify-between">
          {/* Base rail */}
          <div className="absolute inset-x-3 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-white/[0.08]" />

          {/* Animated active fill rail */}
          <motion.div
            className="absolute left-3 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-500"
            initial={false}
            animate={{
              width: `calc((100% - 24px) * ${progressPct / 100})`,
            }}
            transition={{ duration: 0.55, ease: "easeInOut" }}
          />

          {VERIFICATION_STAGES.map((stage, idx) => {
            const isCompleted = allComplete || idx < activeIndex;
            const isActive = !allComplete && idx === activeIndex;

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Highlight step ${stage.id}: ${stage.title}`}
                className="relative z-10 flex h-7 w-7 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                {isActive && !prefersReducedMotion && (
                  <motion.span
                    layoutId="rail-active-pulse"
                    className="absolute inset-0 rounded-full bg-cyan-400/25 ring-2 ring-cyan-400/60"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                  />
                )}
                <span
                  className={`relative flex h-6 w-6 items-center justify-center rounded-full font-mono text-[10px] font-bold transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-br from-blue-500 to-cyan-400 text-white shadow-[0_0_16px_rgba(6,182,212,0.65)] scale-110"
                      : isCompleted
                      ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
                      : "bg-[#111827] text-slate-500 ring-1 ring-white/10 hover:text-slate-300"
                  }`}
                >
                  {isCompleted ? <Check className="h-3 w-3" /> : `0${stage.id}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2x3 Animated Cards Grid */}
      <div className="relative grid grid-cols-1 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-5">
        {VERIFICATION_STAGES.map((stage, idx) => {
          const isCompleted = allComplete || idx < activeIndex;
          const isActive = !allComplete && idx === activeIndex;
          const isLeftColumn = idx % 2 === 0;
          const isLastStep = idx === totalSteps - 1;
          const showHorizontalFlow = isLeftColumn && idx < totalSteps - 1;
          const showRowDropFlow = !isLeftColumn && !isLastStep;
          const horizontalFlowLit = allComplete || activeIndex > idx;
          const rowDropFlowLit = allComplete || activeIndex > idx;

          return (
            <div key={stage.id} className="relative">
              <motion.button
                type="button"
                onClick={() => setActiveIndex(idx)}
                animate={{
                  scale: isActive && !prefersReducedMotion ? 1.02 : 1,
                  y: isActive && !prefersReducedMotion ? -2 : 0,
                }}
                transition={{ type: "spring", stiffness: 300, damping: 26 }}
                className={`relative flex min-h-[88px] w-full items-center overflow-hidden rounded-2xl border p-5 text-left backdrop-blur-md transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  isActive
                    ? "border-cyan-400/60 bg-[#142033]/95 shadow-[0_0_28px_-8px_rgba(6,182,212,0.55)]"
                    : isCompleted
                    ? "border-emerald-500/30 bg-[#121D2B]/90"
                    : "border-white/[0.08] bg-[#171F2E]/75 hover:border-blue-500/30"
                }`}
              >
                {/* Sliding active background glow across cards */}
                {isActive && (
                  <motion.div
                    layoutId="pipeline-active-glow"
                    transition={{ type: "spring", stiffness: 260, damping: 28 }}
                    className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/15 via-cyan-400/10 to-transparent"
                  />
                )}

                {/* Bottom progress sweep bar inside the active card */}
                {isActive && !prefersReducedMotion && (
                  <motion.span
                    key={`bar-${activeIndex}-${isPaused ? "paused" : "run"}`}
                    initial={{ scaleX: isPaused ? 0.5 : 0 }}
                    animate={{ scaleX: isPaused ? 0.5 : 1 }}
                    transition={{
                      duration: isPaused ? 0.2 : STEP_DURATION_MS / 1000,
                      ease: "linear",
                    }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400"
                  />
                )}

                {/* Completed subtle top shimmer line */}
                {isCompleted && (
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-emerald-500/40 via-emerald-400/70 to-emerald-500/40" />
                )}

                <div className="relative z-10 flex items-center gap-3.5">
                  <div className="relative flex h-8 w-8 shrink-0 items-center justify-center">
                    {isActive && !prefersReducedMotion && (
                      <motion.span
                        className="absolute inset-0 rounded-lg bg-cyan-400/30"
                        animate={{ scale: [1, 1.35, 1], opacity: [0.65, 0, 0.65] }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                      />
                    )}
                    <span
                      className={`relative flex h-8 w-8 items-center justify-center rounded-lg font-mono text-xs font-bold ring-1 transition-all duration-300 ${
                        isActive
                          ? "bg-gradient-to-br from-blue-600 to-cyan-500 text-white ring-cyan-300/60 shadow-[0_0_14px_rgba(6,182,212,0.55)]"
                          : isCompleted
                          ? "bg-emerald-500/15 text-emerald-300 ring-emerald-400/40"
                          : "bg-blue-500/15 text-blue-300 ring-blue-500/30"
                      }`}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {isCompleted ? (
                          <motion.span
                            key="check"
                            initial={{ scale: 0.4, opacity: 0, rotate: -20 }}
                            animate={{ scale: 1, opacity: 1, rotate: 0 }}
                            exit={{ scale: 0.4, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </motion.span>
                        ) : (
                          <motion.span
                            key={`num-${stage.id}`}
                            initial={{ scale: 0.7, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.7, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            0{stage.id}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </div>

                  <h3
                    className={`text-sm font-semibold leading-snug transition-colors duration-300 ${
                      isActive
                        ? "text-white"
                        : isCompleted
                        ? "text-slate-100"
                        : "text-slate-300"
                    }`}
                  >
                    {stage.title}
                  </h3>
                </div>
              </motion.button>

              {/* Desktop horizontal connector: 01->02, 03->04, 05->06 */}
              {showHorizontalFlow && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-5 top-1/2 z-20 hidden w-5 -translate-y-1/2 items-center justify-center sm:flex"
                >
                  <motion.div
                    animate={{
                      opacity: horizontalFlowLit ? 1 : 0.25,
                      x:
                        !allComplete && activeIndex === idx + 1 && !prefersReducedMotion
                          ? [-2, 2, 0]
                          : 0,
                    }}
                    transition={{ duration: 0.35 }}
                  >
                    <ArrowRight
                      className={`h-3.5 w-3.5 transition-colors duration-300 ${
                        horizontalFlowLit ? "text-cyan-400" : "text-slate-500"
                      }`}
                    />
                  </motion.div>
                </div>
              )}

              {/* Desktop row-transition connector: 02->03, 04->05 */}
              {showRowDropFlow && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-5 left-0 right-0 z-20 hidden h-5 sm:block"
                >
                  {/* Vertical stub down from right card center (02 / 04) */}
                  <motion.span
                    initial={false}
                    animate={{
                      opacity: rowDropFlowLit ? 1 : 0.25,
                      scaleY: rowDropFlowLit ? 1 : 0.5,
                    }}
                    transition={{ duration: 0.25 }}
                    className={`absolute right-1/2 top-0 h-2.5 w-[2px] origin-top translate-x-1/2 rounded-full ${
                      rowDropFlowLit ? "bg-emerald-400/80" : "bg-white/10"
                    }`}
                  />
                  {/* Horizontal bridge right-to-left between card centers */}
                  <div className="absolute right-1/2 top-1/2 h-[2px] w-[calc(100%+1.25rem)] -translate-y-1/2 overflow-hidden rounded-full bg-white/[0.08]">
                    <motion.div
                      initial={false}
                      animate={{
                        scaleX: rowDropFlowLit ? 1 : 0,
                        opacity: rowDropFlowLit ? 1 : 0,
                      }}
                      transition={{ duration: 0.45, ease: "easeInOut" }}
                      className="h-full w-full origin-right bg-gradient-to-l from-emerald-400/80 via-cyan-400 to-blue-500/80"
                    />
                  </div>
                  {/* Vertical arrow down into left card center (03 / 05) */}
                  <motion.span
                    initial={false}
                    animate={{
                      opacity: rowDropFlowLit ? 1 : 0.25,
                      y:
                        !allComplete && activeIndex === idx + 1 && !prefersReducedMotion
                          ? [-2, 1, 0]
                          : 0,
                    }}
                    transition={{ duration: 0.35 }}
                    className="absolute bottom-0 left-[calc(-50%-1.25rem)] -translate-x-1/2"
                  >
                    <ArrowDown
                      className={`h-3 w-3 ${
                        rowDropFlowLit ? "text-cyan-400" : "text-slate-600"
                      }`}
                    />
                  </motion.span>
                </div>
              )}

              {/* Mobile vertical connector between consecutive cards */}
              {!isLastStep && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none flex h-5 items-center justify-center sm:hidden"
                >
                  <ArrowDown
                    className={`h-3 w-3 transition-colors duration-300 ${
                      allComplete || activeIndex > idx
                        ? "text-cyan-400"
                        : "text-slate-600"
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}