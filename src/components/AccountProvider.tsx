"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { ApiStatusInfo, DemoUserAccount, PlanId } from "@/types";
import {
  canPlanDownloadPdf,
  loadUserAccount,
  saveUserAccount,
  updateUserPlan,
} from "@/lib/storage";

interface AccountContextValue {
  user: DemoUserAccount;
  apiStatus: ApiStatusInfo | null;
  canDownloadPdf: boolean;
  setPlan: (plan: PlanId) => void;
  signInDemo: (name: string, email: string) => void;
  signOutDemo: () => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  upgradeModalOpen: boolean;
  setUpgradeModalOpen: (open: boolean) => void;
}

const AccountContext = createContext<AccountContextValue | null>(null);

export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<DemoUserAccount>({
    id: "demo-user",
    name: "Guest User",
    email: "guest@tathyacheck.ai",
    plan: "free",
    isSignedIn: false,
    joinedAt: "",
  });
  const [apiStatus, setApiStatus] = useState<ApiStatusInfo | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  useEffect(() => {
    setUser(loadUserAccount());
    fetch("/api/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ApiStatusInfo | null) => {
        if (data) setApiStatus(data);
      })
      .catch(() => {});
  }, []);

  const setPlan = (plan: PlanId) => {
    const updated = updateUserPlan(plan);
    setUser(updated);
  };

  const signInDemo = (name: string, email: string) => {
    const next: DemoUserAccount = {
      ...loadUserAccount(),
      name: name.trim() || "Demo User",
      email: email.trim() || "user@tathyacheck.ai",
      isSignedIn: true,
    };
    setUser(saveUserAccount(next));
    setAuthModalOpen(false);
  };

  const signOutDemo = () => {
    const next: DemoUserAccount = {
      ...loadUserAccount(),
      name: "Guest User",
      email: "guest@tathyacheck.ai",
      isSignedIn: false,
    };
    setUser(saveUserAccount(next));
  };

  return (
    <AccountContext.Provider
      value={{
        user,
        apiStatus,
        canDownloadPdf: canPlanDownloadPdf(user.plan),
        setPlan,
        signInDemo,
        signOutDemo,
        authModalOpen,
        setAuthModalOpen,
        upgradeModalOpen,
        setUpgradeModalOpen,
      }}
    >
      {children}
    </AccountContext.Provider>
  );
}

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) {
    throw new Error("useAccount must be used inside AccountProvider");
  }
  return ctx;
}
