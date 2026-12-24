"use client";

import React, { useState } from "react";
import { Check, ChevronDown, Crown, ShieldCheck, Sparkles } from "lucide-react";
import { FREE_TIER_SUMMARY, SUBSCRIPTION_PLANS } from "@/lib/models";
import { useAccount } from "@/components/AccountProvider";
import type { PlanId } from "@/types";

const COMPARISON_ROWS = [
  { label: "Monthly Verifications", free: "5 / day", basic: "50 / mo", pro: "300 / mo", premium: "Unlimited" },
  { label: "AI Models (ChatGPT, Gemini, Claude, DeepSeek, Grok, Meta AI)", free: "All 6", basic: "All 6", pro: "All 6", premium: "All 6" },
  { label: "Online Reliability Score & Claim Breakdown", free: "Yes", basic: "Yes", pro: "Yes", premium: "Yes" },
  { label: "Downloadable Detailed PDF Reports", free: "—", basic: "Yes", pro: "Branded PDF", premium: "Executive Audit" },
  { label: "Contradiction & Numeric Conflict Analysis", free: "Standard", basic: "Standard", pro: "Advanced", premium: "Advanced" },
  { label: "Verification History Archive", free: "Local session", basic: "30 days", pro: "Unlimited", premium: "Shared Team" },
  { label: "API Access & Custom Source Allow-Lists", free: "—", basic: "—", pro: "—", premium: "Included" },
];

const FAQS = [
  {
    q: "Can I verify AI answers for free?",
    a: "Yes. Free users can run basic online answer verifications, view the overall reliability score, see Supported/Contradicted/Unverified claim categories, and inspect trusted source references. Paid plans unlock downloadable detailed PDF reports and higher quotas.",
  },
  {
    q: "How does demo billing work right now?",
    a: "To let you explore the complete SaaS experience safely without entering payment details, activating Basic, Pro, or Premium updates your local account plan instantly so you can test PDF report downloads.",
  },
  {
    q: "Does Tathya Check ever fabricate verification scores or URLs?",
    a: "No. Whenever live search APIs (Tavily/Serper) are not configured, custom prompts are truthfully marked as Unverified with zero fake source links, and demonstration scenarios are explicitly tagged as Sample Demo Data.",
  },
  {
    q: "Which AI models are supported?",
    a: "All plans support ChatGPT (OpenAI), Google Gemini, Claude (Anthropic), DeepSeek, Grok (xAI), and Meta AI (Llama).",
  },
];

export default function PricingPage() {
  const { user, setPlan } = useAccount();
  const [activatedToast, setActivatedToast] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSelectPlan = (planId: PlanId, name: string) => {
    setPlan(planId);
    setActivatedToast(`${name} plan activated in Demo Mode. PDF report downloads are ${planId === "free" ? "locked" : "now unlocked"}.`);
    setTimeout(() => setActivatedToast(null), 4500);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-300">
          <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
          Simple, Transparent Pricing
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Verify AI with Confidence
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
          Start free with basic online answer verification. Upgrade anytime to
          unlock downloadable detailed PDF reports and higher monthly quotas.
        </p>
      </div>

      {activatedToast && (
        <div className="mx-auto mt-6 flex max-w-2xl items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-4 py-3 text-xs font-medium text-emerald-200">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          {activatedToast}
        </div>
      )}

      {/* 3 Plan Cards */}
      <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isCurrent = user.plan === plan.id;
          return (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-3xl border p-7 transition-all duration-200 ${
                plan.highlighted
                  ? "border-blue-500/70 bg-gradient-to-b from-[#17243D] to-[#111827] shadow-glow-pro lg:-translate-y-2"
                  : "border-white/[0.09] bg-[#171F2E]/85 hover:border-blue-500/35"
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-1 text-xs font-bold text-white shadow-lg">
                    <Crown className="h-3.5 w-3.5" />
                    {plan.badge || "Most Popular"}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">{plan.name}</h2>
                {isCurrent && (
                  <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                    Active
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-mono text-4xl font-extrabold text-white">
                  {plan.priceLabel}
                </span>
                <span className="text-sm text-slate-400">/month</span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                {plan.description}
              </p>

              <div className="mt-4 rounded-xl border border-white/[0.07] bg-[#0B0F19]/60 px-3.5 py-2 text-xs font-semibold text-cyan-300">
                {plan.monthlyLimitLabel}
              </div>

              <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-300">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span className="text-xs leading-relaxed sm:text-[13px]">
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => handleSelectPlan(plan.id, plan.name)}
                className={`mt-8 w-full py-3 text-sm font-semibold ${
                  plan.highlighted ? "btn-primary" : "btn-secondary"
                }`}
              >
                {isCurrent
                  ? `Current Plan (${plan.name})`
                  : `Choose ${plan.name} (Demo)`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Free Tier Banner */}
      <div className="glass-panel mt-8 flex flex-col items-start justify-between gap-4 border-white/10 bg-[#111827]/75 p-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white">
              Free Tier — {FREE_TIER_SUMMARY.priceLabel}/month
            </h3>
            {user.plan === "free" && (
              <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-slate-200">
                Current
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Includes basic online answer verification across all 6 AI models (
            {FREE_TIER_SUMMARY.monthlyLimitLabel}). Detailed downloadable PDF
            reports require a paid subscription.
          </p>
        </div>
        {user.plan !== "free" && (
          <button
            type="button"
            onClick={() => handleSelectPlan("free", "Free")}
            className="btn-secondary shrink-0 px-4 py-2 text-xs"
          >
            Switch to Free (Demo)
          </button>
        )}
      </div>

      <p className="mt-3 text-center text-[11px] text-slate-500">
        Demo subscription mode: plan changes update your browser session locally
        with zero charges.
      </p>

      {/* Feature Comparison Table */}
      <section className="mt-16">
        <h2 className="text-center text-2xl font-bold text-white">
          Compare Plan Capabilities
        </h2>
        <div className="glass-panel mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#111827]/80 text-slate-300">
                <th className="px-5 py-4 font-semibold">Feature</th>
                <th className="px-4 py-4 text-center font-semibold">Free</th>
                <th className="px-4 py-4 text-center font-semibold">
                  Basic (₹99)
                </th>
                <th className="px-4 py-4 text-center font-bold text-cyan-300">
                  Pro (₹299)
                </th>
                <th className="px-4 py-4 text-center font-semibold">
                  Premium (₹599)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.label} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5 font-medium text-slate-200">
                    {row.label}
                  </td>
                  <td className="px-4 py-3.5 text-center text-slate-400">
                    {row.free}
                  </td>
                  <td className="px-4 py-3.5 text-center text-slate-300">
                    {row.basic}
                  </td>
                  <td className="bg-blue-500/[0.04] px-4 py-3.5 text-center font-semibold text-cyan-200">
                    {row.pro}
                  </td>
                  <td className="px-4 py-3.5 text-center text-slate-200">
                    {row.premium}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto mt-16 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-white">
          Frequently Asked Questions
        </h2>
        <div className="mt-6 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="glass-panel overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white hover:bg-white/[0.03]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                      isOpen ? "rotate-180 text-cyan-400" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="border-t border-white/[0.06] px-5 py-4 text-xs leading-relaxed text-slate-400 sm:text-sm">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
