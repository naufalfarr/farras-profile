"use client";

import { useAudit } from "./AuditContext";

interface ArchAnnotationProps {
  label: string;
  detail: string;
  className?: string;
}

export function ArchAnnotation({
  label,
  detail,
  className = "",
}: ArchAnnotationProps) {
  const { state, hydrated } = useAudit();

  if (!hydrated || !state.archModeEnabled) {
    return null;
  }

  return (
    <div
      role="note"
      aria-label={`Architecture note: ${label}`}
      className={`inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-md border border-dashed border-signal bg-paper-2 px-2.5 py-1 text-xs font-mono text-ink ${className}`}
    >
      <span className="font-medium text-signal">{label}</span>
      <span className="text-muted-foreground" aria-hidden="true">
        /
      </span>
      <span className="text-ink-2">{detail}</span>
    </div>
  );
}
