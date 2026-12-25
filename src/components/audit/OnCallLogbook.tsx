"use client";

import Giscus from "@giscus/react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useAudit } from "./AuditContext";

const REPO = process.env.NEXT_PUBLIC_GISCUS_REPO as
  | `${string}/${string}`
  | undefined;
const REPO_ID = process.env.NEXT_PUBLIC_GISCUS_REPO_ID;
const CATEGORY = process.env.NEXT_PUBLIC_GISCUS_CATEGORY;
const CATEGORY_ID = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID;

export function OnCallLogbook() {
  const { resolvedTheme } = useTheme();
  const { resolvedCount, isAllResolved } = useAudit();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isConfigured = Boolean(REPO && REPO_ID && CATEGORY && CATEGORY_ID);

  return (
    <section
      id="logbook"
      aria-label="On-call logbook"
      className="pt-10 border-t border-rule space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl text-ink">
            On-call logbook
          </h2>
          <p className="text-sm text-ink-2 mt-1 max-w-[60ch]">
            {isAllResolved
              ? "All three incidents patched. Leave your GitHub handle, completion time, or a note on the audit."
              : `Finish the audit (${resolvedCount}/3 patched so far) or leave a note below using your GitHub account.`}
          </p>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          Powered by GitHub Discussions
        </span>
      </div>

      {!isConfigured ? (
        <div className="rounded-md border border-rule bg-paper-2 p-5 text-sm text-ink-2 space-y-1.5">
          <p className="font-medium text-ink">
            Logbook requires Giscus environment variables
          </p>
          <p className="text-xs leading-relaxed">
            Configure <code className="font-mono">NEXT_PUBLIC_GISCUS_REPO</code>
            , <code className="font-mono">NEXT_PUBLIC_GISCUS_REPO_ID</code>,{" "}
            <code className="font-mono">NEXT_PUBLIC_GISCUS_CATEGORY</code>, and{" "}
            <code className="font-mono">NEXT_PUBLIC_GISCUS_CATEGORY_ID</code> to
            enable GitHub Discussion sign-ins for this logbook.
          </p>
        </div>
      ) : mounted ? (
        <div className="pt-2">
          <Giscus
            id="on-call-logbook"
            repo={REPO!}
            repoId={REPO_ID!}
            category={CATEGORY!}
            categoryId={CATEGORY_ID!}
            mapping="specific"
            term="on-call-logbook"
            strict="0"
            reactionsEnabled="1"
            emitMetadata="0"
            inputPosition="top"
            theme={resolvedTheme === "dark" ? "dark" : "light"}
            lang="en"
            loading="lazy"
          />
        </div>
      ) : (
        <p role="status" className="text-sm text-muted-foreground py-4">
          Loading on-call logbook...
        </p>
      )}
    </section>
  );
}
