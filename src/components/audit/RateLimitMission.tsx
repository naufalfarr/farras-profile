"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useAudit } from "./AuditContext";
import { MissionStepBar, MissionTakeaway } from "./MissionChrome";

interface RateLimitMissionProps {
  onNextMission?: () => void;
  nextMissionLabel?: string;
}

interface PacketOutcome {
  id: number;
  kind: "user" | "bot";
  status: 200 | 429 | 503;
}

const TARGET_USER_PASS = 80;
const TARGET_BOT_BLOCK = 75;
const TARGET_MAX_CPU = 70;
const HOLD_TICKS_REQUIRED = 6; // 6 * 500ms = 3 seconds

function evaluateTraffic(refillRate: number, burstSize: number) {
  // Steady legitimate users: ~26 req/s with modest per-client burst (~10)
  // Credential-stuffing bots: ~82 req/s with aggressive burst spikes (~55)
  const effectiveThroughput = refillRate + burstSize * 0.28;

  // User admission rate drops if refillRate < 22 or burst < 8
  const rateFactor = Math.min(1, refillRate / 24);
  const burstFactor = Math.min(1, burstSize / 10);
  const rawUserAllowed = Math.round(
    100 * (0.72 * rateFactor + 0.28 * burstFactor)
  );

  // Bot requests passing the limiter scale up when effectiveThroughput exceeds legitimate demand (~30)
  const excessCapacity = Math.max(0, effectiveThroughput - 26);
  const botsPassingPct = Math.min(96, Math.round((excessCapacity / 62) * 100));
  const botBlockedPct = Math.max(4, 100 - botsPassingPct);

  // Database CPU combines admitted users + admitted bots
  const admittedUserLoad = (rawUserAllowed / 100) * 28;
  const admittedBotLoad = (botsPassingPct / 100) * 76;
  const dbCpu = Math.min(99, Math.max(12, Math.round(10 + admittedUserLoad + admittedBotLoad)));

  // When DB CPU > 85%, real users also experience timeouts (503)
  const timeoutPenalty = dbCpu > 85 ? Math.round((dbCpu - 85) * 3.2) : 0;
  const userPassPct = Math.max(10, Math.min(100, rawUserAllowed - timeoutPenalty));

  return { userPassPct, botBlockedPct, dbCpu };
}

