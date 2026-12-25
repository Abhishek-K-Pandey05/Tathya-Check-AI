"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ShieldCheck } from "lucide-react";
import { AIModelLogo } from "./AIModelLogo";
import type { AIModelId } from "@/types";

interface HubNode {
  id: AIModelId;
  name: string;
  provider: string;
  side: "left" | "right";
  slot: 0 | 1 | 2;
  accent: string;
  score: number;
}

const HUB_NODES: HubNode[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    provider: "OpenAI",
    side: "left",
    slot: 0,
    accent: "#10B981",
    score: 92,
  },
  {
    id: "claude",
    name: "Claude",
    provider: "Anthropic",
    side: "left",
    slot: 1,
    accent: "#F59E0B",
    score: 88,
  },
  {
    id: "grok",
    name: "Grok",
    provider: "xAI",
    side: "left",
    slot: 2,
    accent: "#E2E8F0",
    score: 76,
  },
  {
    id: "gemini",
    name: "Gemini",
    provider: "Google",
    side: "right",
    slot: 0,
    accent: "#3B82F6",
    score: 84,
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    provider: "DeepSeek AI",
    side: "right",
    slot: 1,
    accent: "#6366F1",
    score: 94,
  },
  {
    id: "meta",
    name: "Meta AI",
    provider: "Meta",
    side: "right",
    slot: 2,
    accent: "#06B6D4",
    score: 85,
  },
];

// Order beams travel clockwise-alternating smoothly across all 6 models
const CYCLE_ORDER: AIModelId[] = [
  "chatgpt",
  "gemini",
  "claude",
  "deepseek",
  "grok",
  "meta",
];

const LEFT_NODES = HUB_NODES.filter((n) => n.side === "left");
const RIGHT_NODES = HUB_NODES.filter((n) => n.side === "right");
const SLOT_OFFSETS = [-36, 0, 36] as const;
const STEP_INTERVAL_MS = 2200;
const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

interface PathGeometry {
  id: AIModelId;
  d: string;
  accent: string;
}

