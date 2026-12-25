"use client";

import { useEffect, useState } from "react";
import { Database, Layers, RefreshCw, Server, Timer } from "lucide-react";
import { useAudit } from "./AuditContext";
import { MissionStepBar, MissionTakeaway } from "./MissionChrome";

interface CacheMissionProps {
  onNextMission?: () => void;
  nextMissionLabel?: string;
}

type HopStage = "idle" | "api" | "cache" | "db" | "done-hit" | "done-miss";

export function CacheMission({
  onNextMission,
  nextMissionLabel,
}: CacheMissionProps) {
  const { state, recordInteraction, markSolved } = useAudit();
  const solved = state.completed.cache;

  const [cacheEnabled, setCacheEnabled] = useState<boolean>(solved);
  const [ttlOption, setTtlOption] = useState<6 | 15>(6);
  const [ttlRemaining, setTtlRemaining] = useState<number>(0);
  const [stage, setStage] = useState<HopStage>(solved ? "done-miss" : "idle");
  const [fetching, setFetching] = useState<boolean>(false);
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(
    solved ? 12 : null
  );
  const [lastOutcome, setLastOutcome] = useState<string>(
    solved ? "CACHE HIT (12ms), then TTL expiry verified" : "No requests sent yet"
  );

  // Track the 3 beats: (1) slow baseline DB fetch, (2) fast Redis cache hit, (3) TTL expiration refresh
  const [sawBaselineMiss, setSawBaselineMiss] = useState<boolean>(solved);
  const [sawCacheHit, setSawCacheHit] = useState<boolean>(solved);
  const [sawExpiredRefresh, setSawExpiredRefresh] = useState<boolean>(solved);

  useEffect(() => {
    if (!cacheEnabled || ttlRemaining <= 0) return;

    const timer = window.setInterval(() => {
      setTtlRemaining((prev) => {
        const next = Math.max(0, Number((prev - 0.25).toFixed(2)));
        return next;
      });
    }, 250);

    return () => window.clearInterval(timer);
  }, [cacheEnabled, ttlRemaining]);

  const handleToggleCache = () => {
    recordInteraction();
    setCacheEnabled((prev) => {
      const next = !prev;
      if (!next) setTtlRemaining(0);
      return next;
    });
  };

  const handleExpireNow = () => {
    recordInteraction();
    setTtlRemaining(0);
    setLastOutcome("TTL expired: cache entry evicted, next fetch hits DB");
  };

  const handleFetch = () => {
    if (fetching) return;
    recordInteraction();
    setFetching(true);
    setStage("api");

    const isCacheWarm = cacheEnabled && ttlRemaining > 0;

    if (isCacheWarm) {
      window.setTimeout(() => setStage("cache"), 70);
      window.setTimeout(() => {
        setStage("done-hit");
        setLastLatencyMs(12);
        setLastOutcome("12ms · Redis CACHE HIT (database skipped)");
        setSawCacheHit(true);
        setFetching(false);
      }, 160);
      return;
    }

    // Cache off or cache miss (cold / expired)
    const wasPostHitExpiry = cacheEnabled && sawCacheHit && ttlRemaining === 0;

    window.setTimeout(() => setStage(cacheEnabled ? "cache" : "db"), 120);
    window.setTimeout(() => setStage("db"), 240);
    window.setTimeout(() => {
      setStage("done-miss");
      setLastLatencyMs(480);

      if (!cacheEnabled) {
        setSawBaselineMiss(true);
        setLastOutcome("480ms · Direct DB query (no cache layer)");
      } else {
        setTtlRemaining(ttlOption);
        if (wasPostHitExpiry) {
          setSawExpiredRefresh(true);
          setLastOutcome(
            `480ms · TTL expired, refreshed from DB and re-cached (${ttlOption}s)`
          );
          markSolved("cache");
        } else {
          setLastOutcome(
            `480ms · Cache MISS, populated Redis (TTL ${ttlOption}s)`
          );
        }
      }
      setFetching(false);
    }, 480);
  };

  let stepPrompt =
    'Step 1 of 3: Click "Fetch project list" to observe the slow 480ms uncached database query.';
  let hint =
    "Watch which nodes light up when a request runs without a cache layer in front of the database.";

  if (solved) {
    stepPrompt =
      "Read-through Redis caching verified: repeat reads drop from 480ms to 12ms and refresh cleanly after TTL expires.";
  } else if (sawBaselineMiss && !cacheEnabled) {
    stepPrompt =
      'Step 2 of 3: Toggle "Redis cache layer" ON, then fetch twice to warm the cache and see a 12ms hit.';
    hint =
      "The first fetch after enabling Redis is still a cold miss that populates the cache. The second fetch returns directly from Redis.";
  } else if (cacheEnabled && !sawCacheHit && ttlRemaining === 0) {
    stepPrompt =
      'Step 2 of 3: Cache is cold. Click "Fetch project list" once to populate Redis, then click again for a Cache Hit.';
    hint =
      "Read-through caching populates the entry on the first miss, then serves subsequent reads directly from memory.";
  } else if (cacheEnabled && !sawCacheHit && ttlRemaining > 0) {
    stepPrompt =
      'Step 2 of 3: Redis is warm. Click "Fetch project list" again before the TTL drains to trigger a 12ms Cache Hit.';
    hint = "While the TTL bar is above zero, the API skips the database completely.";
  } else if (sawCacheHit && !sawExpiredRefresh && ttlRemaining > 0) {
    stepPrompt =
      'Step 3 of 3: Wait for the TTL bar to reach 0s (or click "Expire TTL"), then fetch once more to verify fresh DB reload.';
    hint =
      "A TTL caps how stale cached data can become. Once it hits zero, the next read pulls fresh state from the database.";
  } else if (sawCacheHit && !sawExpiredRefresh && ttlRemaining === 0) {
    stepPrompt =
      'Step 3 of 3: TTL expired. Click "Fetch project list" to confirm the cache refreshes from the database.';
    hint =
      "After expiration, the pipeline falls back to the database and writes a fresh entry back into Redis.";
  }

  const cacheWarm = cacheEnabled && ttlRemaining > 0;
  const ttlPct = Math.round((ttlRemaining / ttlOption) * 100);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm text-ink-2 leading-relaxed max-w-[68ch]">
          Every visit to the project list runs a heavy 480ms SQL aggregation.
          Add a read-through Redis cache, trigger a 12ms hit, and observe TTL
          expiration.
        </p>
        <span className="font-mono text-xs text-muted-foreground">
          GET /api/projects
        </span>
      </div>

      <MissionStepBar stepPrompt={stepPrompt} hint={hint} solved={solved} />

      {/* Animated Request Pipeline */}
      <div className="rounded-md border border-rule bg-paper p-4 space-y-3">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          <PipelineNode
            label="Client"
            sub="Browser"
            active={stage !== "idle"}
            tone="neutral"
            icon={<Server className="w-4 h-4" aria-hidden="true" />}
          />
          <PipelineNode
            label="API"
            sub="Node.js route"
            active={stage === "api" || stage === "cache" || stage === "db" || stage === "done-hit" || stage === "done-miss"}
            tone="neutral"
            icon={<RefreshCw className="w-4 h-4" aria-hidden="true" />}
          />
          <PipelineNode
            label="Redis Cache"
            sub={
              !cacheEnabled
                ? "Bypassed"
                : cacheWarm
                  ? `Warm (${ttlRemaining.toFixed(1)}s)`
                  : "Cold (miss)"
            }
            active={
              cacheEnabled &&
              (stage === "cache" || stage === "done-hit" || stage === "done-miss")
            }
            tone={
              !cacheEnabled
                ? "muted"
                : stage === "done-hit" || cacheWarm
                  ? "signal"
                  : "warn"
            }
            icon={<Layers className="w-4 h-4" aria-hidden="true" />}
          />
          <PipelineNode
            label="Database"
            sub={stage === "done-hit" ? "Skipped (0ms)" : "Heavy SQL (480ms)"}
            active={stage === "db" || stage === "done-miss"}
            tone={
              stage === "done-hit"
                ? "muted"
                : stage === "db" || stage === "done-miss"
                  ? "warn"
                  : "neutral"
            }
            icon={<Database className="w-4 h-4" aria-hidden="true" />}
          />
        </div>

        {/* TTL Countdown Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-rule">
          <div className="flex items-center gap-2 text-xs font-mono">
            <Timer className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
            <span className="text-ink-2">
              {!cacheEnabled
                ? "Cache layer disabled"
                : cacheWarm
                  ? `TTL remaining: ${ttlRemaining.toFixed(1)}s / ${ttlOption}s`
                  : "TTL: 0.0s (cache empty)"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-32 h-2 rounded-sm bg-paper-2 border border-rule overflow-hidden">
              <div
                className={`h-full transition-all ${
                  cacheWarm ? "bg-signal" : "bg-rule-2"
                }`}
                style={{ width: `${cacheEnabled ? ttlPct : 0}%` }}
              />
            </div>

            {cacheWarm && (
              <button
                type="button"
                onClick={handleExpireNow}
                className="inline-flex min-h-[44px] items-center rounded-sm border border-rule px-3 text-xs font-mono text-ink-2 hover:text-ink hover:border-rule-2 hover:bg-paper-2 transition-colors"
              >
                Expire TTL
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Controls & Latency Readout */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleFetch}
            disabled={fetching}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-signal bg-signal px-5 text-sm font-medium text-signal-ink hover:bg-signal-2 hover:border-signal-2 disabled:opacity-60 transition-colors"
          >
            <span>{fetching ? "Fetching..." : "Fetch project list"}</span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={cacheEnabled}
            onClick={handleToggleCache}
            className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-md border px-3.5 text-sm font-medium transition-colors ${
              cacheEnabled
                ? "border-signal bg-paper text-ink"
                : "border-rule-2 bg-paper text-ink-2 hover:text-ink hover:border-ink"
            }`}
          >
            <span
              aria-hidden="true"
              className={`inline-flex h-5 w-9 items-center rounded-sm border p-0.5 transition-colors ${
                cacheEnabled
                  ? "border-signal bg-signal justify-end"
                  : "border-rule-2 bg-paper-2 justify-start"
              }`}
            >
              <span className="h-3.5 w-3.5 rounded-sm bg-paper" />
            </span>
            <span>Redis cache layer</span>
          </button>

          <div
            role="group"
            aria-label="Cache TTL duration"
            className="inline-flex items-center rounded-md border border-rule bg-paper p-0.5"
          >
            {([6, 15] as const).map((sec) => (
              <button
                key={sec}
                type="button"
                disabled={!cacheEnabled}
                aria-pressed={ttlOption === sec}
                onClick={() => {
                  recordInteraction();
                  setTtlOption(sec);
                }}
                className={`min-h-[40px] px-3 rounded-sm font-mono text-xs transition-colors disabled:opacity-40 ${
                  ttlOption === sec && cacheEnabled
                    ? "bg-paper-2 text-ink font-medium"
                    : "text-muted-foreground hover:text-ink"
                }`}
              >
                TTL {sec}s
              </button>
            ))}
          </div>
        </div>

        <div
          role="status"
          aria-live="polite"
          className="font-mono text-xs flex items-center gap-2"
        >
          {lastLatencyMs !== null && (
            <span
              className={`rounded-sm border px-2 py-1 font-medium num ${
                lastLatencyMs <= 20
                  ? "border-signal text-signal bg-paper"
                  : "border-warn text-warn bg-paper"
              }`}
            >
              {lastLatencyMs}ms
            </span>
          )}
          <span className="text-ink-2">{lastOutcome}</span>
        </div>
      </div>

      {solved && (
        <MissionTakeaway
          takeaway="Read-through caching cuts repeated read latency from 480ms to 12ms (~97% faster), while TTL defines the upper bound on how stale cached responses can become."
          productionNote="In distributed services, pair short TTLs with write-through invalidation or stale-while-revalidate so fast reads never serve outdated user permissions or feature configs."
          nextLabel={nextMissionLabel}
          onNext={onNextMission}
        />
      )}
    </div>
  );
}

function PipelineNode({
  label,
  sub,
  active,
  tone,
  icon,
}: {
  label: string;
  sub: string;
  active: boolean;
  tone: "neutral" | "signal" | "warn" | "muted";
  icon: React.ReactNode;
}) {
  const borderClass =
    tone === "signal"
      ? "border-signal"
      : tone === "warn"
        ? "border-warn"
        : active
          ? "border-ink"
          : "border-rule";

  const textClass =
    tone === "signal"
      ? "text-signal"
      : tone === "warn"
        ? "text-warn"
        : tone === "muted"
          ? "text-muted-foreground"
          : "text-ink";

  return (
    <div
      className={`rounded-md border p-3 transition-colors ${borderClass} ${
        tone === "muted" ? "bg-paper-2/60 border-dashed" : "bg-paper-2"
      }`}
    >
      <div className={`flex items-center gap-2 text-xs font-mono font-medium ${textClass}`}>
        {icon}
        <span>{label}</span>
      </div>
      <p className="mt-1 font-mono text-[11px] text-ink-2 truncate">{sub}</p>
    </div>
  );
}
