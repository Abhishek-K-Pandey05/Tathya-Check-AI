import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#090D16]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrandLogo size={32} />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              An independent AI answer verification platform built to cross-check
              claims against trusted government, academic, and official sources.
            </p>
            <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3.5 py-1 text-xs font-medium text-cyan-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              &ldquo;AI Gives Answers. Tathya Check Gives Confidence.&rdquo;
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Platform
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/verify" className="hover:text-cyan-300 transition">
                  Verify Answer
                </Link>
              </li>
              <li>
                <Link href="/history" className="hover:text-cyan-300 transition">
                  Verification History
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-cyan-300 transition">
                  Subscription Plans
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-cyan-300 transition">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Integrity Promise
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
              <li>Zero fabricated citations</li>
              <li>Claim-level NLP checking</li>
              <li>Tiered source authority</li>
              <li>Transparent sample labeling</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Tathya Check. All rights reserved.</p>
          <p>Built with modular API &amp; independent verification architecture.</p>
        </div>
      </div>
    </footer>
  );
}
