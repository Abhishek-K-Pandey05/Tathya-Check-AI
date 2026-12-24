"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { VERIFICATION_STAGES } from "@/lib/models";
import type { StageExecutionLog } from "@/types";

export function VerificationPipeline({
  activeStage,
  stageLogs,
  isComplete,
}: {
  activeStage: number; // 1..6 while running, 7 when complete
  stageLogs?: StageExecutionLog[];
  isComplete: boolean;
}) {
  const progressPct = isComplete
    ? 100
    : Math.min(96, Math.round(((activeStage - 0.35) / VERIFICATION_STAGES.length) * 100));

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel border-blue-500/25 bg-[#121A2A]/95 p-5 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/25 to-cyan-500/20 ring-1 ring-blue-500/35">
            {isComplete ? (
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
            ) : (
              <Loader2 className="h-5 w-5 animate-spin text-cyan-400" />
            )}
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              {isComplete
                ? "Verification Pipeline Completed"
                : "Running Independent Verification Engine..."}
            </h3>
            <p className="text-xs text-slate-400">
              {isComplete
                ? "All 6 verification stages finished. Review the evidence breakdown below."
                : `Stage ${Math.min(activeStage, 6)} of 6 in progress`}
            </p>
          </div>
        </div>
        <span className="font-mono text-sm font-semibold text-cyan-300">
          {progressPct}%
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400"
          initial={{ width: "4%" }}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        />
      </div>

      {/* 6 Stages List */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {VERIFICATION_STAGES.map((stage) => {
          const log = stageLogs?.find((l) => l.stageId === stage.id);
          const done = isComplete || activeStage > stage.id;
          const running = !isComplete && activeStage === stage.id;
          const warning = done && log?.status === "warning";

          return (
            <div
              key={stage.id}
              className={`flex items-start gap-3 rounded-xl border p-3.5 transition-all duration-300 ${
                running
                  ? "border-cyan-400/50 bg-cyan-500/10 shadow-[0_0_20px_-8px_rgba(6,182,212,0.5)]"
                  : warning
                  ? "border-amber-500/30 bg-amber-500/[0.07]"
                  : done
                  ? "border-emerald-500/25 bg-emerald-500/[0.06]"
                  : "border-white/[0.06] bg-[#0B0F19]/50 opacity-55"
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {running ? (
                  <Loader2 className="h-[18px] w-[18px] animate-spin text-cyan-400" />
                ) : warning ? (
                  <AlertTriangle className="h-[18px] w-[18px] text-amber-400" />
                ) : done ? (
                  <CheckCircle2 className="h-[18px] w-[18px] text-emerald-400" />
                ) : (
                  <Circle className="h-[18px] w-[18px] text-slate-500" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Stage 0{stage.id}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      running
                        ? "bg-cyan-500/20 text-cyan-300"
                        : warning
                        ? "bg-amber-500/20 text-amber-300"
                        : done
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-white/5 text-slate-500"
                    }`}
                  >
                    {running
                      ? "Processing"
                      : warning
                      ? "Notice"
                      : done
                      ? "Verified"
                      : "Pending"}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold leading-snug text-slate-100">
                  {stage.title}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  {done && log ? log.summary : stage.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
