"use client";

import { config } from "@/config";
import { navigationItems } from "@/data/navigation";
import { profile } from "@/data/profile";
import { Github, Layers, Linkedin, Mail, Rss } from "lucide-react";
import Link from "next/link";
import { FunctionComponent } from "react";
import { BrandMark } from "./BrandMark";
import { DarkModeToggle } from "./DarkModeToggle";
import { useAudit } from "./audit/AuditContext";

const iconMap: Record<string, React.ReactNode> = {
  Github: <Github className="w-4 h-4" aria-hidden="true" />,
  Linkedin: <Linkedin className="w-4 h-4" aria-hidden="true" />,
  Mail: <Mail className="w-4 h-4" aria-hidden="true" />,
};

export const Footer: FunctionComponent = () => {
  const { hydrated, isAllResolved, state, toggleArchMode } = useAudit();

  return (
    <footer className="border-t border-rule mt-24 bg-paper">
      <div className="max-w-5xl mx-auto px-6 sm:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-8 border-b border-rule">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-3 min-h-[44px] font-display text-2xl text-ink tracking-tight"
            >
              <BrandMark className="w-7 h-7" />
              <span>{config.blog.name}</span>
            </Link>
            <p className="text-sm text-muted-foreground mt-1">
              {profile.location}
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="min-h-[44px] inline-flex items-center text-sm text-ink-2 hover:text-ink no-underline hover:underline decoration-signal underline-offset-[0.2em] transition-colors whitespace-nowrap"
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {config.blog.copyright}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {profile.socialLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                rel={link.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                aria-label={link.name}
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-transparent text-muted-foreground hover:text-ink hover:border-rule-2 hover:bg-paper-2 transition-colors"
              >
                {iconMap[link.icon] || <Mail className="w-4 h-4" aria-hidden="true" />}
              </a>
            ))}
            <Link
              href="/rss"
              aria-label="RSS Feed"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-transparent text-muted-foreground hover:text-ink hover:border-rule-2 hover:bg-paper-2 transition-colors"
            >
              <Rss className="w-4 h-4" aria-hidden="true" />
            </Link>
            {hydrated && isAllResolved && (
              <button
                type="button"
                role="switch"
                aria-checked={state.archModeEnabled}
                onClick={toggleArchMode}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-md border px-3 font-mono text-xs transition-colors ${
                  state.archModeEnabled
                    ? "border-signal bg-paper-2 text-signal"
                    : "border-rule text-muted-foreground hover:text-ink hover:border-rule-2 hover:bg-paper-2"
                }`}
              >
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Arch mode: {state.archModeEnabled ? "ON" : "OFF"}</span>
              </button>
            )}
            <DarkModeToggle />
          </div>
        </div>
      </div>
    </footer>
  );
};
