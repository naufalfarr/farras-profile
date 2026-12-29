"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

interface ArticleShareMenuProps {
  title: string;
  url: string;
}

type CopyState = "idle" | "copied" | "error";

interface ShareDestination {
  id: string;
  label: string;
  buildHref: (title: string, url: string) => string;
  icon: ReactNode;
}

const SHARE_DESTINATIONS: ShareDestination[] = [
  {
    id: "facebook",
    label: "Share on Facebook",
    buildHref: (_title, url) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.6c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V21h3.3Z" />
      </svg>
    ),
  },
  {
    id: "linkedin",
    label: "Share on LinkedIn",
    buildHref: (_title, url) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M5.2 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3.6 9h3.2v11.5H3.6V9Zm5.5 0h3.1v1.6h.1c.4-.8 1.5-1.9 3.2-1.9 3.4 0 4 2.2 4 5.1v6.7h-3.2v-5.9c0-1.4 0-3.2-2-3.2s-2.3 1.5-2.3 3.1v6H9.1V9Z" />
      </svg>
    ),
  },
  {
    id: "threads",
    label: "Share on Threads",
    buildHref: (title, url) =>
      `https://www.threads.net/intent/post?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M19 12a7 7 0 1 0-2.6 5.5" />
        <path d="M15.3 11.4c0-2.4-1.5-3.9-3.6-3.9-1.7 0-2.9.8-3.4 2.1" />
        <path d="M15.3 11.4c.1 2.8-.9 4.7-3.4 4.7-1.7 0-2.9-1-2.9-2.4 0-1.5 1.3-2.5 3.3-2.5 1.2 0 2.3.2 3.1.6 1.5.7 2.8 1.8 2.8 3.6 0 2.8-2.4 5.1-6.2 5.1-4.8 0-8-3.3-8-8.5s3.2-8.5 8-8.5c3.5 0 6.2 1.7 7.3 4.6" />
      </svg>
    ),
  },
  {
    id: "x",
    label: "Share on X",
    buildHref: (title, url) =>
      `https://x.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M18.2 3H21l-6.1 7 7.2 11h-5.6l-4.4-6.3L6.6 21H3.8l6.5-7.5L3.4 3h5.7l4 5.7L18.2 3Zm-1 16.3h1.6L8.2 4.6H6.5l10.7 14.7Z" />
      </svg>
    ),
  },
  {
    id: "whatsapp",
    label: "Share on WhatsApp",
    buildHref: (title, url) =>
      `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3 3l-4.5 1.5Z" />
        <path d="M9.6 8.9c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.2 2.4.9 2.9.7 3.4.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.4l-1.9-.9c-.3-.1-.5-.2-.7.1l-.9 1.1c-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.4.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.8-2.1Z" />
      </svg>
    ),
  },
];

function getMenuItems(listEl: HTMLElement | null): HTMLElement[] {
  if (!listEl) return [];
  return Array.from(
    listEl.querySelectorAll<HTMLElement>("button:not(:disabled), a[href]")
  );
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy.
    }
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function ArticleShareMenu({ title, url }: ArticleShareMenuProps) {
  const rawId = useId();
  const safeId = rawId.replace(/:/g, "");
  const triggerId = `share-trigger-${safeId}`;
  const menuId = `share-menu-${safeId}`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const enterOnOpenRef = useRef(false);
  const pointerDownTriggerRef = useRef(false);
  const resetTimerRef = useRef<number | null>(null);

  const [shareUrl, setShareUrl] = useState(url);
  const [isOpen, setIsOpen] = useState(false);
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const [supportsPopover, setSupportsPopover] = useState(true);

  useEffect(() => {
    const cleanUrl = `${window.location.origin}${window.location.pathname}`;
    if (cleanUrl) {
      setShareUrl(cleanUrl);
    }

    const hasPopover = Object.hasOwn(HTMLElement.prototype, "popover");
    setSupportsPopover(hasPopover);

    if (
      typeof ToggleEvent !== "undefined" &&
      !("source" in ToggleEvent.prototype) &&
      typeof CSS !== "undefined" &&
      CSS.supports("anchor-name: --a")
    ) {
      const anchorName = `--share-anchor-${safeId}`;
      triggerRef.current?.style.setProperty("anchor-name", anchorName);
      popoverRef.current?.style.setProperty("position-anchor", anchorName);
    }

    const listEl = listRef.current;
    if (listEl && !("focusGroup" in HTMLElement.prototype)) {
      listEl.setAttribute("role", "menu");
      getMenuItems(listEl).forEach((item) => {
        if (!item.getAttribute("role")) {
          item.setAttribute("role", "menuitem");
        }
      });
    }

    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, [safeId]);

  const positionFallback = useCallback(() => {
    const popover = popoverRef.current;
    const trigger = triggerRef.current;
    if (!popover || !trigger) return;
    if (typeof CSS !== "undefined" && CSS.supports("position-area: block-end")) {
      return;
    }

    const rect = trigger.getBoundingClientRect();
    const menuWidth = popover.offsetWidth || 220;
    const menuHeight = popover.offsetHeight || 296;
    const gap = 8;
    const margin = 12;

    let left = rect.right - menuWidth;
    if (left < margin) {
      left = Math.min(rect.left, window.innerWidth - menuWidth - margin);
    }
    left = Math.max(margin, Math.min(left, window.innerWidth - menuWidth - margin));

    let top = rect.bottom + gap;
    if (top + menuHeight > window.innerHeight - margin && rect.top - gap - menuHeight >= margin) {
      top = rect.top - gap - menuHeight;
    }

    popover.style.left = `${Math.round(left)}px`;
    popover.style.top = `${Math.round(top)}px`;
  }, []);

  const closeMenu = useCallback(
    (restoreFocus = false) => {
      const popover = popoverRef.current;
      if (!popover) return;

      if (supportsPopover && typeof popover.hidePopover === "function") {
        if (popover.matches(":popover-open")) {
          popover.hidePopover();
        }
      } else {
        setIsOpen(false);
      }

      if (restoreFocus) {
        triggerRef.current?.focus({ preventScroll: true });
      }
    },
    [supportsPopover]
  );

  const openMenu = useCallback(
    (enterFirstItem: boolean) => {
      const popover = popoverRef.current;
      const trigger = triggerRef.current;
      if (!popover || !trigger) return;

      enterOnOpenRef.current = enterFirstItem;

      if (supportsPopover && typeof popover.showPopover === "function") {
        if (!popover.matches(":popover-open")) {
          try {
            (
              popover as HTMLDivElement & {
                showPopover: (opts?: { source?: HTMLElement }) => void;
              }
            ).showPopover({ source: trigger });
          } catch {
            popover.showPopover();
          }
        } else if (enterFirstItem) {
          getMenuItems(listRef.current)[0]?.focus({ preventScroll: true });
        }
      } else {
        setIsOpen(true);
        requestAnimationFrame(() => {
          positionFallback();
          if (enterFirstItem) {
            getMenuItems(listRef.current)[0]?.focus({ preventScroll: true });
          }
        });
      }
    },
    [positionFallback, supportsPopover]
  );

  useEffect(() => {
    const popover = popoverRef.current;
    if (!popover || !supportsPopover) return;

    const handleToggle = (event: Event) => {
      const toggleEvent = event as ToggleEvent;
      const opened = toggleEvent.newState === "open";
      setIsOpen(opened);

      if (opened) {
        positionFallback();
        if (enterOnOpenRef.current) {
          enterOnOpenRef.current = false;
          getMenuItems(listRef.current)[0]?.focus({ preventScroll: true });
        } else {
          triggerRef.current?.focus({ preventScroll: true });
        }
      } else {
        enterOnOpenRef.current = false;
      }
    };

    popover.addEventListener("toggle", handleToggle);
    return () => popover.removeEventListener("toggle", handleToggle);
  }, [positionFallback, supportsPopover]);

  useEffect(() => {
    if (!isOpen) return;

    const onResizeOrScroll = () => positionFallback();
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
        !popoverRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        closeMenu(false);
      }
    };

    const onPointerDownOutside = (event: PointerEvent) => {
      if (supportsPopover) return;
      const target = event.target as Node | null;
      if (
        target &&
        !popoverRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        closeMenu(false);
      }
    };

    window.addEventListener("resize", onResizeOrScroll);
    window.addEventListener("scroll", onResizeOrScroll, true);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("pointerdown", onPointerDownOutside);

    return () => {
      window.removeEventListener("resize", onResizeOrScroll);
      window.removeEventListener("scroll", onResizeOrScroll, true);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("pointerdown", onPointerDownOutside);
    };
  }, [closeMenu, isOpen, positionFallback, supportsPopover]);

  const handleTriggerPointerDown = () => {
    pointerDownTriggerRef.current = true;
  };

  const handleTriggerClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    const fromPointer = pointerDownTriggerRef.current || event.detail > 0;
    pointerDownTriggerRef.current = false;
    enterOnOpenRef.current = !fromPointer;

    const hasInvokerCommands =
      "commandForElement" in HTMLButtonElement.prototype;
    if (supportsPopover && hasInvokerCommands) {
      return;
    }

    if (isOpen) {
      closeMenu(false);
    } else {
      openMenu(!fromPointer);
    }
  };

  const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openMenu(true);
    } else if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      closeMenu(true);
    }
  };

  const handleListKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
      return;
    }

    if (event.key === "Tab") {
      closeMenu(false);
      return;
    }

    if (
      !("focusGroup" in HTMLElement.prototype) &&
      ["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)
    ) {
      const items = getMenuItems(listRef.current);
      if (items.length === 0) return;

      const current = items.indexOf(document.activeElement as HTMLElement);
      let nextIndex = 0;

      if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = items.length - 1;
      } else if (current < 0) {
        nextIndex = event.key === "ArrowUp" ? items.length - 1 : 0;
      } else {
        nextIndex =
          (current + (event.key === "ArrowUp" ? -1 : 1) + items.length) %
          items.length;
      }

      event.preventDefault();
      items[nextIndex].focus({ preventScroll: true });
    }
  };

  const handleItemPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover)").matches &&
      document.activeElement !== event.currentTarget
    ) {
      event.currentTarget.focus({ preventScroll: true });
    }
  };

  const handleCopyLink = async () => {
    const ok = await copyTextToClipboard(shareUrl);
    setCopyState(ok ? "copied" : "error");
    closeMenu(true);

    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setCopyState("idle");
      resetTimerRef.current = null;
    }, 2400);
  };

  return (
    <div className="share-menu">
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className="share-menu-trigger"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={
          copyState === "copied"
            ? "Article link copied"
            : copyState === "error"
              ? "Could not copy article link"
              : "Share article"
        }
        onPointerDown={handleTriggerPointerDown}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        {...({
          commandfor: menuId,
          command: "toggle-popover",
        } as Record<string, string>)}
      >
        {copyState === "copied" ? (
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M12 3v12" />
            <path d="m7.5 7.5 4.5-4.5 4.5 4.5" />
            <path d="M5 13.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5.5" />
          </svg>
        )}
        <span>
          {copyState === "copied"
            ? "Copied"
            : copyState === "error"
              ? "Copy failed"
              : "Share"}
        </span>
      </button>

      <div
        ref={popoverRef}
        id={menuId}
        popover={supportsPopover ? "auto" : undefined}
        hidden={!supportsPopover && !isOpen}
        className={
          !supportsPopover && isOpen
            ? "share-menu-popover is-open-fallback"
            : "share-menu-popover"
        }
      >
        <div
          ref={listRef}
          className="share-menu-list"
          aria-labelledby={triggerId}
          onKeyDown={handleListKeyDown}
          {...({ focusgroup: "menu nomemory" } as Record<string, string>)}
        >
          <button
            type="button"
            className="share-menu-item share-menu-item-primary"
            onClick={handleCopyLink}
            onPointerMove={handleItemPointerMove}
          >
            <span className="share-menu-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            </span>
            <span>Copy link</span>
          </button>

          <hr aria-hidden="true" className="share-menu-divider" />

          {SHARE_DESTINATIONS.map((dest) => (
            <a
              key={dest.id}
              href={dest.buildHref(title, shareUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="share-menu-item"
              onClick={() => closeMenu(false)}
              onPointerMove={handleItemPointerMove}
            >
              <span className="share-menu-icon" aria-hidden="true">
                {dest.icon}
              </span>
              <span>{dest.label}</span>
            </a>
          ))}
        </div>
      </div>

      <span className="visually-hidden" role="status" aria-live="polite">
        {copyState === "copied"
          ? "Article link copied to clipboard."
          : copyState === "error"
            ? "Could not copy article link."
            : ""}
      </span>
    </div>
  );
}
