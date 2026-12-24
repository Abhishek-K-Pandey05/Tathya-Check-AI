"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Globe2,
  Lock,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { HeroConstellation } from "@/components/HeroConstellation";
import { AIModelLogo } from "@/components/AIModelLogo";
import { AI_MODELS, VERIFICATION_STAGES } from "@/lib/models";

const FEATURES = [
  {
    icon: FileSearch,
    title: "Claim-Level Extraction",
    description:
      "Breaks long AI answers into individual verifiable statements, dates, numbers, and entities instead of vague whole-text scoring.",
    accent: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  },
  {
    icon: Globe2,
    title: "Tiered Trusted Sources",
    description:
      "Prioritizes government portals, official organizations, peer-reviewed research publications, and verified news over blogs.",
    accent: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
  },
  {
    icon: Scale,
    title: "Contradiction Detection",
    description:
      "Independently compares each claim against retrieved evidence to flag polarity conflicts, outdated numbers, and unsupported speculation.",
    accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  },
  {
    icon: ShieldCheck,
    title: "Evidence-Based Scoring",
    description:
      "Produces a transparent 0–100% reliability score backed by clickable source links and downloadable PDF verification reports.",
    accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
];

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* Background atmospheric glow + subtle grid */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[640px] bg-hero-glow" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[640px] subtle-grid opacity-60 [mask-image:linear-gradient(to_bottom,white,transparent)]" />

      {/* HERO SECTION */}
      <section className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-24 lg:pt-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-medium text-blue-300">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              Independent AI Answer Verification Platform
            </div>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Don&apos;t Just Trust AI.{" "}
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent">
                Verify It.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Compare AI-generated answers with trusted sources and discover how
              reliable the information really is.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link href="/verify" className="btn-primary px-7 py-3.5 text-sm">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/verify?sample=climate-paris"
                className="btn-secondary px-6 py-3.5 text-sm"
              >
                Explore Sample Report (92%)
              </Link>
            </div>

            <div className="mt-9 grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-6">
              <div>
                <p className="font-mono text-2xl font-bold text-white">6</p>
                <p className="text-xs text-slate-400">AI Models Supported</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-cyan-400">6-Stage</p>
                <p className="text-xs text-slate-400">Verification Pipeline</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-emerald-400">100%</p>
                <p className="text-xs text-slate-400">Zero Fake Citations</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <HeroConstellation />
          </motion.div>
        </div>
      </section>

      {/* QUICK MODEL LAUNCHER */}
      <section className="border-y border-white/[0.07] bg-[#111827]/55">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-cyan-400">
                Multi-Model Verification
              </h2>
              <p className="mt-1 text-lg font-semibold text-white">
                Select any AI model to ask and verify instantly
              </p>
            </div>
            <Link
              href="/verify"
              className="text-xs font-medium text-blue-400 hover:text-cyan-300 transition"
            >
              Open Verification Workbench →
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {AI_MODELS.map((model) => (
              <Link
                key={model.id}
                href={`/verify?model=${model.id}`}
                className="glass-panel glass-card-hover group flex flex-col items-center p-4 text-center"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#0B0F19] transition group-hover:scale-105 group-hover:border-blue-400/40">
                  <AIModelLogo modelId={model.id} size={22} />
                </div>
                <span className="mt-3 text-sm font-semibold text-white">
                  {model.name}
                </span>
                <span className="mt-0.5 text-[11px] text-slate-400">
                  {model.provider}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* PLATFORM CAPABILITIES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-blue-400">
            Why Tathya Check
          </span>
          <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Built for Evidence, Not Assumptions
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            Modern AI models sound confident even when hallucinating dates,
            numbers, or outdated guidance. Tathya Check checks every factual
            claim independently.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="glass-panel glass-card-hover p-6">
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${feat.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-white">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6-STAGE PIPELINE PREVIEW */}
      <section className="border-t border-white/[0.07] bg-[#111827]/45">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                Verification Architecture
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
                How Every Answer Is Audited
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Unlike simple AI-checking-AI prompts, Tathya Check runs a
                transparent six-stage pipeline that retrieves authoritative
                sources and scores individual claims separately.
              </p>

              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>Supported Claims — verified by official evidence</span>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-200">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-red-400" />
                  <span>Contradicted Claims — conflict with trusted records</span>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                  <Lock className="h-4 w-4 shrink-0 text-amber-400" />
                  <span>Unverified Claims — insufficient public confirmation</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-7">
              {VERIFICATION_STAGES.map((stage) => (
                <div key={stage.id} className="glass-panel p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 font-mono text-xs font-bold text-blue-300 ring-1 ring-blue-500/30">
                      0{stage.id}
                    </span>
                    <h3 className="text-sm font-semibold text-white leading-snug">
                      {stage.title}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                    {stage.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="glass-panel relative overflow-hidden border-blue-500/30 bg-gradient-to-br from-[#172235] via-[#111827] to-[#0E1A2B] px-6 py-14 text-center sm:px-12">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[520px] -translate-x-1/2 rounded-full bg-blue-500/20 blur-3xl" />
          <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
            Tathya Check Promise
          </p>
          <h2 className="relative mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            &ldquo;AI Gives Answers. Tathya Check Gives Confidence.&rdquo;
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
            Start verifying answers from ChatGPT, Google Gemini, Claude,
            DeepSeek, Grok, and Meta AI in seconds.
          </p>
          <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link href="/verify" className="btn-primary px-8 py-3.5 text-sm">
              Start Verifying Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/pricing" className="btn-secondary px-6 py-3.5 text-sm">
              View Plans &amp; Pricing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
