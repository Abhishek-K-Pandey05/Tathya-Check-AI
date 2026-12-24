import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Cpu,
  Database,
  Landmark,
  Newspaper,
  Scale,
  ShieldCheck,
} from "lucide-react";

const AUTHORITY_TIERS = [
  {
    icon: Landmark,
    tier: "Tier 1 — Government Portals",
    examples: ".gov, .gov.in, ISRO, NASA, NIH, RBI, EU",
    weight: "1.00",
    color: "text-emerald-400 border-emerald-500/25 bg-emerald-500/10",
  },
  {
    icon: Building2,
    tier: "Tier 2 — Official Organizations",
    examples: "WHO, UN, UNFCCC, IMF, World Bank, UNESCO",
    weight: "0.96",
    color: "text-cyan-400 border-cyan-500/25 bg-cyan-500/10",
  },
  {
    icon: BookOpen,
    tier: "Tier 3 — Academic & Research",
    examples: "IPCC, Nature, Science, PubMed/NCBI, arXiv, .edu",
    weight: "0.95",
    color: "text-blue-400 border-blue-500/25 bg-blue-500/10",
  },
  {
    icon: Newspaper,
    tier: "Tier 4 — Verified News & Reference",
    examples: "Reuters, AP News, BBC, The Hindu, Britannica",
    weight: "0.85",
    color: "text-indigo-400 border-indigo-500/25 bg-indigo-500/10",
  },
];

const ARCH_MODULES = [
  {
    icon: Cpu,
    title: "Modular AI Adapters",
    text: "Dedicated REST adapters for ChatGPT, Google Gemini, Claude, DeepSeek, Grok, and Meta AI (Llama), safely isolated on the server with environment variables.",
  },
  {
    icon: Scale,
    title: "Independent Verification Engine",
    text: "Local NLP claim extraction, semantic claim-to-evidence overlap scoring, negation & numeric conflict checks, and transparent formula-based scoring.",
  },
  {
    icon: Database,
    title: "Extensible Storage Layer",
    text: "Zero-setup local history storage out of the box, paired with an included PostgreSQL/Supabase schema (supabase/schema.sql) for production deployments.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Hero */}
      <div className="glass-panel relative overflow-hidden border-blue-500/25 bg-gradient-to-br from-[#172235] via-[#111827] to-[#0B0F19] p-8 sm:p-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          About Tathya Check
        </span>
        <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          AI Gives Answers.{" "}
          <span className="text-cyan-400">Tathya Check Gives Confidence.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          <em>&ldquo;Tathya&rdquo;</em> means <strong>fact</strong> or{" "}
          <strong>truth</strong>. As generative AI becomes part of everyday
          decisions in education, journalism, healthcare, and finance, users
          need an independent layer that separates verified facts from
          confident-sounding hallucinations.
        </p>
      </div>

      {/* Integrity Promise */}
      <section className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="glass-panel p-6">
          <h2 className="text-xl font-bold text-white">Our Mission</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            We believe trust in AI must be earned through traceable evidence —
            not blind confidence. Tathya Check inspects every answer at the
            individual claim level, retrieves authoritative sources, highlights
            contradictions clearly, and summarizes reliability with full
            transparency.
          </p>
        </div>

        <div className="glass-panel border-emerald-500/20 bg-emerald-500/[0.04] p-6">
          <h2 className="text-xl font-bold text-white">
            Zero-Fabrication Promise
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Tathya Check never invents fake verification scores or fabricated
            URLs. When live search API keys aren&apos;t connected, demonstration
            records are clearly labeled as <strong>Sample Demo Data</strong>,
            and custom prompts are honestly marked as <strong>Unverified</strong>{" "}
            until live sources are configured.
          </p>
        </div>
      </section>

      {/* Source Authority Hierarchy */}
      <section className="mt-14">
        <h2 className="text-2xl font-bold text-white">
          Trusted Source Authority Hierarchy
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Retrieved sources are scored and prioritized based on institutional
          accountability and peer review standards.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {AUTHORITY_TIERS.map((t) => {
            const Icon = t.icon;
            return (
              <div
                key={t.tier}
                className="glass-panel flex items-start gap-4 p-5"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${t.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white">{t.tier}</h3>
                    <span className="font-mono text-xs font-semibold text-cyan-300">
                      w={t.weight}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {t.examples}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Modular Technical Architecture */}
      <section className="mt-14">
        <h2 className="text-2xl font-bold text-white">
          Modular Technical Architecture
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Designed like a production SaaS platform ready for live API keys,
          database persistence, and team workflows.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {ARCH_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div key={mod.title} className="glass-panel p-6">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/25 bg-blue-500/10 text-blue-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-white">
                  {mod.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
                  {mod.text}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <div className="mt-14 flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#171F2E]/80 p-6 sm:flex-row">
        <div>
          <h3 className="text-lg font-bold text-white">
            Ready to test an AI answer?
          </h3>
          <p className="text-xs text-slate-400">
            Open the verification workbench and watch the 6-stage engine in
            action.
          </p>
        </div>
        <Link href="/verify" className="btn-primary px-6 py-3 text-sm">
          Verify Answer Now
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
