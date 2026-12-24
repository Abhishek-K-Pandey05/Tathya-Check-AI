"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileDown,
  FileText,
  Globe2,
  HelpCircle,
  Info,
  Lock,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type { ClaimCategory, VerificationReport } from "@/types";
import { ReliabilityMeter } from "./ReliabilityMeter";
import { AIModelLogo } from "./AIModelLogo";
import { useAccount } from "./AccountProvider";
import { SOURCE_TIER_META, getScoreTone } from "@/lib/models";
import { downloadVerificationPdf } from "@/lib/pdfReport";

function SourceFavicon({ domain }: { domain: string }) {
  const letters = domain
    .replace(/^www\./, "")
    .split(".")[0]
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#0B0F19] font-mono text-xs font-bold text-cyan-300">
      {letters || <Globe2 className="h-4 w-4" />}
    </div>
  );
}

export function VerificationResults({
  report,
  showSources = true,
}: {
  report: VerificationReport;
  showSources?: boolean;
}) {
  const { canDownloadPdf, setUpgradeModalOpen, user } = useAccount();
  const [activeTab, setActiveTab] = useState<"all" | ClaimCategory>("all");
  const [downloading, setDownloading] = useState(false);

  const tone = getScoreTone(report.reliabilityScore);
  const sourceMap = new Map(report.sources.map((s) => [s.id, s]));

  const filteredClaims =
    activeTab === "all"
      ? report.claims
      : report.claims.filter((c) => c.category === activeTab);

  const handleDownloadPdf = () => {
    if (!canDownloadPdf) {
      setUpgradeModalOpen(true);
      return;
    }
    setDownloading(true);
    try {
      downloadVerificationPdf(report);
    } finally {
      setTimeout(() => setDownloading(false), 450);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="space-y-6"
    >
      {/* Transparency Banner for Sample Mode */}
      {report.dataMode !== "live" && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3.5 text-xs text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <span className="font-semibold text-amber-300">
              Demonstration / Sample Mode:
            </span>{" "}
            {report.dataModeNotice}
          </div>
        </div>
      )}

      {/* A. RELIABILITY SCORE SUMMARY */}
      <div className="glass-panel border-blue-500/20 bg-gradient-to-br from-[#171F2E]/95 to-[#101726]/95 p-6">
        <div className="flex flex-col items-center gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="shrink-0">
            <ReliabilityMeter
              score={report.reliabilityScore}
              label={report.verdictLabel}
            />
          </div>

          <div className="flex-1 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0B0F19] px-3 py-1 text-xs font-medium text-slate-200">
                <AIModelLogo modelId={report.modelId} size={14} />
                {report.modelName}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${tone.bgClass} ${tone.textClass} ${tone.borderClass}`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {report.reliabilityScore}% — {report.verdictLabel}
              </span>
              <span
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide ${
                  report.dataMode === "live"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                }`}
              >
                {report.dataMode === "live" ? "Live API Verified" : "Sample Demo Data"}
              </span>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white">
                Verification Results Dashboard
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                {report.conclusion}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.08] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Supported
                </div>
                <p className="mt-1 font-mono text-2xl font-bold text-white">
                  {report.breakdown.supportedCount}
                </p>
              </div>
              <div className="rounded-xl border border-red-500/25 bg-red-500/[0.08] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-red-300">
                  <XCircle className="h-4 w-4" />
                  Contradicted
                </div>
                <p className="mt-1 font-mono text-2xl font-bold text-white">
                  {report.breakdown.contradictedCount}
                </p>
              </div>
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.08] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-amber-300">
                  <HelpCircle className="h-4 w-4" />
                  Unverified
                </div>
                <p className="mt-1 font-mono text-2xl font-bold text-white">
                  {report.breakdown.unverifiedCount}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* B. VERIFICATION CATEGORIES */}
      <div className="glass-panel p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-lg font-bold text-white">
              Claim-by-Claim Analysis
            </h3>
            <p className="text-xs text-slate-400">
              Individual factual assertions extracted and evaluated independently.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/[0.08] bg-[#0B0F19]/80 p-1">
            {(
              [
                { id: "all", label: `All (${report.claims.length})` },
                {
                  id: "supported",
                  label: `Supported (${report.breakdown.supportedCount})`,
                },
                {
                  id: "contradicted",
                  label: `Contradicted (${report.breakdown.contradictedCount})`,
                },
                {
                  id: "unverified",
                  label: `Unverified (${report.breakdown.unverifiedCount})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === tab.id
                    ? "bg-blue-600/25 text-blue-200 ring-1 ring-blue-500/40"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {filteredClaims.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 py-10 text-center text-sm text-slate-400">
              No claims found in this category.
            </div>
          ) : (
            filteredClaims.map((claim) => {
              const style =
                claim.category === "supported"
                  ? {
                      wrap: "border-emerald-500/25 bg-emerald-500/[0.06]",
                      badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
                      icon: <CheckCircle2 className="h-4 w-4 text-emerald-400" />,
                      label: "Supported Claim",
                    }
                  : claim.category === "contradicted"
                  ? {
                      wrap: "border-red-500/30 bg-red-500/[0.07]",
                      badge: "bg-red-500/15 text-red-300 border-red-500/30",
                      icon: <XCircle className="h-4 w-4 text-red-400" />,
                      label: "Contradicted Claim",
                    }
                  : {
                      wrap: "border-amber-500/25 bg-amber-500/[0.06]",
                      badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
                      icon: <AlertTriangle className="h-4 w-4 text-amber-400" />,
                      label: "Unverified Claim",
                    };

              return (
                <div
                  key={claim.id}
                  className={`rounded-xl border p-4 transition ${style.wrap}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}
                    >
                      {style.icon}
                      {style.label}
                    </span>
                    {claim.confidence > 0 && (
                      <span className="font-mono text-[11px] text-slate-400">
                        Confidence: <strong className="text-slate-200">{claim.confidence}%</strong>
                      </span>
                    )}
                  </div>

                  <p className="mt-2.5 text-sm font-medium leading-relaxed text-white">
                    &ldquo;{claim.text}&rdquo;
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {claim.reasoning}
                  </p>

                  {claim.contradictionNote && (
                    <div className="mt-2.5 rounded-lg border border-red-500/30 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                      <strong className="text-red-300">Correction / Conflict:</strong>{" "}
                      {claim.contradictionNote}
                    </div>
                  )}

                  {claim.sourceIds.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {claim.sourceIds.map((sid) => {
                        const src = sourceMap.get(sid);
                        if (!src) return null;
                        return (
                          <a
                            key={sid}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0B0F19]/80 px-2.5 py-1 text-[11px] text-cyan-300 transition hover:border-cyan-400/50 hover:text-cyan-200"
                          >
                            <Globe2 className="h-3 w-3" />
                            {src.domain}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* C. TRUSTED SOURCES */}
      {showSources && (
      <div className="glass-panel p-6">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
          <div>
            <h3 className="text-lg font-bold text-white">Trusted Sources Used</h3>
            <p className="text-xs text-slate-400">
              Prioritizing government portals, official organizations, academic
              research, and verified publications.
            </p>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-slate-300">
            {report.sources.length} source{report.sources.length === 1 ? "" : "s"}
          </span>
        </div>

        {report.sources.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-amber-500/30 bg-amber-500/[0.05] p-6 text-center text-xs leading-relaxed text-amber-200">
            No live web sources were retrieved for this custom prompt because no
            search API key (<code className="text-amber-100">TAVILY_API_KEY</code>{" "}
            or <code className="text-amber-100">SERPER_API_KEY</code>) is set.
            Tathya Check never fabricates source URLs.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {report.sources.map((src) => {
              const tier = SOURCE_TIER_META[src.tier];
              return (
                <div
                  key={src.id}
                  className="flex flex-col rounded-xl border border-white/[0.08] bg-[#111827]/85 p-4 transition hover:border-cyan-500/35"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <SourceFavicon domain={src.domain} />
                      <div>
                        <h4 className="text-sm font-semibold text-white">
                          {src.name}
                        </h4>
                        <p className="font-mono text-[11px] text-slate-400">
                          {src.domain}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${tier.className}`}
                    >
                      {tier.label}
                    </span>
                  </div>

                  <p className="mt-3 flex-1 text-xs leading-relaxed text-slate-300">
                    &ldquo;{src.excerpt}&rdquo;
                  </p>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-[11px]">
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Calendar className="h-3 w-3" />
                      {src.publishedDate || "Date unavailable"}
                    </span>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-cyan-400 hover:text-cyan-300 hover:underline"
                    >
                      Visit Official Source
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      )}

      {/* D. DETAILED VERIFICATION REPORT */}
      <div className="glass-panel border-blue-500/25 bg-[#121A2A]/95 p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/15">
              <FileText className="h-5 w-5 text-blue-300" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                Detailed Verification Report
              </h3>
              <p className="text-xs text-slate-400">
                Report ID:{" "}
                <span className="font-mono text-slate-300">{report.id}</span> •{" "}
                {new Date(report.verifiedAt).toLocaleString()}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="btn-primary px-5 py-2.5 text-xs sm:text-sm"
          >
            {canDownloadPdf ? (
              <FileDown className="h-4 w-4" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            {downloading
              ? "Generating PDF..."
              : canDownloadPdf
              ? "Download Report (PDF)"
              : "Download Report (PDF) • Pro"}
          </button>
        </div>

        {!canDownloadPdf && (
          <p className="mt-3 text-[11px] text-slate-400">
            Currently on <strong className="capitalize text-slate-200">{user.plan}</strong> plan.
            Basic online verification is free — detailed downloadable PDF reports are
            available with Basic (₹99/mo), Pro (₹299/mo), and Premium (₹599/mo).
          </p>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-white/[0.07] bg-[#0B0F19]/65 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-400">
              Original User Question
            </p>
            <p className="mt-1.5 text-sm font-medium text-white">
              {report.question}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[#0B0F19]/65 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
              AI Model &amp; Final Score
            </p>
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                <AIModelLogo modelId={report.modelId} size={18} />
                {report.modelName}
              </span>
              <span className={`font-mono text-lg font-bold ${tone.textClass}`}>
                {report.reliabilityScore}%
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              {report.breakdown.formulaNote}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-white/[0.07] bg-[#0B0F19]/65 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Original AI-Generated Answer
          </p>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-300">
            {report.aiAnswer}
          </p>
        </div>

        <div className="mt-4 rounded-xl border border-cyan-500/25 bg-cyan-500/[0.06] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
            Final Verification Conclusion
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-100">
            {report.conclusion}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
