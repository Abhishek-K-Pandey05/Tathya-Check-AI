"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Info,
  Loader2,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { AIModelId, VerificationReport } from "@/types";
import { AI_MODELS, AI_MODEL_MAP } from "@/lib/models";
import { SAMPLE_SCENARIOS } from "@/lib/sampleData";
import { loadHistory, saveReportToHistory } from "@/lib/storage";
import { AIModelLogo } from "@/components/AIModelLogo";
import { VerificationPipeline } from "@/components/VerificationPipeline";
import { VerificationResults } from "@/components/VerificationResults";
import { useAccount } from "@/components/AccountProvider";

function VerifyWorkbenchInner() {
  const searchParams = useSearchParams();
  const { apiStatus } = useAccount();

  const [selectedModel, setSelectedModel] = useState<AIModelId>("chatgpt");
  const [question, setQuestion] = useState("");
  const [generatedAnswer, setGeneratedAnswer] = useState<string | null>(null);
  const [answerMeta, setAnswerMeta] = useState<{
    modelId: AIModelId;
    modelName: string;
    question: string;
    isSample: boolean;
    notice: string;
    generatedAt: string;
  } | null>(null);

  const [isAsking, setIsAsking] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);

  const [isVerifying, setIsVerifying] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const [report, setReport] = useState<VerificationReport | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const pipelineRef = useRef<HTMLDivElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  // Respect URL query params (?model=gemini, ?sample=climate-paris, ?report=<id>)
  useEffect(() => {
    const modelParam = searchParams.get("model") as AIModelId | null;
    if (modelParam && AI_MODEL_MAP[modelParam]) {
      setSelectedModel(modelParam);
    }

    const reportId = searchParams.get("report");
    if (reportId) {
      const found = loadHistory().find((r) => r.id === reportId);
      if (found) {
        setSelectedModel(found.modelId);
        setQuestion(found.question);
        setGeneratedAnswer(found.aiAnswer);
        setAnswerMeta({
          modelId: found.modelId,
          modelName: found.modelName,
          question: found.question,
          isSample: found.dataMode !== "live",
          notice: found.dataModeNotice,
          generatedAt: found.verifiedAt,
        });
        setReport(found);
        setActiveStage(7);
        return;
      }
    }

    const sampleId = searchParams.get("sample");
    if (sampleId) {
      const scenario = SAMPLE_SCENARIOS.find((s) => s.id === sampleId);
      if (scenario) {
        setSelectedModel(scenario.defaultModelId);
        setQuestion(scenario.question);
        setGeneratedAnswer(scenario.aiAnswer);
        setAnswerMeta({
          modelId: scenario.defaultModelId,
          modelName: AI_MODEL_MAP[scenario.defaultModelId].name,
          question: scenario.question,
          isSample: true,
          notice:
            "Sample Demo Answer loaded — Click Verify Answer to watch the 6-stage engine analyze its claims.",
          generatedAt: new Date().toISOString(),
        });
        setReport(null);
        setActiveStage(0);
      }
    }
  }, [searchParams]);

  const activeModelInfo = AI_MODEL_MAP[selectedModel];

  const handleLoadSample = (scenarioId: string) => {
    const scenario = SAMPLE_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) return;
    setQuestion(scenario.question);
    setSelectedModel(scenario.defaultModelId);
    setGeneratedAnswer(null);
    setAnswerMeta(null);
    setReport(null);
    setActiveStage(0);
    setAskError(null);
    setVerifyError(null);
  };

  const handleAskQuestion = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = question.trim();
    if (trimmed.length < 4) {
      setAskError("Please enter a question with at least 4 characters.");
      return;
    }

    setAskError(null);
    setVerifyError(null);
    setReport(null);
    setActiveStage(0);
    setIsAsking(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modelId: selectedModel, question: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate AI answer.");
      }

      setGeneratedAnswer(data.answer);
      setAnswerMeta({
        modelId: data.modelId,
        modelName: data.modelName,
        question: data.question,
        isSample: data.isSample,
        notice: data.notice,
        generatedAt: data.generatedAt,
      });
    } catch (err) {
      setAskError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsAsking(false);
    }
  };

  const handleVerifyAnswer = async () => {
    if (!generatedAnswer || !answerMeta) return;

    setVerifyError(null);
    setReport(null);
    setIsVerifying(true);
    setActiveStage(1);

    setTimeout(() => {
      pipelineRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);

    // Kick off actual backend verification in parallel with smooth stage progression
    const verifyPromise = fetch("/api/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: answerMeta.question,
        modelId: answerMeta.modelId,
        aiAnswer: generatedAnswer,
      }),
    }).then(async (res) => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");
      return data.report as VerificationReport;
    });

    try {
      // Visually animate through all 6 stages so the user clearly tracks each step
      for (let stage = 1; stage <= 6; stage++) {
        setActiveStage(stage);
        await new Promise((resolve) => setTimeout(resolve, 420));
      }

      const verifiedReport = await verifyPromise;
      setReport(verifiedReport);
      setActiveStage(7);
      saveReportToHistory(verifiedReport);

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } catch (err) {
      setVerifyError(
        err instanceof Error ? err.message : "Unable to complete verification."
      );
      setActiveStage(0);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-cyan-400">
            <Sparkles className="h-3.5 w-3.5" />
            AI Answer Verification Workbench
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Ask an AI. Verify Every Claim.
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            Choose your preferred AI model, generate an answer, and run Tathya
            Check&apos;s independent 6-stage verification engine.
          </p>
        </div>

        {/* Mode status pill */}
        <div
          className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium ${
            apiStatus?.defaultMode === "live"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : apiStatus?.defaultMode === "hybrid"
              ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
              : "border-amber-500/30 bg-amber-500/10 text-amber-300"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              apiStatus?.defaultMode === "live"
                ? "bg-emerald-400"
                : apiStatus?.defaultMode === "hybrid"
                ? "bg-cyan-400"
                : "bg-amber-400 animate-pulse"
            }`}
          />
          {apiStatus?.defaultMode === "live"
            ? "Live API Mode"
            : apiStatus?.defaultMode === "hybrid"
            ? "Hybrid Mode (Live Search)"
            : "Sample Demo Mode"}
        </div>
      </div>

      {/* Transparency banner when keys are not configured */}
      {apiStatus && apiStatus.defaultMode !== "live" && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-blue-500/20 bg-blue-500/[0.07] px-4 py-3 text-xs text-blue-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
          <p className="leading-relaxed">
            {apiStatus.defaultMode === "hybrid" ? (
              <>
                <strong>Hybrid Mode Active:</strong> Live source verification is{" "}
                <strong className="text-cyan-300">enabled</strong> via{" "}
                <code className="text-cyan-300">
                  {apiStatus.liveSearchProvider.toUpperCase()}
                </code>{" "}
                reference lookup. Add AI model API keys in{" "}
                <code className="text-cyan-300">.env.local</code> to switch AI
                answer generation from sample mode to live model responses.
              </>
            ) : (
              <>
                <strong>Transparent Mode Notice:</strong> Live AI or search API
                keys aren&apos;t configured yet in{" "}
                <code className="text-cyan-300">.env.local</code>. Try any
                curated sample question below to inspect full claim-level
                verification backed by real canonical official portals, clearly
                labeled as Sample Demo Data.
              </>
            )}
          </p>
        </div>
      )}

      {/* 1. AI MODEL SELECTION PANEL */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">
            1. Select AI Model
          </h2>
          <span className="text-xs text-slate-400">
            Selected:{" "}
            <strong className="text-cyan-300">{activeModelInfo.name}</strong>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {AI_MODELS.map((model) => {
            const isSelected = selectedModel === model.id;
            const isLiveConfigured =
              apiStatus?.configuredModels.includes(model.id) ?? false;

            return (
              <button
                key={model.id}
                type="button"
                onClick={() => setSelectedModel(model.id)}
                className={`group relative flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                  isSelected
                    ? "border-blue-500 bg-gradient-to-b from-blue-600/20 to-[#171F2E] shadow-glow"
                    : "border-white/[0.08] bg-[#171F2E]/80 hover:border-white/25 hover:bg-[#1E293B]/80"
                }`}
                aria-pressed={isSelected}
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#0B0F19]">
                    <AIModelLogo modelId={model.id} size={20} />
                  </div>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border transition ${
                      isSelected
                        ? "border-cyan-400 bg-cyan-400 text-[#0B0F19]"
                        : "border-white/20 bg-transparent"
                    }`}
                  >
                    {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                </div>

                <span className="mt-3 text-sm font-semibold text-white">
                  {model.name}
                </span>
                <span className="text-[11px] text-slate-400">{model.provider}</span>

                <span
                  className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    isLiveConfigured
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-white/5 text-slate-400"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isLiveConfigured ? "bg-emerald-400" : "bg-amber-400/80"
                    }`}
                  />
                  {isLiveConfigured ? "Live API" : "Sample"}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. QUESTION INPUT PANEL */}
      <section className="glass-panel mt-6 p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <span>2. Ask a Question</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/15 px-2.5 py-0.5 text-xs font-medium text-blue-200">
              <AIModelLogo modelId={selectedModel} size={13} />
              {activeModelInfo.name}
            </span>
          </div>
          <span className="text-[11px] text-slate-400">
            Press Ctrl+Enter to submit
          </span>
        </div>

        <form onSubmit={handleAskQuestion}>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                handleAskQuestion();
              }
            }}
            rows={4}
            placeholder={`Ask ${activeModelInfo.name} any factual question to test its reliability...`}
            className="w-full resize-y rounded-xl border border-white/10 bg-[#0B0F19] p-4 text-sm leading-relaxed text-white placeholder-slate-500 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />

          {/* Sample Question Chips */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-slate-400">
              Try sample:
            </span>
            {SAMPLE_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleLoadSample(sc.id)}
                className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-300 transition hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-200"
              >
                {sc.category}
              </button>
            ))}
          </div>

          {askError && (
            <p className="mt-3 text-xs font-medium text-red-400">{askError}</p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-slate-500">
              Answers are independently checked against external evidence — never
              rubber-stamped.
            </p>
            <button
              type="submit"
              disabled={isAsking}
              className="btn-primary px-6 py-2.5"
            >
              {isAsking ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {isAsking ? "Generating Answer..." : "Ask Question"}
            </button>
          </div>
        </form>
      </section>

      {/* 3. GENERATED AI ANSWER PANEL */}
      {generatedAnswer && answerMeta && (
        <section className="glass-panel mt-6 border-white/15 bg-[#141D2C]/95 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#0B0F19]">
                <AIModelLogo modelId={answerMeta.modelId} size={22} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  {answerMeta.modelName} Response
                </h3>
                <p className="text-[11px] text-slate-400">
                  {new Date(answerMeta.generatedAt).toLocaleTimeString()}
                </p>
              </div>
            </div>

            <span
              className={`rounded-full border px-3 py-1 text-[11px] font-medium ${
                answerMeta.isSample
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              }`}
            >
              {answerMeta.isSample ? "Sample Demo Answer" : "Live API Response"}
            </span>
          </div>

          <div className="mt-4 whitespace-pre-line rounded-xl border border-white/[0.06] bg-[#0B0F19]/65 p-4 text-sm leading-relaxed text-slate-200">
            {generatedAnswer}
          </div>

          <p className="mt-2.5 text-[11px] text-slate-400">{answerMeta.notice}</p>

          {verifyError && (
            <p className="mt-3 text-xs font-medium text-red-400">{verifyError}</p>
          )}

          {/* Prominent Verify Answer CTA */}
          <div className="mt-5 flex flex-col items-start justify-between gap-3 border-t border-white/[0.07] pt-5 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-400">
              Ready to audit every factual claim against trusted sources?
            </p>
            <button
              type="button"
              onClick={handleVerifyAnswer}
              disabled={isVerifying}
              className="btn-primary w-full px-7 py-3 text-sm shadow-glow-cyan sm:w-auto"
            >
              {isVerifying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              {isVerifying ? "Verifying Claims..." : "Verify Answer"}
            </button>
          </div>
        </section>
      )}

      {/* 4. ANIMATED 6-STAGE VERIFICATION PIPELINE */}
      {(isVerifying || activeStage === 7) && (
        <div ref={pipelineRef} className="mt-6">
          <VerificationPipeline
            activeStage={activeStage}
            stageLogs={report?.stageLogs}
            isComplete={activeStage === 7 && Boolean(report)}
          />
        </div>
      )}

      {/* 5. RESULTS DASHBOARD & REPORT */}
      {report && (
        <div ref={resultsRef} className="mt-8 scroll-mt-24">
          <VerificationResults report={report} />
        </div>
      )}
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-slate-400">
          Loading verification workbench...
        </div>
      }
    >
      <VerifyWorkbenchInner />
    </Suspense>
  );
}
