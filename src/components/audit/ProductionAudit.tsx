"use client";

import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Layers,
  RotateCcw,
} from "lucide-react";
import { MissionId, useAudit } from "./AuditContext";
import { JwtMission } from "./JwtMission";
import { RateLimitMission } from "./RateLimitMission";
import { CacheMission } from "./CacheMission";

const MISSIONS: { id: MissionId; code: string; title: string; topic: string }[] = [
  { id: "jwt", code: "01", title: "Forged VIP Pass", topic: "JWT & JWKS" },
  { id: "rateLimit", code: "02", title: "Bot Stampede", topic: "Rate Limiting" },
  { id: "cache", code: "03", title: "Slow Database", topic: "Redis & TTL" },
];

export function ProductionAudit() {
  const {
    state,
    resolvedCount,
    isAllResolved,
    healthPercent,
    healthLabel,
    elapsedSeconds,
    resetAudit,
    toggleArchMode,
  } = useAudit();

  const [activeTab, setActiveTab] = useState<MissionId>("jwt");
  const [resetKey, setResetKey] = useState(0);
  const [copied, setCopied] = useState(false);

  const handleReset = () => {
    resetAudit();
    setResetKey((k) => k + 1);
    setActiveTab("jwt");
    setCopied(false);
  };

  const handleCopySummary = async () => {
    const durationPart =
      elapsedSeconds !== null ? ` in ${elapsedSeconds}s` : "";
    const text = `Patched 3/3 production incidents (JWT verification, Token Bucket rate limiting, Redis caching)${durationPart} on Naufal Farras's Production Audit: ${window.location.href}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const getNextUnsolved = (current: MissionId): { id: MissionId; label: string } | null => {
    const order: MissionId[] = ["jwt", "rateLimit", "cache"];
    const startIdx = order.indexOf(current);
    for (let offset = 1; offset <= order.length; offset++) {
      const candidate = order[(startIdx + offset) % order.length];
      if (!state.completed[candidate]) {
        const meta = MISSIONS.find((m) => m.id === candidate);
        if (meta) {
          return { id: candidate, label: `Next: ${meta.code} ${meta.title}` };
        }
      }
    }
    return null;
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveTab(MISSIONS[(index + 1) % MISSIONS.length].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveTab(
        MISSIONS[(index - 1 + MISSIONS.length) % MISSIONS.length].id
      );
    }
  };

  const nextForActive = getNextUnsolved(activeTab);

  const healthToneText =
    resolvedCount === 3
      ? "text-signal"
      : resolvedCount === 0
        ? "text-danger"
        : "text-warn";
  const healthToneFill =
    resolvedCount === 3
      ? "bg-signal"
      : resolvedCount === 0
        ? "bg-danger"
        : "bg-warn";

  return (
    <section
      aria-label="Production audit workbench"
      className="rounded-md border border-rule bg-paper-2 overflow-hidden"
    >
      {/* System Health Header */}
      <div className="p-4 sm:p-6 border-b border-rule bg-paper flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-mono text-xs font-medium text-ink">
              System health
            </span>
            <span className={`font-mono text-xs font-medium num ${healthToneText}`}>
              {healthPercent}% ({healthLabel})
            </span>
            <span className="font-mono text-xs text-muted-foreground num">
              {resolvedCount}/3 incidents patched
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="System health score"
            aria-valuenow={healthPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 w-full max-w-md rounded-sm bg-paper-2 border border-rule overflow-hidden"
          >
            <div
              className={`h-full transition-all ${healthToneFill}`}
              style={{ width: `${healthPercent}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-rule-2 bg-paper px-3.5 text-xs font-medium text-ink-2 hover:text-ink hover:border-ink hover:bg-paper-2 transition-colors self-start sm:self-auto shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset audit</span>
        </button>
      </div>

      {/* Mission Tabs */}
      <div
        role="tablist"
        aria-label="Production audit missions"
        className="grid grid-cols-1 sm:grid-cols-3 border-b border-rule bg-paper divide-y sm:divide-y-0 sm:divide-x divide-rule"
      >
        {MISSIONS.map((mission, idx) => {
          const isSelected = activeTab === mission.id;
          const isDone = state.completed[mission.id];

          return (
            <button
              key={mission.id}
              id={`tab-${mission.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`panel-${mission.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveTab(mission.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`min-h-[56px] px-4 py-3 text-left flex items-center justify-between gap-2 transition-colors border-b-2 ${
                isSelected
                  ? "bg-paper-2 border-signal text-ink"
                  : "bg-paper border-transparent text-ink-2 hover:bg-paper-2/60 hover:text-ink"
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground">
                    {mission.code}
                  </span>
                  <span className="text-sm font-medium truncate">
                    {mission.title}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-muted-foreground mt-0.5">
                  {mission.topic}
                </div>
              </div>

              <span
                className={`font-mono text-[11px] shrink-0 rounded-sm border px-2 py-0.5 ${
                  isDone
                    ? "border-signal text-signal bg-paper"
                    : "border-rule text-muted-foreground bg-paper"
                }`}
              >
                {isDone ? "Patched" : "Open"}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Mission Panel */}
      <div
        id={`panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        className="lab p-4 sm:p-6"
      >
        {activeTab === "jwt" && (
          <JwtMission
            key={`jwt-${resetKey}`}
            onNextMission={
              nextForActive ? () => setActiveTab(nextForActive.id) : undefined
            }
            nextMissionPrompt={
              nextForActive?.id === "rateLimit"
                ? "Incident 02 is already paging: bots are flooding /api/login."
                : undefined
            }
            nextMissionLabel={
              nextForActive?.id === "rateLimit"
                ? "Take incident 02"
                : nextForActive?.label
            }
          />
        )}
        {activeTab === "rateLimit" && (
          <RateLimitMission
            key={`rl-${resetKey}`}
            onNextMission={
              nextForActive ? () => setActiveTab(nextForActive.id) : undefined
            }
            nextMissionLabel={nextForActive?.label}
          />
        )}
        {activeTab === "cache" && (
          <CacheMission
            key={`cache-${resetKey}`}
            onNextMission={
              nextForActive ? () => setActiveTab(nextForActive.id) : undefined
            }
            nextMissionLabel={nextForActive?.label}
          />
        )}
      </div>

      {/* Completion Payoff Card */}
      {isAllResolved && (
        <div className="p-4 sm:p-6 border-t border-signal bg-paper space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-signal">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Audit complete: 3/3 production bugs patched</span>
                {elapsedSeconds !== null && (
                  <span className="font-mono text-xs text-muted-foreground font-normal num">
                    ({elapsedSeconds}s)
                  </span>
                )}
              </div>
              <p className="text-sm text-ink-2 leading-relaxed">
                System health is back to 100%. You can now inspect how this site
                is built with Architecture Mode, copy your incident summary, or
                sign the On-Call Logbook below.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                role="switch"
                aria-checked={state.archModeEnabled}
                onClick={toggleArchMode}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors ${
                  state.archModeEnabled
                    ? "border-signal bg-signal text-signal-ink hover:bg-signal-2"
                    : "border-signal bg-paper text-signal hover:bg-paper-2"
                }`}
              >
                <Layers className="w-4 h-4" aria-hidden="true" />
                <span>
                  {state.archModeEnabled
                    ? "Architecture mode: ON"
                    : "Enable architecture mode"}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-rule-2 bg-paper px-4 text-sm font-medium text-ink hover:border-ink hover:bg-paper-2 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-signal" aria-hidden="true" />
                    <span>Summary copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Copy report</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