export function RateLimitMission({
  onNextMission,
  nextMissionLabel,
}: RateLimitMissionProps) {
  const { state, recordInteraction, markSolved } = useAudit();
  const solved = state.completed.rateLimit;

  const [refillRate, setRefillRate] = useState<number>(solved ? 28 : 95);
  const [burstSize, setBurstSize] = useState<number>(solved ? 16 : 75);
  const [running, setRunning] = useState<boolean>(!solved);
  const [holdTicks, setHoldTicks] = useState<number>(
    solved ? HOLD_TICKS_REQUIRED : 0
  );
  const [packets, setPackets] = useState<PacketOutcome[]>([
    { id: 1, kind: "bot", status: 200 },
    { id: 2, kind: "user", status: 503 },
    { id: 3, kind: "bot", status: 200 },
    { id: 4, kind: "bot", status: 200 },
    { id: 5, kind: "user", status: 503 },
    { id: 6, kind: "bot", status: 200 },
  ]);

  const seqRef = useRef(7);
  const metrics = evaluateTraffic(refillRate, burstSize);
  const inSafeZone =
    metrics.userPassPct >= TARGET_USER_PASS &&
    metrics.botBlockedPct >= TARGET_BOT_BLOCK &&
    metrics.dbCpu <= TARGET_MAX_CPU;

  useEffect(() => {
    if (!running) return;

    const timer = window.setInterval(() => {
      const m = evaluateTraffic(refillRate, burstSize);
      const safe =
        m.userPassPct >= TARGET_USER_PASS &&
        m.botBlockedPct >= TARGET_BOT_BLOCK &&
        m.dbCpu <= TARGET_MAX_CPU;

      setPackets((prev) => {
        const nextId = seqRef.current++;
        const isBot = nextId % 3 !== 0; // ~67% bot flood, ~33% real users
        let status: 200 | 429 | 503 = 200;

        if (isBot) {
          const roll = ((nextId * 37) % 100);
          status = roll < m.botBlockedPct ? 429 : 200;
        } else {
          const roll = ((nextId * 53) % 100);
          if (roll < m.userPassPct) {
            status = 200;
          } else {
            status = m.dbCpu > 85 ? 503 : 429;
          }
        }

        return [...prev.slice(-9), { id: nextId, kind: isBot ? "bot" : "user", status }];
      });

      if (!solved) {
        setHoldTicks((prev) =>
          safe ? Math.min(HOLD_TICKS_REQUIRED, prev + 1) : 0
        );
      }
    }, 500);

    return () => window.clearInterval(timer);
  }, [running, refillRate, burstSize, solved]);

  useEffect(() => {
    if (!solved && holdTicks >= HOLD_TICKS_REQUIRED) {
      markSolved("rateLimit");
    }
  }, [solved, holdTicks, markSolved]);

  const holdSeconds = (holdTicks * 0.5).toFixed(1);

  let stepPrompt =
    "Tune Refill Rate and Bucket Size until DB CPU stays at or below 70% while at least 80% of real users get 200 OK (hold 3s).";
  if (solved) {
    stepPrompt =
      "Token bucket limiter tuned. Bot bursts receive 429 while real logins stay responsive.";
  } else if (!running) {
    stepPrompt = "Traffic stream paused. Resume stream to test your limiter settings.";
  } else if (inSafeZone) {
    stepPrompt = `In safe zone. Holding stability (${holdSeconds}s / 3.0s) to confirm the fix.`;
  } else if (metrics.userPassPct < TARGET_USER_PASS && metrics.dbCpu <= TARGET_MAX_CPU) {
    stepPrompt =
      "Rate limit is too strict: real users are receiving 429. Raise Refill Rate or Bucket Size slightly.";
  } else if (metrics.dbCpu > TARGET_MAX_CPU) {
    stepPrompt =
      "Bot flood is saturating the database. Lower Refill Rate and Bucket Size to shed bot bursts with 429.";
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm text-ink-2 leading-relaxed max-w-[68ch]">
          Automated bots are hammering the login endpoint, pinning database CPU
          at 99% and timing out real users. Tune the token bucket limiter to
          restore service.
        </p>
        <span className="font-mono text-xs text-muted-foreground">
          POST /api/login
        </span>
      </div>

      <MissionStepBar
        stepPrompt={stepPrompt}
        hint="Real users arrive steadily, while bots spike in bursts. Narrowing refill rate caps sustained flood volume, and a modest bucket size absorbs normal user traffic without letting bursts through."
        solved={solved}
      />

      {/* Compact Traffic Gate Stream */}
      <div className="rounded-md border border-rule bg-paper p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-medium text-ink">
              Live login traffic
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {running ? "Streaming" : "Paused"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              recordInteraction();
              setRunning((v) => !v);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-rule px-3 text-xs font-medium text-ink hover:border-rule-2 hover:bg-paper-2 transition-colors"
          >
            {running ? (
              <>
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pause stream</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Resume stream</span>
              </>
            )}
          </button>
        </div>

        <div
          aria-label="Recent login requests"
          className="grid grid-cols-5 sm:grid-cols-10 gap-1.5"
        >
          {packets.map((pkt) => {
            const isGood =
              (pkt.kind === "user" && pkt.status === 200) ||
              (pkt.kind === "bot" && pkt.status === 429);
            const isBad =
              (pkt.kind === "bot" && pkt.status === 200) ||
              (pkt.kind === "user" && pkt.status !== 200);

            return (
              <div
                key={pkt.id}
                className={`rounded-sm border px-1.5 py-1.5 text-center font-mono text-[11px] leading-tight ${
                  pkt.kind === "user" && pkt.status === 200
                    ? "border-signal bg-paper-2 text-signal"
                    : pkt.kind === "bot" && pkt.status === 429
                      ? "border-rule bg-paper-2 text-muted-foreground"
                      : isBad
                        ? "border-danger bg-paper-2 text-danger"
                        : isGood
                          ? "border-signal bg-paper-2 text-signal"
                          : "border-rule bg-paper-2 text-ink"
                }`}
              >
                <div className="font-medium">
                  {pkt.kind === "user" ? "USR" : "BOT"}
                </div>
                <div className="num">{pkt.status}</div>
              </div>
            );
          })}
        </div>

        {/* 3 Live Telemetry Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <MetricBar
            label="Real users (200 OK)"
            value={metrics.userPassPct}
            targetLabel="Target >= 80%"
            ok={metrics.userPassPct >= TARGET_USER_PASS}
          />
          <MetricBar
            label="Bots dropped (429)"
            value={metrics.botBlockedPct}
            targetLabel="Target >= 75%"
            ok={metrics.botBlockedPct >= TARGET_BOT_BLOCK}
          />
          <MetricBar
            label="Database CPU"
            value={metrics.dbCpu}
            targetLabel="Target <= 70%"
            ok={metrics.dbCpu <= TARGET_MAX_CPU}
            invertDanger
          />
        </div>
      </div>

      {/* Token Bucket Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-md border border-rule bg-paper p-3.5">
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor="rl-refill"
              className="text-sm font-medium text-ink"
            >
              Refill rate (RPS)
            </label>
            <span className="font-mono text-xs font-medium text-signal num">
              {refillRate} req/s
            </span>
          </div>
          <input
            id="rl-refill"
            type="range"
            min={8}
            max={100}
            step={2}
            value={refillRate}
            onChange={(e) => {
              recordInteraction();
              setRefillRate(Number(e.target.value));
              if (!running) setRunning(true);
            }}
            className="w-full h-11 accent-[var(--color-accent)]"
          />
          <div className="flex justify-between font-mono text-[11px] text-muted-foreground">
            <span>8 (strict)</span>
            <span>100 (wide open)</span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor="rl-burst" className="text-sm font-medium text-ink">
              Bucket size (burst)
            </label>
            <span className="font-mono text-xs font-medium text-signal num">
              {burstSize} tokens
            </span>
          </div>
          <input
            id="rl-burst"
            type="range"
            min={4}
            max={80}
            step={2}
            value={burstSize}
            onChange={(e) => {
              recordInteraction();
              setBurstSize(Number(e.target.value));
              if (!running) setRunning(true);
            }}
            className="w-full h-11 accent-[var(--color-accent)]"
          />
          <div className="flex justify-between font-mono text-[11px] text-muted-foreground">
            <span>4 (tight)</span>
            <span>80 (permissive)</span>
          </div>
        </div>
      </div>

      {/* Stability Progress Bar */}
      {!solved && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-md border border-rule bg-paper px-3.5 py-2 text-xs font-mono"
        >
          <span className={inSafeZone ? "text-signal font-medium" : "text-muted-foreground"}>
            {inSafeZone
              ? `Stability lock: ${holdSeconds}s / 3.0s`
              : "Stability lock: waiting for all 3 metrics in target range"}
          </span>
          <div className="w-28 h-2 rounded-sm bg-paper-2 border border-rule overflow-hidden shrink-0">
            <div
              className="h-full bg-signal transition-all"
              style={{ width: `${(holdTicks / HOLD_TICKS_REQUIRED) * 100}%` }}
            />
          </div>
        </div>
      )}

      {solved && (
        <MissionTakeaway
          takeaway="Rate limiters protect downstream databases by rejecting excess bursts early with 429 Too Many Requests. Setting thresholds always balances blocking abuse against throttling real traffic."
          productionNote="On high-volume login APIs, combine per-IP, per-account, and edge token buckets with progressive backoff so credential-stuffing spikes never cascade into database outages."
          nextLabel={nextMissionLabel}
          onNext={onNextMission}
        />
      )}
    </div>
  );
}

function MetricBar({
  label,
  value,
  targetLabel,
  ok,
  invertDanger = false,
}: {
  label: string;
  value: number;
  targetLabel: string;
  ok: boolean;
  invertDanger?: boolean;
}) {
  const toneText = ok
    ? "text-signal"
    : invertDanger && value > 85
      ? "text-danger"
      : "text-warn";
  const toneFill = ok
    ? "bg-signal"
    : invertDanger && value > 85
      ? "bg-danger"
      : "bg-warn";

  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="text-ink-2 truncate">{label}</span>
        <span className={`font-mono font-medium num ${toneText}`}>
          {value}%
        </span>
      </div>
      <div className="h-2 rounded-sm bg-paper-2 border border-rule overflow-hidden">
        <div
          className={`h-full transition-all ${toneFill}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
        <span>{targetLabel}</span>
        <span>{ok ? "OK" : "Out of range"}</span>
      </div>
    </div>
  );
}
