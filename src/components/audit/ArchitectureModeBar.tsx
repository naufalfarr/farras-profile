"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronUp, Layers, X } from "lucide-react";
import { useAudit } from "./AuditContext";

interface RouteSpec {
  routeLabel: string;
  rendering: string;
  dataSource: string;
  notes: string;
}

function getRouteSpec(pathname: string): RouteSpec {
  if (pathname === "/") {
    return {
      routeLabel: "/ (Home)",
      rendering: "Next.js 15 App Router · Server Component",
      dataSource: "Local MDX posts via src/lib/posts.ts + static profile data",
      notes: "Editorial OKLCH tokens in tokens.css; zero runtime DB calls.",
    };
  }
  if (pathname === "/about") {
    return {
      routeLabel: "/about",
      rendering: "Server Component + signed OG image metadata",
      dataSource: "Typed TypeScript datasets (experience.ts, profile.ts)",
      notes: "OG cards signed via HMAC in src/lib/og-image.ts -> /api/og-image.",
    };
  }
  if (pathname === "/playground") {
    return {
      routeLabel: "/playground",
      rendering: "Server shell + Client interactive audit workbench",
      dataSource: "In-browser simulation + localStorage + Giscus logbook",
      notes: "Zero backend required; Giscus maps to a dedicated GitHub Discussion.",
    };
  }
  if (pathname.startsWith("/blog")) {
    return {
      routeLabel: pathname === "/blog" ? "/blog" : "/blog/[slug]",
      rendering: "App Router RSC + next-mdx-remote-client",
      dataSource: "Keystatic file-based CMS (src/content/posts/*.mdx)",
      notes: "Syntax highlighting via rehype-pretty-code + Shiki; Giscus comments.",
    };
  }
  return {
    routeLabel: pathname || "/",
    rendering: "Next.js 15 App Router",
    dataSource: "File-based content + Tailwind CSS OKLCH tokens",
    notes: "Light and dark mode parity powered by next-themes.",
  };
}

export function ArchitectureModeBar() {
  const { state, hydrated, setArchMode } = useAudit();
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setExpanded(false);
  }, [pathname]);

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExpanded(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expanded]);

  if (!hydrated || !state.archModeEnabled) {
    return null;
  }

  const spec = getRouteSpec(pathname);

  return (
    <aside
      aria-label="Architecture mode inspector"
      className="fixed bottom-4 right-4 z-40 max-w-[calc(100vw-2rem)] sm:max-w-sm"
    >
      {expanded && (
        <div
          id="arch-mode-details"
          className="mb-2 rounded-md border border-signal bg-paper p-3.5 text-xs text-ink shadow-sm"
        >
          <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-rule">
            <span className="font-mono font-medium text-signal">
              {spec.routeLabel}
            </span>
            <span className="font-mono text-muted-foreground">
              Stack inspector
            </span>
          </div>
          <dl className="space-y-1.5">
            <div>
              <dt className="font-mono text-[11px] text-muted-foreground">
                Rendering
              </dt>
              <dd className="text-ink-2">{spec.rendering}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] text-muted-foreground">
                Data source
              </dt>
              <dd className="text-ink-2">{spec.dataSource}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] text-muted-foreground">
                Implementation
              </dt>
              <dd className="text-ink-2">{spec.notes}</dd>
            </div>
          </dl>
        </div>
      )}

      <div className="inline-flex items-center gap-1 rounded-md border border-signal bg-paper p-1 text-xs shadow-sm">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-controls="arch-mode-details"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm px-3 font-mono text-ink hover:bg-paper-2 transition-colors"
        >
          <Layers className="w-3.5 h-3.5 text-signal shrink-0" aria-hidden="true" />
          <span>Arch mode</span>
          <span className="text-muted-foreground hidden sm:inline">
            ({spec.routeLabel})
          </span>
          {expanded ? (
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
          ) : (
            <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setArchMode(false)}
          aria-label="Turn off architecture mode"
          title="Turn off architecture mode"
          className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-muted-foreground hover:text-ink hover:bg-paper-2 transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
