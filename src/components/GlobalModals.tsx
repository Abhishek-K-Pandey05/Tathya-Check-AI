"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Crown, FileDown, LogOut, ShieldCheck, X } from "lucide-react";
import { useAccount } from "./AccountProvider";
import { SUBSCRIPTION_PLANS } from "@/lib/models";
import type { PlanId } from "@/types";

export function GlobalModals() {
  const {
    user,
    authModalOpen,
    setAuthModalOpen,
    upgradeModalOpen,
    setUpgradeModalOpen,
    signInDemo,
    signOutDemo,
    setPlan,
  } = useAccount();

  const [name, setName] = useState(user.isSignedIn ? user.name : "");
  const [email, setEmail] = useState(user.isSignedIn ? user.email : "");

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    signInDemo(name || "Aarav Sharma", email || "aarav@example.com");
  };

  const handleQuickPlan = (plan: PlanId) => {
    setPlan(plan);
    setUpgradeModalOpen(false);
  };

  return (
    <>
      {/* Auth Modal */}
      {authModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Account sign in"
        >
          <div className="glass-panel relative w-full max-w-md border-white/15 bg-[#111827] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setAuthModalOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5 text-cyan-400">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Demo Account Session
              </span>
            </div>

            <h2 className="mt-2 text-xl font-bold text-white">
              {user.isSignedIn ? "Account Overview" : "Sign in to Tathya Check"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Local demo authentication — stored securely in your browser. Ready to
              wire to Supabase Auth using the included schema.
            </p>

            {user.isSignedIn ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-white/10 bg-[#171F2E] p-4">
                  <p className="text-sm font-semibold text-white">{user.name}</p>
                  <p className="text-xs text-slate-400">{user.email}</p>
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/15 px-2.5 py-0.5 text-xs font-medium capitalize text-blue-300">
                    <Crown className="h-3 w-3" /> {user.plan} plan active
                  </p>
                </div>
                <div className="flex gap-2.5">
                  <Link
                    href="/pricing"
                    onClick={() => setAuthModalOpen(false)}
                    className="btn-primary flex-1 text-xs"
                  >
                    Manage Plan
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      signOutDemo();
                      setAuthModalOpen(false);
                    }}
                    className="btn-secondary text-xs"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSignIn} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Priya Verma"
                    className="w-full rounded-xl border border-white/10 bg-[#0B0F19] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full rounded-xl border border-white/10 bg-[#0B0F19] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <button type="submit" className="btn-primary w-full">
                  Continue (Demo Account)
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Upgrade for PDF Download Modal */}
      {upgradeModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Upgrade to download PDF report"
        >
          <div className="glass-panel relative w-full max-w-2xl border-blue-500/25 bg-[#111827] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setUpgradeModalOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Close upgrade modal"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300">
              <FileDown className="h-3.5 w-3.5" />
              Premium Feature
            </div>
            <h2 className="mt-3 text-xl font-bold text-white">
              Unlock Downloadable Detailed PDF Reports
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Free accounts include basic online verification. Upgrade to{" "}
              <span className="text-slate-200">Basic (₹99/mo)</span>,{" "}
              <span className="text-cyan-300 font-semibold">Pro (₹299/mo)</span>, or{" "}
              <span className="text-slate-200">Premium (₹599/mo)</span> to export branded
              PDF verification reports with full citations and audit conclusions.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {SUBSCRIPTION_PLANS.map((plan) => (
                <div
                  key={plan.id}
                  className={`flex flex-col rounded-xl border p-4 ${
                    plan.highlighted
                      ? "border-blue-500/60 bg-blue-500/10 shadow-glow"
                      : "border-white/10 bg-[#171F2E]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">{plan.name}</span>
                    {plan.highlighted && (
                      <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                        Best
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-lg font-extrabold text-white">
                    {plan.priceLabel}
                    <span className="text-xs font-normal text-slate-400">/mo</span>
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {plan.monthlyLimitLabel}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleQuickPlan(plan.id)}
                    className={`mt-4 w-full rounded-lg py-2 text-xs font-semibold transition ${
                      plan.highlighted
                        ? "bg-blue-600 text-white hover:bg-blue-500"
                        : "border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    Activate (Demo)
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Demo billing only — no real payment is charged.
              </span>
              <Link
                href="/pricing"
                onClick={() => setUpgradeModalOpen(false)}
                className="text-cyan-400 hover:underline"
              >
                Compare all plan benefits →
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
