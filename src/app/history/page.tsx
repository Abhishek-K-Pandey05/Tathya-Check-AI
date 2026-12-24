"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  History,
  RotateCcw,
  Search,
  Trash2,
  X,
  XCircle,
  HelpCircle,
} from "lucide-react";
import type { AIModelId, VerificationReport } from "@/types";
import { AI_MODELS, getScoreTone } from "@/lib/models";
import {
  clearHistory,
  deleteHistoryReport,
  loadHistory,
  resetSampleHistory,
} from "@/lib/storage";
import { AIModelLogo } from "@/components/AIModelLogo";
import { VerificationResults } from "@/components/VerificationResults";

export default function HistoryPage() {
  const [reports, setReports] = useState<VerificationReport[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [modelFilter, setModelFilter] = useState<"all" | AIModelId>("all");
  const [bandFilter, setBandFilter] = useState<"all" | "high" | "medium" | "low">("all");
  const [selectedReport, setSelectedReport] = useState<VerificationReport | null>(null);

  useEffect(() => {
    setReports(loadHistory());
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      if (modelFilter !== "all" && r.modelId !== modelFilter) return false;
      if (bandFilter === "high" && r.reliabilityScore < 75) return false;
      if (bandFilter === "medium" && (r.reliabilityScore < 45 || r.reliabilityScore >= 75))
        return false;
      if (bandFilter === "low" && r.reliabilityScore >= 45) return false;
      if (q) {
        return (
          r.question.toLowerCase().includes(q) ||
          r.modelName.toLowerCase().includes(q) ||
          r.conclusion.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [reports, searchQuery, modelFilter, bandFilter]);

  const stats = useMemo(() => {
    const total = reports.length;
    const avg =
      total > 0
        ? Math.round(reports.reduce((acc, r) => acc + r.reliabilityScore, 0) / total)
        : 0;
    const claims = reports.reduce((acc, r) => acc + r.breakdown.totalClaims, 0);
    const highCount = reports.filter((r) => r.reliabilityScore >= 75).length;
    return { total, avg, claims, highCount };
  }, [reports]);

  const handleDelete = (id: string) => {
    setReports(deleteHistoryReport(id));
    if (selectedReport?.id === id) setSelectedReport(null);
  };

  const handleClear = () => {
    if (confirm("Clear all verification history records from this browser?")) {
      setReports(clearHistory());
      setSelectedReport(null);
    }
  };

  const handleRestoreSamples = () => {
    setReports(resetSampleHistory());
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-cyan-400">
            <History className="h-3.5 w-3.5" />
            Audit Archive
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Verification History
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Search, filter, and reopen previously verified AI answers and
            evidence reports.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRestoreSamples}
            className="btn-secondary px-4 py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore Samples
          </button>
          {reports.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="btn-secondary border-red-500/25 px-4 py-2 text-xs text-red-300 hover:border-red-500/50 hover:text-red-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="glass-panel p-5">
          <p className="text-xs text-slate-400">Total Verifications</p>
          <p className="mt-1 font-mono text-2xl font-bold text-white">{stats.total}</p>
        </div>
        <div className="glass-panel p-5">
          <p className="text-xs text-slate-400">Average Score</p>
          <p className="mt-1 font-mono text-2xl font-bold text-cyan-400">
            {stats.avg}%
          </p>
        </div>
        <div className="glass-panel p-5">
          <p className="text-xs text-slate-400">Claims Audited</p>
          <p className="mt-1 font-mono text-2xl font-bold text-blue-400">
            {stats.claims}
          </p>
        </div>
        <div className="glass-panel p-5">
          <p className="text-xs text-slate-400">High Reliability (≥75%)</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-400">
            {stats.highCount}
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="glass-panel mt-6 flex flex-col gap-3 p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search verified questions, models, or conclusions..."
            className="w-full rounded-xl border border-white/10 bg-[#0B0F19] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2.5">
          <select
            value={modelFilter}
            onChange={(e) => setModelFilter(e.target.value as "all" | AIModelId)}
            aria-label="Filter by AI model"
            className="rounded-xl border border-white/10 bg-[#0B0F19] px-3.5 py-2.5 text-xs font-medium text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Models</option>
            {AI_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            value={bandFilter}
            onChange={(e) =>
              setBandFilter(e.target.value as "all" | "high" | "medium" | "low")
            }
            aria-label="Filter by reliability score"
            className="rounded-xl border border-white/10 bg-[#0B0F19] px-3.5 py-2.5 text-xs font-medium text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Scores</option>
            <option value="high">High (≥ 75%)</option>
            <option value="medium">Moderate (45–74%)</option>
            <option value="low">Low (&lt; 45%)</option>
          </select>
        </div>
      </div>

      {/* Results List */}
      <div className="mt-6 space-y-3">
        {filtered.length === 0 ? (
          <div className="glass-panel py-16 text-center">
            <p className="text-sm font-medium text-slate-300">
              No matching verification records found.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try adjusting your search filters or verify a new answer.
            </p>
            <Link href="/verify" className="btn-primary mt-5 text-xs">
              Verify an Answer
            </Link>
          </div>
        ) : (
          filtered.map((item) => {
            const tone = getScoreTone(item.reliabilityScore);
            return (
              <div
                key={item.id}
                className="glass-panel glass-card-hover flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0B0F19] px-2.5 py-0.5 text-[11px] font-medium text-slate-200">
                      <AIModelLogo modelId={item.modelId} size={13} />
                      {item.modelName}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                        item.dataMode === "live"
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                      }`}
                    >
                      {item.dataMode === "live" ? "Live" : "Sample"}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {new Date(item.verifiedAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>

                  <h3 className="mt-2 truncate text-sm font-semibold text-white sm:text-base">
                    {item.question}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-xs text-slate-400">
                    {item.conclusion}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-slate-300">
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {item.breakdown.supportedCount} supported
                    </span>
                    <span className="inline-flex items-center gap-1 text-red-400">
                      <XCircle className="h-3.5 w-3.5" />
                      {item.breakdown.contradictedCount} contradicted
                    </span>
                    <span className="inline-flex items-center gap-1 text-amber-400">
                      <HelpCircle className="h-3.5 w-3.5" />
                      {item.breakdown.unverifiedCount} unverified
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <div
                    className={`flex h-14 w-16 flex-col items-center justify-center rounded-xl border ${tone.bgClass} ${tone.borderClass}`}
                  >
                    <span className={`font-mono text-lg font-extrabold ${tone.textClass}`}>
                      {item.reliabilityScore}%
                    </span>
                    <span className="text-[9px] uppercase tracking-wider text-slate-300">
                      Score
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedReport(item)}
                    className="btn-primary px-4 py-2.5 text-xs"
                  >
                    Open Report
                  </button>

                  <Link
                    href={`/verify?report=${item.id}`}
                    className="rounded-xl border border-white/10 bg-[#0B0F19] p-2.5 text-slate-400 transition hover:border-cyan-400/40 hover:text-cyan-300"
                    title="Open in Verification Workbench"
                    aria-label="Open in Verification Workbench"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="rounded-xl border border-white/10 bg-[#0B0F19] p-2.5 text-slate-400 transition hover:border-red-500/40 hover:text-red-400"
                    title="Delete record"
                    aria-label="Delete record"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Report Viewer Drawer / Modal */}
      {selectedReport && (
        <div
          className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Saved verification report"
        >
          <div className="relative w-full max-w-5xl rounded-3xl border border-white/15 bg-[#0E1422] p-5 shadow-2xl sm:p-8">
            <div className="mb-5 flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                  Saved Verification Report
                </p>
                <p className="font-mono text-xs text-slate-400">
                  ID: {selectedReport.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white"
                aria-label="Close report"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <VerificationResults report={selectedReport} />
          </div>
        </div>
      )}
    </div>
  );
}
