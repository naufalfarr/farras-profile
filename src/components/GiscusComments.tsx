"use client";

import Giscus from "@giscus/react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

const REPO = process.env.NEXT_PUBLIC_GISCUS_REPO as
  | `${string}/${string}`
  | undefined;
const REPO_ID = process.env.NEXT_PUBLIC_GISCUS_REPO_ID;
const CATEGORY = process.env.NEXT_PUBLIC_GISCUS_CATEGORY;
const CATEGORY_ID = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID;

export function GiscusComments() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!REPO || !REPO_ID || !CATEGORY || !CATEGORY_ID) {
    return null;
  }

  return (
    <section
      aria-label="Comments"
      className="mt-14 pt-10 border-t border-rule w-full min-w-0"
    >
      <h2 className="font-display text-2xl sm:text-3xl text-ink mb-6">
        Discussion
      </h2>
      {mounted ? (
        <div className="w-full min-w-0">
          <Giscus
            id="giscus-comments"
            repo={REPO}
            repoId={REPO_ID}
            category={CATEGORY}
            categoryId={CATEGORY_ID}
            mapping="pathname"
            strict="0"
            reactionsEnabled="1"
            emitMetadata="0"
            inputPosition="bottom"
            theme={resolvedTheme === "dark" ? "dark" : "light"}
            lang="en"
            loading="eager"
          />
        </div>
      ) : (
        <p role="status" className="text-sm text-muted-foreground py-4">
          Loading discussion…
        </p>
      )}
    </section>
  );
}
