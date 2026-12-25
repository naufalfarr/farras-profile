"use client";

import React, { useEffect, useState } from "react";
import { Check, CheckCircle2, HelpCircle } from "lucide-react";

export interface MissionPhaseItem {
  key: string;
  label: string;
  status: "done" | "active" | "pending";
}

interface MissionStepBarProps {
  stepPrompt: React.ReactNode;
  hint: string;
  hintTier2?: string;
  forceTier2?: boolean;
  phaseKey?: string;
  phases?: MissionPhaseItem[];
  solved: boolean;
}

export function MissionStepBar({
  stepPrompt,
  hint,
  hintTier2,
  forceTier2 = false,
  phaseKey,
  phases,
  solved,
}: MissionStepBarProps) {
  const [hintOpen, setHintOpen] = useState(false);
  const [tier2TimedUnlocked, setTier2TimedUnlocked] = useState(false);

  useEffect(() => {
    setHintOpen(false);
    setTier2TimedUnlocked(false);
  }, [phaseKey]);

  useEffect(() => {
    if (!hintOpen || !hintTier2 || forceTier2 || tier2TimedUnlocked) return;
    const timer = window.setTimeout(() => {
      setTier2TimedUnlocked(true);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [hintOpen, hintTier2, forceTier2, tier2TimedUnlocked]);

  const showTier2 = Boolean(hintTier2 && (forceTier2 || tier2TimedUnlocked));

  return (
    <div className="rounded-md border border-rule bg-paper px-3.5 py-2.5 space-y-2.5">
      {phases && phases.length > 0 && (
        <ol
          aria-label="Mission progress"
          className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-rule"
        >
          {phases.map((phase, idx) => {
            const isDone = phase.status === "done";
            const isActive = phase.status === "active";
            return (
              <li key={phase.key} className="inline-flex items-center gap-1.5">
                <span
                  aria-current={isActive ? "step" : undefined}
                  className={`inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 font-mono text-[11px] font-medium ${
                    isDone
                      ? "border-signal bg-paper-2 text-signal"
                      : isActive
                        ? "border-warn bg-paper-2 text-warn"
                        : "border-rule bg-paper text-muted-foreground"
                  }`}
                >
                  {isDone ? (
                    <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <span className="num">{idx + 1}.</span>
                  )}
                  <span>{phase.label}</span>
                </span>
                {idx < phases.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="font-mono text-[11px] text-muted-foreground"
                  >
                    -&gt;
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink leading-snug min-w-0 flex-1">
          <span
            className={`font-mono text-xs font-medium mr-2 ${
              solved ? "text-signal" : "text-warn"
            }`}
          >
            {solved ? "PATCHED" : "NEXT"}
          </span>
          <span>{stepPrompt}</span>
        </p>

        {!solved && (
          <button
            type="button"
            onClick={() => setHintOpen((v) => !v)}
            aria-expanded={hintOpen}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-rule-2 bg-paper-2 px-3 text-xs font-medium text-ink-2 hover:text-ink hover:border-ink transition-colors shrink-0"
          >
            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{hintOpen ? "Hide hint" : "Hint"}</span>
          </button>
        )}
      </div>

      {hintOpen && !solved && (
        <div className="pt-2 border-t border-rule space-y-1.5">
          <p className="text-xs text-ink-2 leading-relaxed">{hint}</p>
          {showTier2 && hintTier2 && (
            <p className="text-xs text-ink leading-relaxed">
              <span className="font-mono text-[11px] font-medium text-warn mr-1.5">
                Nudge:
              </span>
              <span>{hintTier2}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

interface MissionTakeawayProps {
  takeaway: string;
  productionNote: string;
  nextPrompt?: string;
  nextLabel?: string;
  onNext?: () => void;
}

export function MissionTakeaway({
  takeaway,
  productionNote,
  nextPrompt,
  nextLabel,
  onNext,
}: MissionTakeawayProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-md border border-signal bg-paper px-4 py-3.5 space-y-2.5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-signal">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Incident resolved</span>
          </div>
          {nextPrompt && (
            <p className="text-xs text-warn font-mono">{nextPrompt}</p>
          )}
        </div>

        {nextLabel && onNext && (
          <button
            type="button"
            onClick={onNext}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-signal bg-signal px-4 text-xs font-medium text-signal-ink hover:bg-signal-2 hover:border-signal-2 transition-colors self-start sm:self-auto shrink-0"
          >
            {nextLabel}
          </button>
        )}
      </div>

      <p className="text-sm text-ink leading-relaxed">{takeaway}</p>
      <p className="text-xs text-ink-2 leading-relaxed border-t border-rule pt-2">
        <span className="font-mono font-medium text-ink mr-1.5">
          In production:
        </span>
        {productionNote}
      </p>
    </div>
  );
}
