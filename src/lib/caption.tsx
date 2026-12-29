import Link from "next/link";
import type { ReactNode } from "react";

const SAFE_URL_RE = /^(https?:\/\/|\/(?!\/))/i;
const INLINE_TOKEN_RE = /\[([^\]]+)\]\(([^)\s]+)\)|\*([^*]+)\*/g;

function isSafeUrl(url: string): boolean {
  return SAFE_URL_RE.test(url.trim());
}

export function renderCaption(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  INLINE_TOKEN_RE.lastIndex = 0;

  while ((match = INLINE_TOKEN_RE.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const [, linkLabel, linkHref, italicText] = match;

    if (linkLabel && linkHref) {
      const href = linkHref.trim();
      if (isSafeUrl(href)) {
        if (href.startsWith("/")) {
          nodes.push(
            <Link key={`cap-${key++}`} href={href}>
              {linkLabel}
            </Link>
          );
        } else {
          nodes.push(
            <a
              key={`cap-${key++}`}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {linkLabel}
            </a>
          );
        }
      } else {
        nodes.push(linkLabel);
      }
    } else if (italicText) {
      nodes.push(<em key={`cap-${key++}`}>{italicText}</em>);
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export function stripCaptionMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .trim();
}
