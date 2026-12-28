"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from "react";
import { createPortal } from "react-dom";

export function ZoomableImage({
  src,
  alt = "",
  className,
  ...rest
}: ComponentPropsWithoutRef<"img">) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [mounted]);

  if (!src) return null;

  const openLightbox = () => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openLightbox}
        className="mdx-image-trigger"
        aria-label={alt ? `Enlarge image: ${alt}` : "Enlarge image"}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={className ? `mdx-image-img ${className}` : "mdx-image-img"}
          {...rest}
        />
        <span className="mdx-image-hint" aria-hidden="true">
          Click to enlarge
        </span>
      </button>

      {mounted &&
        createPortal(
          <dialog
            ref={dialogRef}
            className="mdx-lightbox"
            aria-label={alt || "Enlarged image"}
            {...({ closedby: "any" } as Record<string, string>)}
          >
            <div className="mdx-lightbox-header">
              {alt && <p className="mdx-lightbox-caption">{alt}</p>}
              <form method="dialog" className="mdx-lightbox-actions">
                <button
                  type="submit"
                  autoFocus
                  className="mdx-lightbox-close"
                  aria-label="Close enlarged image"
                >
                  Close
                </button>
              </form>
            </div>
            <div className="mdx-lightbox-stage">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={alt}
                className="mdx-lightbox-img"
              />
            </div>
          </dialog>,
          document.body
        )}
    </>
  );
}
