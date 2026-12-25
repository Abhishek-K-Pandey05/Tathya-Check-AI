"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  GitCompareArrows,
  HelpCircle,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { AIModelLogo } from "@/components/AIModelLogo";
import { AI_MODEL_MAP, AI_MODELS, getScoreTone } from "@/lib/models";
import { SAMPLE_SCENARIOS } from "@/lib/sampleData";
import type { AIModelId, VerificationReport } from "@/types";

type RunStatus = "idle" | "asking" | "verifying" | "done" | "error";

interface ModelComparisonEntry {
  modelId: AIModelId;
  status: RunStatus;
  answer: string;
  isSample: boolean;
  notice: string;
  durationMs: number;
  report?: VerificationReport;
  error?: string;
}

const DEFAULT_MODELS: AIModelId[] = ["gemini", "meta", "deepseek"];

function getSourceModeBadge(entry: ModelComparisonEntry): {
  label: string;
  cls: string;
} {
  const n = entry.notice.toLowerCase();
  if (entry.isSample) {
    return {
      label: "Sample",
      cls: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    };
  }
  if (n.includes("ollama")) {
    return {
      label: "Local Ollama",
      cls: "border-indigo-500/35 bg-indigo-500/15 text-indigo-300",
    };
  }
  if (n.includes("auto-fallback")) {
    return {
      label: "Fallback",
      cls: "border-amber-500/35 bg-amber-500/15 text-amber-300",
    };
  }
  return {
    label: "Live API",
    cls: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  };
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function formatDuration(ms: number): string {
  if (!ms || ms < 0) return "—";
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export default function ComparePage() {
  const [question, setQuestion] = useState("");
  const [selectedModels, setSelectedModels] =
    useState<AIModelId[]>(DEFAULT_MODELS);
  const [autoVerify, setAutoVerify] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [activeQuestion, setActiveQuestion] = useState("");
  const [results, setResults] = useState<
    Partial<Record<AIModelId, ModelComparisonEntry>>
  >({});
  const [runOrder, setRunOrder] = useState<AIModelId[]>([]);
  const [copiedId, setCopiedId] = useState<AIModelId | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const toggleModel = (id: AIModelId) => {
    setValidationError(null);
    setSelectedModels((prev) => {
      if (prev.includes(id)) {
        return prev.filter((m) => m !== id);
      }
      return [...prev, id];
    });
  };

  const selectAllModels = () => {
    setValidationError(null);
    setSelectedModels(AI_MODELS.map((m) => m.id));
  };

  const handleClear = () => {
    abortRef.current?.abort();
    setIsRunning(false);
    setQuestion("");
    setActiveQuestion("");
    setResults({});
    setRunOrder([]);
    setValidationError(null);
  };

  const handleCopy = async (id: AIModelId, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const runSingleModel = async (
    modelId: AIModelId,
    trimmedQuestion: string,
    signal: AbortSignal
  ) => {
    const start = performance.now();

    try {
      const askRes = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modelId, question: trimmedQuestion }),
        signal,
      });

      const askData = (await askRes.json()) as {
        answer?: string;
        isSample?: boolean;
        notice?: string;
        error?: string;
      };

      if (!askRes.ok || !askData.answer) {
        throw new Error(askData.error || `HTTP ${askRes.status}`);
      }

      const elapsedMs = Math.round(performance.now() - start);

      if (!autoVerify) {
        setResults((prev) => ({
          ...prev,
          [modelId]: {
            modelId,
            status: "done",
            answer: askData.answer!,
            isSample: Boolean(askData.isSample),
            notice: askData.notice || "",
            durationMs: elapsedMs,
          },
        }));
        return;
      }

      setResults((prev) => ({
        ...prev,
        [modelId]: {
          modelId,
          status: "verifying",
          answer: askData.answer!,
          isSample: Boolean(askData.isSample),
          notice: askData.notice || "",
          durationMs: elapsedMs,
        },
      }));

      let report: VerificationReport | undefined;
      try {
        const verifyRes = await fetch("/api/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: trimmedQuestion,
            modelId,
            aiAnswer: askData.answer,
          }),
          signal,
        });
        if (verifyRes.ok) {
          const verifyData = (await verifyRes.json()) as {
            report?: VerificationReport;
          };
          report = verifyData.report;
        }
      } catch (err) {
        if (signal.aborted) throw err;
        // Keep answer visible even if verification step failed
      }

      setResults((prev) => ({
        ...prev,
        [modelId]: {
          modelId,
          status: "done",
          answer: askData.answer!,
          isSample: Boolean(askData.isSample),
          notice: askData.notice || "",
          durationMs: elapsedMs,
          report,
        },
      }));
    } catch (err) {
      if (signal.aborted) return;
      const msg = err instanceof Error ? err.message : "Request failed";
      setResults((prev) => ({
        ...prev,
        [modelId]: {
          modelId,
          status: "error",
          answer: "",
          isSample: false,
          notice: "",
          durationMs: Math.round(performance.now() - start),
          error: msg,
        },
      }));
    }
  };

  const handleCompare = async (overrideQuestion?: string) => {
    const trimmed = (overrideQuestion ?? question).trim();
    if (trimmed.length < 4) {
      setValidationError("Please enter a question (at least 4 characters).");
      return;
    }
    if (selectedModels.length < 2) {
      setValidationError("Select at least 2 AI models to compare side by side.");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setValidationError(null);
    setActiveQuestion(trimmed);
    setRunOrder(selectedModels);
    setIsRunning(true);

    const initial: Partial<Record<AIModelId, ModelComparisonEntry>> = {};
    for (const id of selectedModels) {
      initial[id] = {
        modelId: id,
        status: "asking",
        answer: "",
        isSample: false,
        notice: "",
        durationMs: 0,
      };
    }
    setResults(initial);

    window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);

    await Promise.allSettled(
      selectedModels.map((id) => runSingleModel(id, trimmed, controller.signal))
    );

    if (!controller.signal.aborted) {
      setIsRunning(false);
    }
  };

  const entries = useMemo(
    () =>
      runOrder
        .map((id) => results[id])
        .filter((e): e is ModelComparisonEntry => Boolean(e)),
    [runOrder, results]
  );

  const completedEntries = useMemo(
    () => entries.filter((e) => e.status === "done"),
    [entries]
  );

  const summary = useMemo(() => {
    if (completedEntries.length === 0) return null;

    const fastest = completedEntries.reduce((best, cur) =>
      cur.durationMs < best.durationMs ? cur : best
    );

    const verified = completedEntries.filter((e) => e.report);
    const highestScored =
      verified.length > 0
        ? verified.reduce((best, cur) =>
            cur.report!.reliabilityScore > best.report!.reliabilityScore
              ? cur
              : best
          )
        : null;

    const avgWords = Math.round(
      completedEntries.reduce((sum, e) => sum + countWords(e.answer), 0) /
        completedEntries.length
    );

    return { fastest, highestScored, avgWords };
  }, [completedEntries]);

  const hasAnyReport = useMemo(
    () => completedEntries.some((e) => Boolean(e.report)),
    [completedEntries]
  );

  const gridColsClass = useMemo(() => {
    const n = runOrder.length;
    if (n <= 2) return "grid-cols-1 md:grid-cols-2";
    if (n === 4) return "grid-cols-1 md:grid-cols-2 2xl:grid-cols-4";
    return "grid-cols-1 md:grid-cols-2 xl:grid-cols-3";
  }, [runOrder.length]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-cyan-400">
          <GitCompareArrows className="h-3.5 w-3.5" />
          Multi-Model Side-by-Side Comparison
        </span>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          One Question. Multiple AI Answers.
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-400">
          Ask the same prompt across 2 to 6 AI models simultaneously, compare
          their answers side by side, and inspect reliability scores together.
        </p>
      </div>

      {/* Controls Card */}
      <section className="glass-panel mt-8 p-5 sm:p-6">
        {/* Question Input */}
        <div>
          <label
            htmlFor="compare-question"
            className="text-sm font-semibold text-white"
          >
            1. Enter Your Question
          </label>
          <textarea
            id="compare-question"
            rows={3}
            value={question}
            onChange={(e) => {
              setQuestion(e.target.value);
              if (validationError) setValidationError(null);
            }}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                handleCompare();
              }
            }}
            placeholder="Ask a factual question to compare across multiple AI models..."
            className="mt-2.5 w-full resize-none rounded-xl border border-white/10 bg-[#0B0F19]/80 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
          />

          {/* Quick Sample Prompts */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-slate-500">
              Try sample:
            </span>
            {SAMPLE_SCENARIOS.slice(0, 3).map((scenario) => (
              <button
                key={scenario.id}
                type="button"
                onClick={() => {
                  setQuestion(scenario.question);
                  setValidationError(null);
                }}
                className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-cyan-400/40 hover:bg-white/[0.06] hover:text-white"
              >
                {scenario.category}
              </button>
            ))}
          </div>
        </div>

        {/* Model Multi-Select */}
        <div className="mt-6 border-t border-white/[0.07] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-white">
              2. Select AI Models ({selectedModels.length} selected)
            </h2>
            <div className="flex items-center gap-2 text-[11px]">
              <button
                type="button"
                onClick={selectAllModels}
                className="text-cyan-400 transition hover:text-cyan-300"
              >
                Select all 6
              </button>
              <span className="text-slate-600">·</span>
              <button
                type="button"
                onClick={() => setSelectedModels(DEFAULT_MODELS)}
                className="text-slate-400 transition hover:text-white"
              >
                Reset default
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {AI_MODELS.map((model) => {
              const checked = selectedModels.includes(model.id);
              return (
                <button
                  key={model.id}
                  type="button"
                  aria-pressed={checked}
                  onClick={() => toggleModel(model.id)}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all ${
                    checked
                      ? "border-blue-500/70 bg-blue-500/15 text-white shadow-[0_0_20px_-10px_rgba(59,130,246,0.6)]"
                      : "border-white/[0.08] bg-[#0B0F19]/50 text-slate-400 hover:border-white/20 hover:text-slate-200"
                  }`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#0B0F19]">
                    <AIModelLogo modelId={model.id} size={17} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold">
                      {model.name}
                    </span>
                    <span className="block truncate text-[10px] text-slate-500">
                      {model.provider.split(" ")[0]}
                    </span>
                  </span>
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                      checked
                        ? "border-cyan-400 bg-cyan-400 text-[#0B0F19]"
                        : "border-white/20 bg-transparent"
                    }`}
                  >
                    {checked && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions Row */}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-white/[0.07] pt-5 sm:flex-row sm:items-center">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={autoVerify}
              onChange={(e) => setAutoVerify(e.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-[#0B0F19] text-cyan-500 focus:ring-cyan-400/50"
            />
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
              Also run Tathya Check reliability scoring for each answer
            </span>
          </label>

          <div className="flex w-full items-center gap-2.5 sm:w-auto">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="btn-secondary px-4 py-2.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {isRunning ? "Stop" : "Clear"}
              </button>
            )}
            <button
              type="button"
              onClick={() => handleCompare()}
              disabled={isRunning}
              className="btn-primary flex-1 px-6 py-2.5 text-sm sm:flex-none"
            >
              {isRunning ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <GitCompareArrows className="h-4 w-4" />
              )}
              {isRunning ? "Comparing…" : "Compare Answers"}
            </button>
          </div>
        </div>

        {validationError && (
          <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-red-400">
            <AlertTriangle className="h-3.5 w-3.5" />
            {validationError}
          </p>
        )}
      </section>

      {/* Results Section */}
      {entries.length > 0 && (
        <section ref={resultsRef} className="mt-10 space-y-6">
          {/* Active Question Header & Summary Stats */}
          <div className="glass-panel flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
                <Sparkles className="h-3.5 w-3.5" />
                Comparing {runOrder.length} Models
              </p>
              <p className="mt-1 text-base font-semibold text-white">
                {activeQuestion}
              </p>
            </div>

            {summary && (
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <div className="rounded-xl border border-white/[0.08] bg-[#0B0F19]/70 px-3.5 py-2 text-xs">
                  <span className="block text-[10px] text-slate-500">
                    Fastest
                  </span>
                  <span className="font-semibold text-white">
                    {AI_MODEL_MAP[summary.fastest.modelId].name}{" "}
                    <span className="font-mono text-cyan-300">
                      ({formatDuration(summary.fastest.durationMs)})
                    </span>
                  </span>
                </div>

                {summary.highestScored && (
                  <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-xs">
                    <span className="flex items-center gap-1 text-[10px] text-emerald-300">
                      <Award className="h-3 w-3" />
                      Top Reliability
                    </span>
                    <span className="font-semibold text-white">
                      {AI_MODEL_MAP[summary.highestScored.modelId].name}{" "}
                      <span className="font-mono text-emerald-300">
                        ({summary.highestScored.report!.reliabilityScore}%)
                      </span>
                    </span>
                  </div>
                )}

                <div className="rounded-xl border border-white/[0.08] bg-[#0B0F19]/70 px-3.5 py-2 text-xs">
                  <span className="block text-[10px] text-slate-500">
                    Avg. Length
                  </span>
                  <span className="font-mono font-semibold text-slate-200">
                    {summary.avgWords} words
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Side-by-Side Model Answer Columns */}
          <div className={`grid gap-4 ${gridColsClass}`}>
            {entries.map((entry, idx) => {
              const model = AI_MODEL_MAP[entry.modelId];
              const badge = getSourceModeBadge(entry);
              const isWinner =
                summary?.highestScored?.modelId === entry.modelId &&
                completedEntries.length >= 2;
              const tone = entry.report
                ? getScoreTone(entry.report.reliabilityScore)
                : null;
              const words = countWords(entry.answer);

              return (
                <motion.article
                  key={entry.modelId}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  className={`glass-panel flex flex-col overflow-hidden ${
                    isWinner
                      ? "border-emerald-500/40 shadow-[0_0_28px_-14px_rgba(16,185,129,0.5)]"
                      : ""
                  }`}
                >
                  {/* Column Header */}
                  <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] p-4">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#0B0F19]">
                        <AIModelLogo modelId={entry.modelId} size={19} />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="truncate text-sm font-bold text-white">
                            {model.name}
                          </h3>
                          {isWinner && (
                            <span
                              title="Highest Reliability Score"
                              className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300"
                            >
                              <Award className="h-2.5 w-2.5" />
                              Best
                            </span>
                          )}
                        </div>
                        <p className="truncate text-[11px] text-slate-400">
                          {model.provider}
                        </p>
                      </div>
                    </div>

                    {entry.status === "done" || entry.status === "verifying" ? (
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium whitespace-nowrap ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    ) : entry.status === "error" ? (
                      <span className="shrink-0 rounded-full border border-red-500/35 bg-red-500/10 px-2 py-0.5 text-[10px] font-medium text-red-300">
                        Error
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-medium text-cyan-300">
                        <Loader2 className="h-2.5 w-2.5 animate-spin" />
                        Asking
                      </span>
                    )}
                  </div>

                  {/* Reliability Score Bar (when verified) */}
                  {entry.status === "done" && entry.report && tone && (
                    <div className="border-b border-white/[0.07] bg-[#0B0F19]/45 px-4 py-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-400">
                          Reliability Score
                        </span>
                        <span
                          className={`font-mono text-sm font-bold ${tone.textClass}`}
                        >
                          {entry.report.reliabilityScore}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${entry.report.reliabilityScore}%`,
                          }}
                          transition={{ duration: 0.65, ease: "easeOut" }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: tone.stroke }}
                        />
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-mono">
                        <span className="inline-flex items-center gap-1 text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          {entry.report.breakdown.supportedCount}
                        </span>
                        <span className="inline-flex items-center gap-1 text-red-300">
                          <XCircle className="h-3 w-3" />
                          {entry.report.breakdown.contradictedCount}
                        </span>
                        <span className="inline-flex items-center gap-1 text-amber-300">
                          <HelpCircle className="h-3 w-3" />
                          {entry.report.breakdown.unverifiedCount}
                        </span>
                        <span className="ml-auto text-slate-500">
                          {entry.report.verdictLabel}
                        </span>
                      </div>
                    </div>
                  )}

                  {entry.status === "verifying" && (
                    <div className="flex items-center gap-2 border-b border-white/[0.07] bg-cyan-500/[0.06] px-4 py-2.5 text-[11px] text-cyan-300">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Verifying claims against trusted sources…
                    </div>
                  )}

                  {/* Body: Answer Text */}
                  <div className="flex-1 p-4">
                    {entry.status === "asking" ? (
                      <div className="space-y-2.5 animate-pulse">
                        <div className="h-3 w-11/12 rounded bg-white/[0.07]" />
                        <div className="h-3 w-full rounded bg-white/[0.07]" />
                        <div className="h-3 w-4/5 rounded bg-white/[0.07]" />
                        <div className="h-3 w-2/3 rounded bg-white/[0.05]" />
                      </div>
                    ) : entry.status === "error" ? (
                      <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-3.5 text-xs text-red-300">
                        {entry.error || "Unable to fetch answer."}
                      </div>
                    ) : (
                      <div className="whitespace-pre-line rounded-xl border border-white/[0.05] bg-[#0B0F19]/55 p-3.5 text-xs leading-relaxed text-slate-200 max-h-[360px] overflow-y-auto">
                        {entry.answer}
                      </div>
                    )}

                    {entry.notice && (
                      <p className="mt-2.5 text-[11px] leading-snug text-slate-400">
                        {entry.notice}
                      </p>
                    )}
                  </div>

                  {/* Column Footer */}
                  <div className="flex items-center justify-between gap-2 border-t border-white/[0.07] px-4 py-2.5 text-[11px] text-slate-400">
                    <div className="flex items-center gap-3 font-mono">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-slate-500" />
                        {formatDuration(entry.durationMs)}
                      </span>
                      {words > 0 && <span>{words}w</span>}
                    </div>

                    {entry.status === "done" && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(entry.modelId, entry.answer)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[11px] text-slate-300 transition hover:border-white/20 hover:text-white"
                        >
                          {copiedId === entry.modelId ? (
                            <Check className="h-3 w-3 text-emerald-400" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          {copiedId === entry.modelId ? "Copied" : "Copy"}
                        </button>
                        <Link
                          href={`/verify?model=${entry.modelId}`}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-400 transition hover:text-cyan-300"
                        >
                          Verify
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* Side-by-Side Comparison Matrix Table */}
          {completedEntries.length >= 2 && (
            <div className="glass-panel overflow-hidden">
              <div className="border-b border-white/[0.07] px-5 py-3.5">
                <h2 className="text-sm font-semibold text-white">
                  Comparison Summary Table
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/[0.07] bg-[#0B0F19]/50 text-[11px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-5 py-3 font-medium">Model</th>
                      <th className="px-4 py-3 font-medium">Mode</th>
                      <th className="px-4 py-3 font-medium">Time</th>
                      <th className="px-4 py-3 font-medium">Length</th>
                      {hasAnyReport && (
                        <>
                          <th className="px-4 py-3 font-medium">Score</th>
                          <th className="px-4 py-3 font-medium">Supported</th>
                          <th className="px-4 py-3 font-medium">Contradicted</th>
                          <th className="px-4 py-3 font-medium">Unverified</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {completedEntries.map((entry) => {
                      const model = AI_MODEL_MAP[entry.modelId];
                      const badge = getSourceModeBadge(entry);
                      const tone = entry.report
                        ? getScoreTone(entry.report.reliabilityScore)
                        : null;
                      return (
                        <tr
                          key={entry.modelId}
                          className="transition hover:bg-white/[0.02]"
                        >
                          <td className="px-5 py-3 font-semibold text-white">
                            <span className="inline-flex items-center gap-2">
                              <AIModelLogo modelId={entry.modelId} size={15} />
                              {model.name}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${badge.cls}`}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-300">
                            {formatDuration(entry.durationMs)}
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-300">
                            {countWords(entry.answer)} words
                          </td>
                          {hasAnyReport && (
                            <>
                              <td
                                className={`px-4 py-3 font-mono font-bold ${
                                  tone ? tone.textClass : "text-slate-500"
                                }`}
                              >
                                {entry.report
                                  ? `${entry.report.reliabilityScore}%`
                                  : "—"}
                              </td>
                              <td className="px-4 py-3 font-mono text-emerald-300">
                                {entry.report
                                  ? entry.report.breakdown.supportedCount
                                  : "—"}
                              </td>
                              <td className="px-4 py-3 font-mono text-red-300">
                                {entry.report
                                  ? entry.report.breakdown.contradictedCount
                                  : "—"}
                              </td>
                              <td className="px-4 py-3 font-mono text-amber-300">
                                {entry.report
                                  ? entry.report.breakdown.unverifiedCount
                                  : "—"}
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
