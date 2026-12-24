"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Crown, Menu, User, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useAccount } from "./AccountProvider";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/verify", label: "Verify Answer" },
  { href: "/history", label: "Verification History" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About Us" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, setAuthModalOpen } = useAccount();
  const [mobileOpen, setMobileOpen] = useState(false);

  const planBadge =
    user.plan === "free"
      ? { label: "Free Plan", cls: "text-slate-300 border-white/10 bg-white/5" }
      : user.plan === "pro"
      ? { label: "Pro Plan", cls: "text-cyan-300 border-cyan-500/35 bg-cyan-500/15" }
      : user.plan === "premium"
      ? { label: "Premium", cls: "text-amber-300 border-amber-500/35 bg-amber-500/15" }
      : { label: "Basic Plan", cls: "text-blue-300 border-blue-500/35 bg-blue-500/15" };

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#0B0F19]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="focus:outline-none">
          <BrandLogo size={34} />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-all ${
                  active
                    ? "bg-blue-500/15 text-blue-300 border border-blue-500/30"
                    : "text-slate-300 hover:bg-white/5 hover:text-white border border-transparent"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            href="/pricing"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition hover:opacity-90 ${planBadge.cls}`}
          >
            {user.plan !== "free" && <Crown className="h-3 w-3" />}
            {planBadge.label}
          </Link>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#171F2E]/90 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-blue-400/40 hover:text-white"
          >
            <User className="h-3.5 w-3.5 text-cyan-400" />
            {user.isSignedIn ? user.name.split(" ")[0] : "Sign In"}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-[#171F2E] p-2 text-slate-300 hover:text-white lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/[0.07] bg-[#0B0F19]/95 px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-blue-500/15 text-blue-300 border border-blue-500/30"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
            <Link
              href="/pricing"
              onClick={() => setMobileOpen(false)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${planBadge.cls}`}
            >
              {user.plan !== "free" && <Crown className="h-3 w-3" />}
              {planBadge.label}
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setAuthModalOpen(true);
              }}
              className="btn-secondary py-2 px-4 text-xs"
            >
              <User className="h-3.5 w-3.5 text-cyan-400" />
              {user.isSignedIn ? user.name : "Sign In"}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
