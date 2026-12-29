"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import { renderCaption, stripCaptionMarkdown } from "@/lib/caption";

export interface ZoomableImageProps extends ComponentPropsWithoutRef<"img"> {
  captionText?: string;
  hideHint?: boolean;
}

export function ZoomableImage({
  src,
  alt = "",
  title,
  captionText,
  hideHint = false,
  className,
  ...rest
}: ZoomableImageProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const inlineImgRef = useRef<HTMLImageElement>(null);
  const lightboxImgRef = useRef<HTMLImageElement>(null);
  const [mounted, setMounted] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(false);
  const [dimensions, setDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);

  const syncDimensions = (img: HTMLImageElement | null) => {
    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      setDimensions((prev) =>
        prev &&
        prev.width === img.naturalWidth &&
        prev.height === img.naturalHeight
          ? prev
          : { width: img.naturalWidth, height: img.naturalHeight }
      );
    }
  };

  useEffect(() => {
    setMounted(true);
    if (inlineImgRef.current?.complete) {
      syncDimensions(inlineImgRef.current);
    }

    const mq = window.matchMedia("(max-width: 640px)");
    const updateViewport = () => setIsCompactViewport(mq.matches);
    updateViewport();
    mq.addEventListener("change", updateViewport);
    return () => mq.removeEventListener("change", updateViewport);
  }, [src]);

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
    if (!dialog || dialog.open) return;

    const imgEl = inlineImgRef.current ?? lightboxImgRef.current;
    const width = imgEl?.naturalWidth || dimensions?.width || 0;
    const height = imgEl?.naturalHeight || dimensions?.height || 0;
    if (width > 0 && height > 0) {
      setDimensions({ width, height });
    }

    const compact = window.matchMedia("(max-width: 640px)").matches;
    setIsCompactViewport(compact);
    setZoomed(compact && width >= 800);
    dialog.showModal();
    requestAnimationFrame(() => {
      stageRef.current?.scrollTo({ left: 0, top: 0 });
    });
  };

  const canZoom =
    !dimensions || dimensions.width > (isCompactViewport ? 360 : 680);

  const toggleZoom = () => {
    if (!canZoom) return;
    setZoomed((prev) => !prev);
    requestAnimationFrame(() => {
      stageRef.current?.scrollTo({ left: 0, top: 0 });
    });
  };

  const aspect =
    dimensions && dimensions.height > 0
      ? dimensions.width / dimensions.height
      : 1.6;
  const mobileZoomTarget = aspect >= 2.2 ? 1100 : 920;
  const zoomWidth = isCompactViewport
    ? dimensions
      ? Math.min(dimensions.width, mobileZoomTarget)
      : mobileZoomTarget
    : dimensions
      ? Math.min(dimensions.width, 1840)
      : 1440;
  const zoomedStyle = zoomed
    ? ({ "--zoom-w": `${zoomWidth}px` } as CSSProperties)
    : undefined;

  const trimmedTitle = typeof title === "string" ? title.trim() : "";
  const hasInlineCaption = Boolean(trimmedTitle);
  const lightboxLabel =
    captionText || (trimmedTitle ? stripCaptionMarkdown(trimmedTitle) : alt);

  const trigger = (
    <button
      type="button"
      onClick={openLightbox}
      className="mdx-image-trigger"
      aria-label={
        lightboxLabel ? `Enlarge image: ${lightboxLabel}` : "Enlarge image"
      }
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={inlineImgRef}
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={(e) => syncDimensions(e.currentTarget)}
        className={className ? `mdx-image-img ${className}` : "mdx-image-img"}
        {...rest}
      />
      {!hideHint && !hasInlineCaption && (
        <span className="mdx-image-hint" aria-hidden="true">
          Tap or click to enlarge
        </span>
      )}
    </button>
  );

  return (
    <>
      {hasInlineCaption ? (
        <span className="mdx-image-wrap">
          {trigger}
          <span className="media-caption">{renderCaption(trimmedTitle)}</span>
        </span>
      ) : (
        trigger
      )}

      {mounted &&
        createPortal(
          <dialog
            ref={dialogRef}
            className="mdx-lightbox"
            aria-label={lightboxLabel || "Enlarged image"}
            onClose={() => setZoomed(false)}
            {...({ closedby: "any" } as Record<string, string>)}
          >
            <div className="mdx-lightbox-header">
              {lightboxLabel && (
                <p className="mdx-lightbox-caption">{lightboxLabel}</p>
              )}
              <div className="mdx-lightbox-controls">
                {canZoom && (
                  <button
                    type="button"
                    onClick={toggleZoom}
                    aria-pressed={zoomed}
                    className="mdx-lightbox-btn"
                  >
                    {zoomed ? "Fit" : "Zoom"}
                  </button>
                )}
                <form method="dialog">
                  <button
                    type="submit"
                    autoFocus
                    className="mdx-lightbox-btn mdx-lightbox-close"
                    aria-label="Close enlarged image"
                  >
                    Close
                  </button>
                </form>
              </div>
            </div>
            <div
              ref={stageRef}
              className={
                zoomed
                  ? "mdx-lightbox-stage is-zoomed"
                  : "mdx-lightbox-stage"
              }
            >
              {canZoom ? (
                <button
                  type="button"
                  onClick={toggleZoom}
                  className="mdx-lightbox-canvas"
                  aria-label={
                    zoomed ? "Fit image to screen" : "Zoom in on image"
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    ref={lightboxImgRef}
                    src={src}
                    alt={alt}
                    className="mdx-lightbox-img"
                    style={zoomedStyle}
                    onLoad={(e) => syncDimensions(e.currentTarget)}
                  />
                </button>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  ref={lightboxImgRef}
                  src={src}
                  alt={alt}
                  className="mdx-lightbox-img"
                  onLoad={(e) => syncDimensions(e.currentTarget)}
                />
              )}
            </div>
          </dialog>,
          document.body
        )}
    </>
  );
}
