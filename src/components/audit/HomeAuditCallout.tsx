"use client";

import Link from "next/link";
import { useAudit } from "./AuditContext";

export function HomeAuditCallout() {
  const { hydrated, resolvedCount, isAllResolved, healthPercent, healthLabel } =
    useAudit();

  const statusText = !hydrated
    ? "3 interactive incidents"
    : isAllResolved
      ? `100% ${healthLabel} (3/3 patched)`
      : `${healthPercent}% ${healthLabel} (${resolvedCount}/3 patched)`;

  return (
    <section
      aria-label="Interactive production audit"
      className="border-b border-rule bg-paper"
    >
      <div className="max-w-5xl mx-auto px-6 sm:px-8 py-8 sm:py-10">
        <div className="rounded-md border border-rule bg-paper-2 px-5 py-5 sm:px-7 sm:py-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-[58ch]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="font-display text-xl sm:text-2xl text-ink">
                The 60-Second Production Audit
              </h2>
              <span
                className={`font-mono text-xs num ${
                  hydrated && isAllResolved
                    ? "text-signal font-medium"
                    : "text-muted-foreground"
                }`}
              >
                {statusText}
              </span>
            </div>
            <p className="text-sm sm:text-[15px] text-ink-2 leading-relaxed">
              Step in as a guest on-call engineer and patch three real backend
              failure modes: JWT signature bypass, login rate limiting, and
              database caching.
            </p>
          </div>

          <Link
            href="/playground"
            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-ink bg-paper px-5 text-sm font-medium text-ink hover:bg-ink hover:text-paper transition-colors whitespace-nowrap self-start md:self-center shrink-0"
          >
            {hydrated && isAllResolved
              ? "Revisit production audit"
              : "Start production audit"}
          </Link>
        </div>
      </div>
    </section>
  );
}
