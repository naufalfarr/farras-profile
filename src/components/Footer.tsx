"use client";

import { config } from "@/config";
import { profile } from "@/data/profile";
import { Github, Linkedin, Mail, Rss } from "lucide-react";
import Link from "next/link";
import { FunctionComponent } from "react";
import { DarkModeToggle } from "./DarkModeToggle";

const iconMap: Record<string, React.ReactNode> = {
  Github: <Github className="w-4 h-4" aria-hidden="true" />,
  Linkedin: <Linkedin className="w-4 h-4" aria-hidden="true" />,
  Mail: <Mail className="w-4 h-4" aria-hidden="true" />,
};

export const Footer: FunctionComponent = () => {
  return (
    <footer className="border-t border-rule mt-24 bg-paper">
      <div className="max-w-5xl mx-auto px-6 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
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
          <DarkModeToggle />
        </div>
      </div>
    </footer>
  );
};
