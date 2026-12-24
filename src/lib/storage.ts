import type { DemoUserAccount, PlanId, VerificationReport } from "@/types";
import { buildSampleHistoryReports } from "./sampleData";

const HISTORY_KEY = "tathya_check_history_v1";
const USER_KEY = "tathya_check_user_v1";

const DEFAULT_USER: DemoUserAccount = {
  id: "demo-user",
  name: "Guest User",
  email: "guest@tathyacheck.ai",
  plan: "free",
  isSignedIn: false,
  joinedAt: new Date().toISOString(),
};

export function loadHistory(): VerificationReport[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) {
      const seeded = buildSampleHistoryReports();
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as VerificationReport[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return buildSampleHistoryReports();
  }
}

export function saveReportToHistory(report: VerificationReport): VerificationReport[] {
  if (typeof window === "undefined") return [];
  const current = loadHistory().filter((r) => r.id !== report.id);
  const updated = [report, ...current].slice(0, 100);
  window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteHistoryReport(id: string): VerificationReport[] {
  if (typeof window === "undefined") return [];
  const updated = loadHistory().filter((r) => r.id !== id);
  window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return updated;
}

export function clearHistory(): VerificationReport[] {
  if (typeof window === "undefined") return [];
  window.localStorage.setItem(HISTORY_KEY, JSON.stringify([]));
  return [];
}

export function resetSampleHistory(): VerificationReport[] {
  if (typeof window === "undefined") return [];
  const seeded = buildSampleHistoryReports();
  window.localStorage.setItem(HISTORY_KEY, JSON.stringify(seeded));
  return seeded;
}

export function loadUserAccount(): DemoUserAccount {
  if (typeof window === "undefined") return DEFAULT_USER;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) return DEFAULT_USER;
    return { ...DEFAULT_USER, ...(JSON.parse(raw) as Partial<DemoUserAccount>) };
  } catch {
    return DEFAULT_USER;
  }
}

export function saveUserAccount(user: DemoUserAccount): DemoUserAccount {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
  return user;
}

export function updateUserPlan(plan: PlanId): DemoUserAccount {
  const next: DemoUserAccount = { ...loadUserAccount(), plan };
  return saveUserAccount(next);
}

export function canPlanDownloadPdf(plan: PlanId): boolean {
  return plan === "basic" || plan === "pro" || plan === "premium";
}
