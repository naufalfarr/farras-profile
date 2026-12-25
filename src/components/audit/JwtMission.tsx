"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  DoorOpen,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Unlock,
} from "lucide-react";
import { useAudit } from "./AuditContext";
import {
  MissionPhaseItem,
  MissionStepBar,
  MissionTakeaway,
} from "./MissionChrome";

interface JwtMissionProps {
  onNextMission?: () => void;
  nextMissionLabel?: string;
  nextMissionPrompt?: string;
}

type GateResult =
  | { kind: "idle" }
  | { kind: "denied-guest" }
  | { kind: "breach" }
  | { kind: "rejected-tampered" }
  | { kind: "rejected-alg-none" };

const SIGNATURE_B64 = "SflKxwRJSMeKKF2QT4fwpMeJf36POk6y";

function b64url(obj: object): string {
  const json = JSON.stringify(obj);
  return btoa(json)
    .replace(/=+$/, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function renderDiffRuns(base: string, current: string): React.ReactNode {
  if (base === current) {
    return current;
  }

  const runs: { changed: boolean; text: string }[] = [];
  for (let i = 0; i < current.length; i++) {
    const ch = current[i];
    const changed = ch !== base[i];
    const last = runs[runs.length - 1];
    if (last && last.changed === changed) {
      last.text += ch;
    } else {
      runs.push({ changed, text: ch });
    }
  }

  return runs.map((run, idx) =>
    run.changed ? (
      <mark
        key={`${idx}-${run.text}`}
        className="rounded-sm bg-[var(--lab-warn)] text-[var(--lab-ink-on)] px-0.5 font-semibold"
      >
        {run.text}
      </mark>
    ) : (
      <span key={`${idx}-${run.text}`}>{run.text}</span>
    )
  );
}

export function JwtMission({
  onNextMission,
  nextMissionLabel,
  nextMissionPrompt,
}: JwtMissionProps) {
  const { state, hydrated, recordInteraction, markSolved } = useAudit();
  const solved = state.completed.jwt;

  const [role, setRole] = useState<"guest" | "admin">(
    solved ? "admin" : "guest"
  );
  const [alg, setAlg] = useState<"RS256" | "none">("RS256");
  const [verifySignature, setVerifySignature] = useState<boolean>(solved);
  const [hasBreached, setHasBreached] = useState<boolean>(solved);
  const [wrongAction, setWrongAction] = useState<boolean>(false);
  const [outcomeTick, setOutcomeTick] = useState<number>(0);
  const [gateResult, setGateResult] = useState<GateResult>(
    solved ? { kind: "rejected-tampered" } : { kind: "idle" }
  );

  useEffect(() => {
    if (hydrated && solved && !hasBreached) {
      setRole("admin");
      setVerifySignature(true);
      setHasBreached(true);
      setGateResult({ kind: "rejected-tampered" });
    }
  }, [hydrated, solved, hasBreached]);

  const defaultHeaderB64 = useMemo(
    () => b64url({ alg: "RS256", typ: "JWT" }),
    []
  );
  const currentHeaderB64 = useMemo(
    () => b64url({ alg, typ: "JWT" }),
    [alg]
  );
  const guestPayloadB64 = useMemo(
    () => b64url({ sub: "guest_04", role: "guest" }),
    []
  );
  const currentPayloadB64 = useMemo(
    () => b64url({ sub: "guest_04", role }),
    [role]
  );

  const isTampered = role === "admin";
  const switchLocked = !hasBreached && !solved;

  const handleToggleRole = () => {
    recordInteraction();
    setRole((prev) => (prev === "guest" ? "admin" : "guest"));
    setGateResult({ kind: "idle" });
  };

  const handleToggleAlg = () => {
    if (!solved) return;
    recordInteraction();
    setAlg((prev) => (prev === "RS256" ? "none" : "RS256"));
    setGateResult({ kind: "idle" });
  };

  const handleToggleVerify = () => {
    if (switchLocked) return;
    recordInteraction();
    setVerifySignature((prev) => !prev);
    setGateResult({ kind: "idle" });
  };

  const handleSendToGate = () => {
    recordInteraction();
    setOutcomeTick((t) => t + 1);

    if (alg === "none" && verifySignature) {
      setGateResult({ kind: "rejected-alg-none" });
      return;
    }

    if (role === "guest") {
      setWrongAction(true);
      setGateResult({ kind: "denied-guest" });
      return;
    }

    if (!verifySignature) {
      setHasBreached(true);
      setGateResult({ kind: "breach" });
      return;
    }

    setGateResult({ kind: "rejected-tampered" });
    markSolved("jwt");
  };

  const phaseKey = solved
    ? "solved"
    : !hasBreached
      ? "break"
      : !verifySignature
        ? "patch"
        : "verify";

  const phases: MissionPhaseItem[] = [
    {
      key: "break",
      label: "BREAK",
      status: hasBreached || solved ? "done" : "active",
    },
    {
      key: "patch",
      label: "PATCH",
      status:
        solved || (hasBreached && verifySignature)
          ? "done"
          : hasBreached
            ? "active"
            : "pending",
    },
    {
      key: "verify",
      label: "VERIFY",
      status: solved
        ? "done"
        : hasBreached && verifySignature
          ? "active"
          : "pending",
    },
  ];

  let stepPrompt: React.ReactNode = (
    <>
      <strong className="font-semibold text-ink">Break it.</strong> Click{" "}
      <code className="font-mono text-xs text-warn">&quot;guest&quot;</code> in
      the payload and make yourself admin.
    </>
  );
  let hint =
    "Tokens are encoded, not encrypted. Anyone holding one can read and rewrite it.";
  let hintTier2 = "The value in the middle card is clickable.";

  if (solved) {
    stepPrompt = "Patched. Any edited token now fails with 401.";
    hint = "";
    hintTier2 = "";
  } else if (!hasBreached && role === "admin") {
    stepPrompt =
      "You're admin on paper. Send the request and see if the gate notices.";
    hintTier2 =
      'Click "Send request" to test whether the server checks the signature.';
  } else if (hasBreached && !verifySignature) {
    stepPrompt = (
      <>
        <strong className="font-semibold text-ink">
          You&apos;re in. That&apos;s the bug.
        </strong>{" "}
        Turn on signature verification.
      </>
    );
    hint =
      "The signature was computed over the original payload. Recompute it with the issuer's public key, and one edited byte breaks the match.";
    hintTier2 = "The switch just unlocked.";
  } else if (hasBreached && verifySignature && role === "admin") {
    stepPrompt = (
      <>
        <strong className="font-semibold text-ink">Patch is live.</strong> Send
        the same forged pass again.
      </>
    );
    hint =
      "The server now verifies RS256 against its JWKS keyset on every request.";
    hintTier2 = 'Click "Send request" with the tampered admin pass.';
  } else if (hasBreached && verifySignature && role === "guest") {
    stepPrompt =
      'Switch the payload role back to "admin", then send the request to verify the patch blocks forgery.';
    hint =
      "The server now verifies RS256 against its JWKS keyset on every request.";
    hintTier2 = 'Click "guest" in the payload card, then click "Send request".';
  }

  // Signature card reveals mismatch ONLY after request is sent
  const sigLabel = !verifySignature
    ? "Ignored by server"
    : gateResult.kind === "rejected-tampered"
      ? "Mismatch"
      : gateResult.kind === "rejected-alg-none"
        ? "Rejected"
        : verifySignature && role === "guest" && gateResult.kind === "denied-guest"
          ? "Valid"
          : "Armed (RS256)";

  const sigMismatch =
    gateResult.kind === "rejected-tampered" ||
    gateResult.kind === "rejected-alg-none";

  const shortToken = `${currentHeaderB64.slice(0, 12)}….${currentPayloadB64.slice(0, 12)}….${
    alg === "none" ? "" : `${SIGNATURE_B64.slice(0, 10)}…`
  }`;

  let traceResponse = '// Click "Send request" to inspect the server response';
  let traceStatus = "pending";

  if (gateResult.kind === "denied-guest") {
    traceStatus = "403 Forbidden";
    traceResponse = [
      "HTTP/1.1 403 Forbidden",
      "Content-Type: application/json",
      "",
      '{"error":"forbidden","required_role":"admin","actual_role":"guest"}',
    ].join("\n");
  } else if (gateResult.kind === "breach") {
    traceStatus = "200 OK";
    traceResponse = [
      "HTTP/1.1 200 OK",
      "X-Warning: jwt-signature-not-verified",
      "",
      '{"access":"granted","sub":"guest_04","role":"admin"}',
    ].join("\n");
  } else if (gateResult.kind === "rejected-tampered") {
    traceStatus = "401 Unauthorized";
    traceResponse = [
      "HTTP/1.1 401 Unauthorized",
      'WWW-Authenticate: Bearer error="invalid_token",',
      '  error_description="signature verification failed"',
    ].join("\n");
  } else if (gateResult.kind === "rejected-alg-none") {
    traceStatus = "401 Unauthorized";
    traceResponse = [
      "HTTP/1.1 401 Unauthorized",
      'WWW-Authenticate: Bearer error="invalid_token",',
      '  error_description="algorithm \\"none\\" is not permitted (expected RS256)"',
    ].join("\n");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm text-ink-2 leading-relaxed max-w-[68ch]">
          The API trusts whatever role a token claims. Forge an admin pass, walk
          in, then close the hole.
        </p>
        <span className="font-mono text-xs text-muted-foreground">
          GET /api/vip-room
        </span>
      </div>

      <MissionStepBar
        stepPrompt={stepPrompt}
        hint={hint}
        hintTier2={hintTier2}
        forceTier2={wrongAction}
        phaseKey={phaseKey}
        phases={phases}
        solved={solved}
      />

      {/* Responsive Grid: Mobile focuses on Token -> Payload -> Controls -> Outcome -> Trace */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* 1. Live Token Strip */}
        <div className="order-1 md:order-1 md:col-span-3 rounded-md border border-rule bg-paper p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-medium text-ink">
              Bearer JWT on the wire
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              header . payload . signature
            </span>
          </div>

          <div className="rounded-sm border border-rule bg-paper-2 px-3 py-2.5 font-mono text-xs leading-relaxed break-all">
            <span className="text-ink">
              {renderDiffRuns(defaultHeaderB64, currentHeaderB64)}
            </span>
            <span className="text-muted-foreground font-bold">.</span>
            <span className={isTampered ? "text-warn" : "text-ink-2"}>
              {renderDiffRuns(guestPayloadB64, currentPayloadB64)}
            </span>
            <span className="text-muted-foreground font-bold">.</span>
            {alg === "none" ? (
              <span className="text-warn">
                <span className="line-through opacity-50">{SIGNATURE_B64}</span>{" "}
                <span>(stripped)</span>
              </span>
            ) : (
              <span className="text-signal">{SIGNATURE_B64}</span>
            )}
          </div>
        </div>

        {/* 2. Payload Card */}
        <div
          className={`order-2 md:order-3 md:col-span-1 rounded-md border bg-paper p-3.5 flex flex-col justify-between gap-2 transition-colors ${
            isTampered ? "border-warn" : "border-rule-2"
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="font-mono text-xs font-medium text-ink">
                2. Payload
              </span>
              <span
                className={`font-mono text-[11px] font-medium ${
                  isTampered ? "text-warn" : "text-signal"
                }`}
              >
                {isTampered ? "Tampered" : "Click to edit"}
              </span>
            </div>

            <div className="font-mono text-xs bg-paper-2 border border-rule rounded-sm p-2.5 space-y-1">
              <div className="text-ink-2">{`{`}</div>
              <div className="pl-3 text-ink-2">{`"sub": "guest_04",`}</div>
              <div className="pl-3 flex items-center flex-wrap gap-1.5">
                <span className="text-ink-2">{`"role":`}</span>
                <button
                  type="button"
                  onClick={handleToggleRole}
                  className={`inline-flex min-h-[44px] items-center rounded-sm border px-3 py-1 font-mono text-xs font-medium transition-colors ${
                    isTampered
                      ? "border-warn bg-paper text-warn hover:bg-paper-3"
                      : "border-signal bg-paper text-signal hover:bg-paper-3"
                  }`}
                  aria-label={`Toggle JWT role claim. Current value is ${role}.`}
                >
                  {`"${role}"`}
                </button>
              </div>
              <div className="text-ink-2">{`}`}</div>
            </div>
          </div>

          <p className="font-mono text-[11px] text-muted-foreground truncate">
            {currentPayloadB64}
          </p>
        </div>

        {/* 3. Controls (Send + Tactile Switch) */}
        <div className="order-3 md:order-5 md:col-span-3 rounded-md border border-rule bg-paper p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSendToGate}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-signal bg-signal px-5 text-sm font-semibold text-signal-ink hover:bg-signal-2 hover:border-signal-2 transition-colors"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Send request</span>
            </button>
            <span className="font-mono text-xs text-muted-foreground">
              GET /api/vip-room
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={verifySignature}
            disabled={switchLocked}
            onClick={handleToggleVerify}
            className={`inline-flex min-h-[44px] items-center justify-between sm:justify-start gap-3 rounded-md border px-3.5 py-2 text-left transition-colors ${
              switchLocked
                ? "border-rule bg-paper-2/50 text-muted-foreground opacity-75"
                : verifySignature
                  ? "border-signal bg-paper-2 text-ink"
                  : "border-rule-2 bg-paper-2 text-ink hover:border-ink"
            }`}
          >
            <span
              aria-hidden="true"
              className={`inline-flex h-7 w-[52px] shrink-0 items-center rounded-sm border p-1 shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)] transition-colors ${
                switchLocked
                  ? "border-rule bg-paper justify-start"
                  : verifySignature
                    ? "border-signal bg-signal justify-end"
                    : "border-rule-2 bg-paper justify-start"
              }`}
            >
              <span
                className={`h-5 w-5 rounded-sm shadow-sm ${
                  verifySignature && !switchLocked
                    ? "bg-signal-ink"
                    : "bg-ink-2"
                }`}
              />
            </span>

            <span className="min-w-0">
              <span className="block text-sm font-medium leading-tight">
                Verify signature
              </span>
              <span className="block font-mono text-[11px] text-muted-foreground mt-0.5">
                {switchLocked
                  ? "Locked: reproduce the breach first."
                  : verifySignature
                    ? "ON: RS256 via JWKS"
                    : "OFF: trusts any token"}
              </span>
            </span>
          </button>
        </div>

        {/* 4. Full-Width Outcome Banner + Consequence Reveal */}
        <div
          role="status"
          aria-live="polite"
          className="order-4 md:order-6 md:col-span-3"
        >
          {gateResult.kind === "idle" && (
            <div className="rounded-md border border-rule bg-paper px-3.5 py-3 font-mono text-xs text-muted-foreground">
              No requests yet
            </div>
          )}

          {gateResult.kind === "denied-guest" && (
            <div className="rounded-md border border-warn bg-paper px-3.5 py-3 font-mono text-xs text-warn font-medium">
              403 Forbidden · Guests stay outside. Your role is the problem.
            </div>
          )}

          {gateResult.kind === "breach" && (
            <div
              key={`breach-${outcomeTick}`}
              data-outcome="breach"
              className="lab-breach-flash rounded-md border border-[var(--lab-breach)] bg-[var(--lab-breach)] text-[var(--lab-ink-on)] p-3.5 space-y-2.5"
            >
              <div className="flex items-center gap-2 font-mono text-xs sm:text-sm font-semibold">
                <DoorOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  200 OK · Forged admin got in. Nobody checked the signature.
                </span>
              </div>

              <div className="rounded-sm bg-[var(--lab-bg)] text-[var(--lab-fg)] border border-[var(--lab-ink-on)]/25 p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-danger">
                    Simulated admin console unlocked
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    Simulated breach consequence: closes once patched.
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 font-mono text-xs">
                  <span className="rounded-sm border border-rule bg-paper px-2.5 py-1 text-ink">
                    export users
                  </span>
                  <span className="rounded-sm border border-rule bg-paper px-2.5 py-1 text-ink">
                    rotate keys
                  </span>
                  <span className="rounded-sm border border-rule bg-paper px-2.5 py-1 text-ink">
                    delete projects
                  </span>
                </div>
              </div>
            </div>
          )}

          {gateResult.kind === "rejected-tampered" && (
            <div className="rounded-md border border-signal bg-paper p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 font-mono text-xs sm:text-sm font-semibold text-signal">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  401 Unauthorized · Signature doesn&apos;t match the payload.
                  Rejected.
                </span>
              </div>
              <p className="font-mono text-xs text-ink-2">
                Simulated admin console locked.
              </p>
            </div>
          )}

          {gateResult.kind === "rejected-alg-none" && (
            <div className="rounded-md border border-signal bg-paper p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 font-mono text-xs sm:text-sm font-semibold text-signal">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  401 Unauthorized · Algorithm &quot;none&quot; not allowed.
                  Verifier pins RS256.
                </span>
              </div>
              <p className="font-mono text-xs text-ink-2">
                Simulated admin console locked.
              </p>
            </div>
          )}
        </div>

        {/* 5. Raw HTTP Trace */}
        <div className="order-5 md:order-7 md:col-span-3 rounded-md border border-rule bg-paper p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-medium text-ink">
              HTTP trace
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {traceStatus}
            </span>
          </div>

          <pre className="font-mono text-xs text-ink-2 bg-paper-2 border border-rule rounded-sm p-3 overflow-x-auto leading-relaxed">
{`GET /api/vip-room HTTP/1.1
Authorization: Bearer ${shortToken}

${traceResponse}`}
          </pre>
        </div>

        {/* 6. Header Card (with optional Bonus Exploit after solving) */}
        <div
          className={`order-6 md:order-2 md:col-span-1 rounded-md border bg-paper p-3.5 flex flex-col justify-between gap-2 ${
            alg === "none" ? "border-warn" : "border-rule"
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="font-mono text-xs font-medium text-ink">
                1. Header
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {solved ? "Bonus exploit" : "Algorithm"}
              </span>
            </div>

            {solved ? (
              <div className="space-y-1.5">
                <div className="font-mono text-xs bg-paper-2 border border-rule rounded-sm p-2.5 space-y-1">
                  <div className="text-ink-2">{`{`}</div>
                  <div className="pl-3 flex items-center flex-wrap gap-1.5">
                    <span className="text-ink-2">{`"alg":`}</span>
                    <button
                      type="button"
                      onClick={handleToggleAlg}
                      aria-label={`Toggle JWT header algorithm for bonus alg:none test. Current value is ${alg}.`}
                      className={`inline-flex min-h-[44px] items-center rounded-sm border px-3 py-1 font-mono text-xs font-medium transition-colors ${
                        alg === "none"
                          ? "border-warn bg-paper text-warn hover:bg-paper-3"
                          : "border-signal bg-paper text-signal hover:bg-paper-3"
                      }`}
                    >
                      {`"${alg}"`}
                    </button>
                  </div>
                  <div className="pl-3 text-ink-2">{`"typ": "JWT"`}</div>
                  <div className="text-ink-2">{`}`}</div>
                </div>
                <p className="font-mono text-[11px] text-muted-foreground">
                  Try switching RS256 to none and resending.
                </p>
              </div>
            ) : (
              <pre className="font-mono text-xs text-ink-2 bg-paper-2 border border-rule rounded-sm p-2.5 overflow-x-auto">
                {`{\n  "alg": "RS256",\n  "typ": "JWT"\n}`}
              </pre>
            )}
          </div>

          <p className="font-mono text-[11px] text-muted-foreground truncate">
            {currentHeaderB64}
          </p>
        </div>

        {/* 7. Signature Card */}
        <div
          className={`order-7 md:order-4 md:col-span-1 rounded-md border bg-paper p-3.5 flex flex-col justify-between gap-2 transition-colors ${
            sigMismatch
              ? "border-danger"
              : verifySignature
                ? "border-signal"
                : "border-rule"
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="font-mono text-xs font-medium text-ink">
                3. Signature
              </span>
              <span
                className={`font-mono text-[11px] font-medium ${
                  sigMismatch
                    ? "text-danger"
                    : verifySignature
                      ? "text-signal"
                      : "text-muted-foreground"
                }`}
              >
                {sigLabel}
              </span>
            </div>

            <div className="rounded-sm border border-rule bg-paper-2 p-2.5 text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-mono text-ink">
                {sigMismatch ? (
                  <ShieldAlert
                    className="w-4 h-4 text-danger shrink-0"
                    aria-hidden="true"
                  />
                ) : verifySignature &&
                  role === "guest" &&
                  gateResult.kind === "denied-guest" ? (
                  <ShieldCheck
                    className="w-4 h-4 text-signal shrink-0"
                    aria-hidden="true"
                  />
                ) : verifySignature ? (
                  <Lock
                    className="w-4 h-4 text-signal shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <Unlock
                    className="w-4 h-4 text-warn shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>
                  {!verifySignature
                    ? "Server never reads this."
                    : gateResult.kind === "rejected-tampered"
                      ? "sig != RS256(header.payload)"
                      : gateResult.kind === "rejected-alg-none"
                        ? "alg: none blocked"
                        : gateResult.kind === "denied-guest" && role === "guest"
                          ? "sig == RS256(header.payload)"
                          : "Ready to verify on send"}
                </span>
              </div>

              {sigMismatch && (
                <div className="space-y-1.5">
                  <p className="text-[11px] text-ink-2">
                    {gateResult.kind === "rejected-alg-none"
                      ? "Algorithm pinning blocks alg: none."
                      : "Signed for guest, presented as admin."}
                  </p>
                  <div
                    key={`stamp-${outcomeTick}`}
                    className="lab-stamp inline-block rounded-sm border-2 border-danger px-2 py-0.5 font-mono text-[11px] font-bold tracking-wide text-danger"
                  >
                    {gateResult.kind === "rejected-alg-none"
                      ? "ALG REJECTED"
                      : "INVALID SIGNATURE"}
                  </div>
                </div>
              )}

              {verifySignature &&
                !sigMismatch &&
                gateResult.kind === "denied-guest" &&
                role === "guest" && (
                  <p className="text-[11px] text-ink-2">
                    Signature valid for guest_04.
                  </p>
                )}
            </div>
          </div>

          <p className="font-mono text-[11px] text-muted-foreground truncate">
            {alg === "none" ? "(no signature attached)" : SIGNATURE_B64}
          </p>
        </div>
      </div>

      {solved && (
        <MissionTakeaway
          takeaway="A JWT is a signed note, not a locked box. Anyone can rewrite the payload; only the signature tells you it was rewritten. Verify it on every request, and pin the algorithm."
          productionNote="Gateways should validate tokens at the edge against cached JWKS keys before any service sees them. An unknown kid or alg: none gets rejected outright."
          nextPrompt={nextMissionPrompt}
          nextLabel={nextMissionLabel}
          onNext={onNextMission}
        />
      )}
    </div>
  );
}
