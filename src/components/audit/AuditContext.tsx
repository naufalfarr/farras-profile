"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type MissionId = "jwt" | "rateLimit" | "cache";

export interface AuditState {
  completed: Record<MissionId, boolean>;
  startedAt: number | null;
  completedAt: number | null;
  archModeEnabled: boolean;
}

const DEFAULT_STATE: AuditState = {
  completed: {
    jwt: false,
    rateLimit: false,
    cache: false,
  },
  startedAt: null,
  completedAt: null,
  archModeEnabled: false,
};

const STORAGE_KEY = "farras.production-audit.v1";

interface AuditContextValue {
  state: AuditState;
  hydrated: boolean;
  resolvedCount: number;
  isAllResolved: boolean;
  healthPercent: number;
  healthLabel: "Degraded" | "Recovering" | "Stabilizing" | "Production Ready";
  elapsedSeconds: number | null;
  recordInteraction: () => void;
  markSolved: (id: MissionId) => void;
  resetAudit: () => void;
  toggleArchMode: () => void;
  setArchMode: (enabled: boolean) => void;
}

const AuditContext = createContext<AuditContextValue | null>(null);

function parseStoredState(raw: string | null): AuditState {
  if (!raw) return DEFAULT_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<AuditState>;
    const completed = {
      jwt: Boolean(parsed.completed?.jwt),
      rateLimit: Boolean(parsed.completed?.rateLimit),
      cache: Boolean(parsed.completed?.cache),
    };
    const allSolved = completed.jwt && completed.rateLimit && completed.cache;
    return {
      completed,
      startedAt:
        typeof parsed.startedAt === "number" ? parsed.startedAt : null,
      completedAt:
        typeof parsed.completedAt === "number" ? parsed.completedAt : null,
      archModeEnabled: allSolved ? Boolean(parsed.archModeEnabled) : false,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function AuditProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuditState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      setState(parseStoredState(saved));
    } catch {
      setState(DEFAULT_STATE);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [state, hydrated]);

  const recordInteraction = useCallback(() => {
    setState((prev) => {
      if (prev.startedAt !== null) return prev;
      return { ...prev, startedAt: Date.now() };
    });
  }, []);

  const markSolved = useCallback((id: MissionId) => {
    setState((prev) => {
      if (prev.completed[id]) return prev;
      const now = Date.now();
      const nextCompleted = { ...prev.completed, [id]: true };
      const allSolved =
        nextCompleted.jwt && nextCompleted.rateLimit && nextCompleted.cache;
      return {
        ...prev,
        completed: nextCompleted,
        startedAt: prev.startedAt ?? now,
        completedAt: allSolved ? now : prev.completedAt,
      };
    });
  }, []);

  const resetAudit = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  const toggleArchMode = useCallback(() => {
    setState((prev) => {
      const allSolved =
        prev.completed.jwt && prev.completed.rateLimit && prev.completed.cache;
      if (!allSolved) return prev;
      return { ...prev, archModeEnabled: !prev.archModeEnabled };
    });
  }, []);

  const setArchMode = useCallback((enabled: boolean) => {
    setState((prev) => {
      const allSolved =
        prev.completed.jwt && prev.completed.rateLimit && prev.completed.cache;
      if (!allSolved) return prev;
      return { ...prev, archModeEnabled: enabled };
    });
  }, []);

  const value = useMemo<AuditContextValue>(() => {
    const resolvedCount =
      (state.completed.jwt ? 1 : 0) +
      (state.completed.rateLimit ? 1 : 0) +
      (state.completed.cache ? 1 : 0);

    const isAllResolved = resolvedCount === 3;
    const healthMap: Record<number, number> = { 0: 33, 1: 56, 2: 78, 3: 100 };
    const labelMap: Record<number, AuditContextValue["healthLabel"]> = {
      0: "Degraded",
      1: "Recovering",
      2: "Stabilizing",
      3: "Production Ready",
    };

    const elapsedSeconds =
      state.startedAt !== null && state.completedAt !== null
        ? Math.max(1, Math.round((state.completedAt - state.startedAt) / 1000))
        : null;

    return {
      state,
      hydrated,
      resolvedCount,
      isAllResolved,
      healthPercent: healthMap[resolvedCount] ?? 33,
      healthLabel: labelMap[resolvedCount] ?? "Degraded",
      elapsedSeconds,
      recordInteraction,
      markSolved,
      resetAudit,
      toggleArchMode,
      setArchMode,
    };
  }, [
    state,
    hydrated,
    recordInteraction,
    markSolved,
    resetAudit,
    toggleArchMode,
    setArchMode,
  ]);

  return (
    <AuditContext.Provider value={value}>{children}</AuditContext.Provider>
  );
}

export function useAudit() {
  const ctx = useContext(AuditContext);
  if (!ctx) {
    throw new Error("useAudit must be used within AuditProvider");
  }
  return ctx;
}
