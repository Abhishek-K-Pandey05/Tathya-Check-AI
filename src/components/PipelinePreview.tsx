"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, ChevronRight } from "lucide-react";
import { VERIFICATION_STAGES } from "@/lib/models";

const STEP_DURATION_MS = 2200;
const COMPLETE_PAUSE_MS = 1600;
const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export function PipelinePreview() {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0); // 0..5 active, 6 = all complete pause
  const [isPaused, setIsPaused] = useState(false);

  const totalSteps = VERIFICATION_STAGES.length;
  const allComplete = activeIndex === totalSteps;
  const currentStepNumber = allComplete ? totalSteps : activeIndex + 1;

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;

    const delay = allComplete ? COMPLETE_PAUSE_MS : STEP_DURATION_MS;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev >= totalSteps ? 0 : prev + 1));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [activeIndex, allComplete, isPaused, prefersReducedMotion, totalSteps]);

  return (
    <div
      className="lg:col-span-7"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Minimal Status & Segmented Progress Bar */}
      <div className="mb-6 flex items-center justify-between gap-4 px-0.5">
        <div className="flex items-center gap-2.5">
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${
              allComplete ? "bg-emerald-400" : "bg-cyan-400"
            }`}
          />
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400">
            {allComplete
              ? "All 6 Stages Complete"
              : `Stage 0${currentStepNumber} / 0${totalSteps}`}
          </span>
        </div>

        <div
          className="flex items-center gap-1.5"
          role="tablist"
          aria-label="Verification pipeline stages"
        >
          {VERIFICATION_STAGES.map((stage, idx) => {
            const isCompleted = allComplete || idx < activeIndex;
            const isActive = !allComplete && idx === activeIndex;

            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Stage ${stage.id}: ${stage.title}`}
                onClick={() => setActiveIndex(idx)}
                className="group relative flex h-5 items-center focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 rounded-sm"
              >
                <span className="relative block h-[3px] w-6 overflow-hidden rounded-full bg-white/[0.08] transition-colors group-hover:bg-white/[0.16] sm:w-8">
                  <motion.span
                    key={`tab-${stage.id}-${isActive && isPaused ? "paused" : "run"}-${isActive ? activeIndex : "idle"}`}
                    className={`absolute inset-0 origin-left rounded-full ${
                      isCompleted
                        ? "bg-emerald-400/80"
                        : "bg-gradient-to-r from-blue-500 to-cyan-400"
                    }`}
                    initial={isActive ? { scaleX: isPaused ? 0.5 : 0, opacity: 1 } : false}
                    animate={{
                      scaleX: isCompleted ? 1 : isActive ? (isPaused ? 0.5 : 1) : 0,
                      opacity: isCompleted || isActive ? 1 : 0,
                    }}
                    transition={{
                      duration: isActive
                        ? isPaused || prefersReducedMotion
                          ? 0.25
                          : STEP_DURATION_MS / 1000
                        : 0.4,
                      ease: isActive ? "linear" : SMOOTH_EASE,
                    }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Spacious 2x3 Step Grid */}
      <div className="relative grid grid-cols-1 gap-0 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-9">
        {VERIFICATION_STAGES.map((stage, idx) => {
          const isCompleted = allComplete || idx < activeIndex;
          const isActive = !allComplete && idx === activeIndex;
          const isLeftColumn = idx % 2 === 0;
          const isLastStep = idx === totalSteps - 1;
          const showHorizontalFlow = isLeftColumn && !isLastStep;
          const showRowDropFlow = !isLeftColumn && !isLastStep;
          const flowPassed = allComplete || activeIndex > idx;
          const flowTransitioning =
            !allComplete && activeIndex === idx + 1 && !prefersReducedMotion;

          return (
            <div key={stage.id} className="relative">
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`group relative flex min-h-[96px] w-full items-center overflow-hidden rounded-2xl border px-6 py-5 text-left backdrop-blur-md transition-all duration-500 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
                  isActive
                    ? "border-cyan-400/45 bg-[#152033]/95 shadow-[0_12px_36px_-18px_rgba(6,182,212,0.55)]"
                    : isCompleted
                    ? "border-emerald-400/20 bg-[#121B28]/90 hover:border-emerald-400/35"
                    : "border-white/[0.06] bg-[#111827]/65 hover:border-white/[0.14] hover:bg-[#141D2E]/80"
                }`}
              >
                {/* Sliding ambient surface glow */}
                {isActive && (
                  <motion.div
                    layoutId="pipeline-active-surface"
                    transition={{ duration: 0.55, ease: SMOOTH_EASE }}
                    className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/[0.10] via-cyan-400/[0.05] to-transparent"
                  />
                )}

                {/* Whisper-thin bottom progress line on active step */}
                {isActive && (
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/[0.04]">
                    <motion.span
                      key={`progress-${activeIndex}-${isPaused ? "paused" : "run"}`}
                      initial={{ scaleX: isPaused ? 0.5 : 0 }}
                      animate={{ scaleX: isPaused ? 0.5 : 1 }}
                      transition={{
                        duration:
                          isPaused || prefersReducedMotion
                            ? 0.25
                            : STEP_DURATION_MS / 1000,
                        ease: "linear",
                      }}
                      className="block h-full w-full origin-left bg-gradient-to-r from-blue-500/80 via-cyan-400 to-cyan-300"
                    />
                  </span>
                )}

                {/* Subtle settled accent line on completed steps */}
                {isCompleted && (
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/35 to-transparent" />
                )}

                <div className="relative z-10 flex items-center gap-4">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-semibold transition-all duration-500 ${
                      isActive
                        ? "border-cyan-300/40 bg-gradient-to-br from-blue-600/90 to-cyan-500/90 text-white shadow-[0_4px_16px_-4px_rgba(6,182,212,0.65)]"
                        : isCompleted
                        ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
                        : "border-white/[0.08] bg-white/[0.03] text-slate-400 group-hover:text-slate-300"
                    }`}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {isCompleted ? (
                        <motion.span
                          key="check"
                          initial={{ opacity: 0, scale: 0.7 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.7 }}
                          transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                        >
                          <Check className="h-4 w-4 stroke-[2.25]" />
                        </motion.span>
                      ) : (
                        <motion.span
                          key={`num-${stage.id}`}
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.85 }}
                          transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                        >
                          0{stage.id}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>

                  <h3
                    className={`text-[14px] font-semibold leading-[1.4] tracking-[-0.01em] transition-colors duration-500 ${
                      isActive
                        ? "text-white"
                        : isCompleted
                        ? "text-slate-200"
                        : "text-slate-400 group-hover:text-slate-200"
                    }`}
                  >
                    {stage.title}
                  </h3>
                </div>
              </button>

              {/* Desktop horizontal connector (01→02, 03→04, 05→06) inside 40px gap */}
              {showHorizontalFlow && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 top-1/2 z-10 hidden w-10 -translate-y-1/2 items-center justify-center px-1.5 sm:flex"
                >
                  <div className="relative flex w-full items-center">
                    <span
                      className={`h-[1px] flex-1 transition-colors duration-500 ${
                        flowPassed ? "bg-cyan-400/55" : "bg-white/[0.10]"
                      }`}
                    />
                    <ChevronRight
                      className={`-ml-1.5 h-3.5 w-3.5 shrink-0 transition-colors duration-500 ${
                        flowPassed ? "text-cyan-400" : "text-slate-600"
                      }`}
                    />
                    {flowTransitioning && (
                      <motion.span
                        key={`h-spark-${activeIndex}`}
                        initial={{ left: "0%", opacity: 0 }}
                        animate={{ left: "92%", opacity: [0, 1, 0] }}
                        transition={{ duration: 0.6, ease: SMOOTH_EASE }}
                        className="absolute top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.9)]"
                      />
                    )}
                  </div>
                </div>
              )}

              {/* Desktop rounded orthogonal connector (02↴03, 04↴05) inside 36px gap */}
              {showRowDropFlow && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-9 left-0 right-0 z-10 hidden h-9 sm:block"
                >
                  {/* Top-right elbow: right card bottom-center down to midpoint, then left */}
                  <div
                    className={`absolute -left-5 right-1/2 top-0 h-[18px] rounded-br-[10px] border-b border-r transition-colors duration-500 ${
                      flowPassed ? "border-cyan-400/45" : "border-white/[0.09]"
                    }`}
                  />
                  {/* Bottom-left elbow: midpoint left to left card top-center, then down */}
                  <div
                    className={`absolute left-[calc(-50%-2.5rem)] right-[calc(100%+1.25rem)] top-[17px] h-[15px] rounded-tl-[10px] border-l border-t transition-colors duration-500 ${
                      flowPassed ? "border-cyan-400/45" : "border-white/[0.09]"
                    }`}
                  />
                  {/* Crisp landing chevron centered at top of next row's left card */}
                  <ChevronDown
                    className={`absolute -bottom-0.5 left-[calc(-50%-2.5rem)] h-3.5 w-3.5 -translate-x-1/2 transition-colors duration-500 ${
                      flowPassed ? "text-cyan-400" : "text-slate-600"
                    }`}
                  />
                </div>
              )}

              {/* Mobile vertical connector inside 28px spacer */}
              {!isLastStep && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none flex h-7 flex-col items-center justify-center sm:hidden"
                >
                  <span
                    className={`w-[1px] flex-1 transition-colors duration-500 ${
                      flowPassed ? "bg-cyan-400/50" : "bg-white/[0.09]"
                    }`}
                  />
                  <ChevronDown
                    className={`-mt-1.5 h-3.5 w-3.5 transition-colors duration-500 ${
                      flowPassed ? "text-cyan-400" : "text-slate-600"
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