export function HeroConstellation() {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Partial<Record<AIModelId, HTMLButtonElement | null>>>(
    {}
  );

  const [paths, setPaths] = useState<PathGeometry[]>([]);
  const [cycleIndex, setCycleIndex] = useState(0);
  const [pulseCount, setPulseCount] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const activeId = CYCLE_ORDER[cycleIndex];
  const activeNode = HUB_NODES.find((n) => n.id === activeId)!;

  const measurePaths = useCallback(() => {
    const container = containerRef.current;
    const hub = hubRef.current;
    if (!container || !hub) return;

    const cRect = container.getBoundingClientRect();
    const hRect = hub.getBoundingClientRect();
    if (cRect.width === 0 || hRect.width === 0) return;

    const hubCenterY = hRect.top - cRect.top + hRect.height / 2;
    const hubLeftX = hRect.left - cRect.left;
    const hubRightX = hRect.right - cRect.left;

    const next: PathGeometry[] = [];

    for (const node of HUB_NODES) {
      const el = nodeRefs.current[node.id];
      if (!el) continue;
      const nRect = el.getBoundingClientRect();
      if (nRect.width === 0) continue;

      const nodeCenterY = nRect.top - cRect.top + nRect.height / 2;
      const targetY = hubCenterY + SLOT_OFFSETS[node.slot];

      const startX =
        node.side === "left"
          ? nRect.right - cRect.left
          : nRect.left - cRect.left;
      const endX = node.side === "left" ? hubLeftX : hubRightX;
      const midX = (startX + endX) / 2;

      next.push({
        id: node.id,
        accent: node.accent,
        d: `M ${startX.toFixed(1)} ${nodeCenterY.toFixed(1)} C ${midX.toFixed(
          1
        )} ${nodeCenterY.toFixed(1)}, ${midX.toFixed(1)} ${targetY.toFixed(
          1
        )}, ${endX.toFixed(1)} ${targetY.toFixed(1)}`,
      });
    }

    setPaths(next);
  }, []);

  useLayoutEffect(() => {
    measurePaths();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;

    const ro = new ResizeObserver(() => measurePaths());
    ro.observe(container);
    window.addEventListener("resize", measurePaths);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measurePaths);
    };
  }, [measurePaths]);

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setCycleIndex((prev) => (prev + 1) % CYCLE_ORDER.length);
      setPulseCount((prev) => prev + 1);
    }, STEP_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion]);

  const selectNode = (id: AIModelId) => {
    const idx = CYCLE_ORDER.indexOf(id);
    if (idx !== -1) {
      setCycleIndex(idx);
      setPulseCount((prev) => prev + 1);
    }
  };

  const renderNodePill = (node: HubNode, attachRef: boolean) => {
    const isActive = node.id === activeId;
    return (
      <button
        key={`${node.id}-${attachRef ? "d" : "m"}`}
        type="button"
        ref={
          attachRef
            ? (el) => {
                nodeRefs.current[node.id] = el;
              }
            : undefined
        }
        onClick={() => selectNode(node.id)}
        onMouseEnter={() => {
          setIsPaused(true);
          selectNode(node.id);
        }}
        onMouseLeave={() => setIsPaused(false)}
        className={`group relative flex w-full items-center gap-3.5 rounded-2xl border px-4 py-4 text-left backdrop-blur-md transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 lg:px-5 lg:py-5 ${
          isActive
            ? "border-white/25 bg-[#162133]/95 shadow-[0_12px_36px_-14px_rgba(6,182,212,0.5)]"
            : "border-white/[0.08] bg-[#111827]/75 hover:border-white/[0.18] hover:bg-[#141D2E]/90"
        }`}
      >
        {/* Minimal brand-tinted logo icon box */}
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-[#0B0F19] transition-all duration-300 lg:h-11 lg:w-11"
          style={{
            boxShadow: isActive ? `0 0 18px -4px ${node.accent}` : "none",
            borderColor: isActive ? node.accent : "rgba(255,255,255,0.08)",
          }}
        >
          <AIModelLogo modelId={node.id} size={22} />
        </span>

        <div className="min-w-0 flex-1 leading-tight">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`truncate text-sm font-semibold transition-colors duration-300 lg:text-[15px] ${
                isActive ? "text-white" : "text-slate-200"
              }`}
            >
              {node.name}
            </span>
            <span
              className="h-2 w-2 shrink-0 rounded-full transition-all duration-300"
              style={{
                backgroundColor: isActive
                  ? node.accent
                  : "rgba(148,163,184,0.25)",
                opacity: isActive ? 1 : 0.6,
              }}
            />
          </div>
          <span className="mt-1 block truncate text-xs text-slate-400">
            {node.provider}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full select-none py-2"
    >
      {/* Subtle centered ambient glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-blue-600/20 via-cyan-500/12 to-transparent blur-3xl" />

      {/* Pixel-exact SVG bezier connectors (desktop/tablet) */}
      <svg
        className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible sm:block"
        aria-hidden="true"
      >
        <defs>
          <filter id="tcBeamGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Quiet hairline base curves */}
        {paths.map((p) => {
          const isActive = p.id === activeId;
          return (
            <path
              key={p.id}
              d={p.d}
              fill="none"
              stroke={isActive ? p.accent : "rgba(148,163,184,0.18)"}
              strokeOpacity={isActive ? 0.45 : 1}
              strokeWidth={isActive ? 1.5 : 1.1}
              strokeLinecap="round"
              style={{ transition: "stroke 350ms ease, stroke-opacity 350ms ease" }}
            />
          );
        })}

        {/* Single smooth traveling beam on active path */}
        {!prefersReducedMotion &&
          paths
            .filter((p) => p.id === activeId)
            .map((p) => (
              <motion.path
                key={`pulse-${p.id}-${pulseCount}`}
                d={p.d}
                pathLength={100}
                fill="none"
                stroke={p.accent}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray="22 100"
                filter="url(#tcBeamGlow)"
                initial={{ strokeDashoffset: 22, opacity: 0 }}
                animate={{
                  strokeDashoffset: -100,
                  opacity: [0, 1, 1, 0],
                }}
                transition={{ duration: 0.95, ease: SMOOTH_EASE }}
              />
            ))}
      </svg>

      {/* Desktop / Tablet: Balanced Full-Width 3-Column Layout */}
      <div className="relative z-10 hidden sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center sm:gap-x-10 lg:gap-x-14 xl:gap-x-16">
        {/* Left 3 Models */}
        <div className="flex flex-col gap-6 lg:gap-7">
          {LEFT_NODES.map((node) => renderNodePill(node, true))}
        </div>

        {/* Central Tathya Check Hub */}
        <div className="relative flex items-center justify-center">
          {/* Concentric hairline rings strictly centered on the hub */}
          <div className="pointer-events-none absolute h-[252px] w-[252px] rounded-full border border-cyan-400/12 lg:h-[278px] lg:w-[278px]" />
          <div className="pointer-events-none absolute h-[320px] w-[320px] rounded-full border border-dashed border-blue-400/12 lg:h-[356px] lg:w-[356px]" />

          <motion.div
            ref={hubRef}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    boxShadow: [
                      "0 0 40px -14px rgba(6,182,212,0.35)",
                      "0 0 56px -10px rgba(6,182,212,0.58)",
                      "0 0 40px -14px rgba(6,182,212,0.35)",
                    ],
                  }
            }
            transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
            className="relative flex h-[192px] w-[192px] flex-col items-center justify-center rounded-3xl border border-cyan-400/35 bg-gradient-to-b from-[#172235] to-[#0E1525] p-5 text-center backdrop-blur-xl lg:h-[214px] lg:w-[214px]"
          >
            {/* Subtle arrival ring pulse synced with active step */}
            {!prefersReducedMotion && (
              <motion.span
                key={`hub-ring-${activeId}-${pulseCount}`}
                initial={{ opacity: 0.45, scale: 0.96 }}
                animate={{ opacity: 0, scale: 1.12 }}
                transition={{
                  duration: 0.85,
                  delay: 0.55,
                  ease: SMOOTH_EASE,
                }}
                className="pointer-events-none absolute inset-0 rounded-3xl border border-cyan-400/50"
              />
            )}

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 shadow-lg shadow-blue-500/35 lg:h-16 lg:w-16">
              <ShieldCheck className="h-7 w-7 text-white lg:h-8 lg:w-8" />
            </div>

            <span className="mt-3.5 text-sm font-bold tracking-tight text-white lg:text-base">
              Tathya Check
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-cyan-300/80">
              Verification Engine
            </span>

            {/* Minimal live status readout */}
            <div className="mt-2.5 flex h-5 items-center justify-center overflow-hidden rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5">
              <AnimatePresence mode="wait">
                <motion.span
                  key={activeId}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                  className="inline-flex items-center gap-1 whitespace-nowrap font-mono text-[11px] font-medium text-emerald-300"
                >
                  <Check className="h-3 w-3 stroke-[2.5]" />
                  {activeNode.name} · {activeNode.score}%
                </motion.span>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* Right 3 Models */}
        <div className="flex flex-col gap-6 lg:gap-7">
          {RIGHT_NODES.map((node) => renderNodePill(node, true))}
        </div>
      </div>

      {/* Mobile Layout: Clean Centered Hub + 2x3 Model Grid */}
      <div className="relative z-10 flex flex-col items-center gap-5 sm:hidden">
        <div className="relative flex items-center justify-center">
          <div className="pointer-events-none absolute h-36 w-36 rounded-full border border-cyan-400/15" />
          <div className="relative flex h-28 w-28 flex-col items-center justify-center rounded-3xl border border-cyan-400/35 bg-gradient-to-b from-[#172235] to-[#0E1525] p-3 text-center shadow-[0_0_32px_-12px_rgba(6,182,212,0.45)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500">
              <ShieldCheck className="h-5 w-5 text-white" />
            </div>
            <span className="mt-2 text-[11px] font-bold text-white">
              Tathya Check
            </span>
            <span className="mt-0.5 font-mono text-[10px] text-emerald-300">
              {activeNode.score}% verified
            </span>
          </div>
        </div>

        <div className="grid w-full grid-cols-2 gap-2.5">
          {HUB_NODES.map((node) => renderNodePill(node, false))}
        </div>
      </div>
    </div>
  );
}