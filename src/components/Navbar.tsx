"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Crown,
  History,
  Home,
  Info,
  Menu,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useAccount } from "./AccountProvider";

const NAV_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/verify", label: "Verify Answer", icon: ShieldCheck },
  { href: "/history", label: "Verification History", icon: History },
  { href: "/pricing", label: "Pricing", icon: Crown },
  { href: "/about", label: "About Us", icon: Info },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, setAuthModalOpen, apiStatus } = useAccount();
  const [mobileOpen, setMobileOpen] = useState(false);

  const planBadge =
    user.plan === "free"
      ? { label: "Free Plan", cls: "text-slate-300 border-white/10 bg-white/5" }
      : user.plan === "pro"
      ? { label: "Pro Plan", cls: "text-cyan-300 border-cyan-500/35 bg-cyan-500/15" }
      : user.plan === "premium"
      ? { label: "Premium", cls: "text-amber-300 border-amber-500/35 bg-amber-500/15" }
      : { label: "Basic Plan", cls: "text-blue-300 border-blue-500/35 bg-blue-500/15" };

  const sidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-white/[0.07] px-5">
        <Link
          href="/"
          onClick={onNavigate}
          className="focus:outline-none"
        >
          <BrandLogo size={32} />
        </Link>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            className="rounded-lg border border-white/10 bg-[#171F2E] p-1.5 text-slate-300 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation Column */}
      <div className="flex-1 overflow-y-auto px-3 py-5">
        <p className="mb-2.5 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          Navigation
        </p>
        <nav className="flex flex-col gap-1.5" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onNavigate}
                className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                  active
                    ? "bg-gradient-to-r from-blue-500/20 to-cyan-500/10 text-white border border-blue-500/35 shadow-[0_0_18px_-6px_rgba(59,130,246,0.45)]"
                    : "border border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-slate-100"
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-blue-400 to-cyan-400" />
                )}
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    active ? "text-cyan-300" : "text-slate-500 group-hover:text-slate-300"
                  }`}
                />
                <span className="truncate">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Engine Mode Indicator Card */}
        <div className="mt-6 rounded-xl border border-white/[0.07] bg-[#111827]/75 p-3.5">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-200">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            <span>Engine Status</span>
          </div>
          <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
            <span
              className={`h-2 w-2 rounded-full ${
                apiStatus?.defaultMode === "live"
                  ? "bg-emerald-400"
                  : apiStatus?.defaultMode === "hybrid"
                  ? "bg-cyan-400"
                  : "bg-amber-400 animate-pulse"
              }`}
            />
            <span>
              {apiStatus?.defaultMode === "live"
                ? "Live API Connected"
                : apiStatus?.defaultMode === "hybrid"
                ? "Hybrid (Live Search)"
                : "Sample Demo Mode"}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Plan + Account Area */}
      <div className="space-y-2.5 border-t border-white/[0.07] p-3.5">
        <Link
          href="/pricing"
          onClick={onNavigate}
          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-medium transition hover:opacity-90 ${planBadge.cls}`}
        >
          <span className="inline-flex items-center gap-1.5">
            {user.plan !== "free" && <Crown className="h-3.5 w-3.5" />}
            {planBadge.label}
          </span>
          <span className="text-[10px] opacity-80">
            {user.plan === "free" ? "Upgrade" : "Manage"}
          </span>
        </Link>

        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            setAuthModalOpen(true);
          }}
          className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-[#171F2E]/90 px-3.5 py-2.5 text-left transition hover:border-blue-400/40 hover:bg-[#1E293B]"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B0F19] ring-1 ring-white/10">
            <User className="h-4 w-4 text-cyan-400" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-semibold text-white">
              {user.isSignedIn ? user.name : "Sign In"}
            </span>
            <span className="block truncate text-[10px] text-slate-400">
              {user.isSignedIn ? user.email : "Demo account access"}
            </span>
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-[260px] flex-col border-r border-white/[0.07] bg-[#090D16]/95 backdrop-blur-xl lg:flex">
        {sidebarContent()}
      </aside>

      {/* Mobile / Tablet Compact Top Bar */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/[0.07] bg-[#0B0F19]/90 px-4 backdrop-blur-xl lg:hidden">
        <Link href="/" className="focus:outline-none">
          <BrandLogo size={30} />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-[#171F2E] p-2 text-slate-300 hover:text-white"
          aria-label="Open navigation sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Mobile Slide-Out Left Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-[272px] max-w-[82vw] flex-col border-r border-white/[0.09] bg-[#090D16] shadow-2xl">
            {sidebarContent(() => setMobileOpen(false))}
          </aside>
        </div>
      )}
    </>
  );
}
