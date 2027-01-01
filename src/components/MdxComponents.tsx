import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { renderCaption, stripCaptionMarkdown } from "@/lib/caption";
import { cn } from "@/lib/utils";
import { ZoomableImage } from "@/components/ZoomableImage";

interface CalloutProps {
  type?: "note" | "tip" | "warning";
  title?: string;
  children: ReactNode;
}

export function Callout({ type = "note", title, children }: CalloutProps) {
  const toneClass =
    type === "warning"
      ? "border-destructive/75 bg-paper-2"
      : type === "tip"
        ? "border-signal bg-paper-2"
        : "border-rule-2 bg-paper-2";

  const defaultLabel =
    type === "warning" ? "Warning" : type === "tip" ? "Tip" : "Note";

  return (
    <aside
      className={cn(
        "my-7 rounded-md border px-5 py-4 text-[0.95rem] leading-[1.65] font-sans text-ink-2",
        toneClass
      )}
    >
      <p className="font-semibold text-ink mb-1.5">{title || defaultLabel}</p>
      <div className="[&>p:last-child]:mb-0">{children}</div>
    </aside>
  );
}

interface YouTubeProps {
  id: string;
  title?: string;
}

export function YouTube({ id, title = "Embedded YouTube video" }: YouTubeProps) {
  const cleanId = id.trim();
  if (!cleanId) return null;

  return (
    <div className="my-8 overflow-hidden rounded-md border border-rule bg-paper-2 aspect-video">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(cleanId)}`}
        title={title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="w-full h-full border-0"
      />
    </div>
  );
}

interface FigureProps {
  src: string;
  alt?: string;
  caption?: string;
  size?: "default" | "compact";
  zoomable?: boolean;
  children?: ReactNode;
}

export function Figure({
  src,
  alt = "",
  caption,
  size = "default",
  zoomable = true,
  children,
}: FigureProps) {
  if (!src) return null;

  const trimmedCaption = caption?.trim() || "";
  const hasCaption = Boolean(trimmedCaption || children);
  const plainCaption = trimmedCaption
    ? stripCaptionMarkdown(trimmedCaption)
    : alt;

  return (
    <figure
      className={
        size === "compact" ? "mdx-figure mdx-figure--compact" : "mdx-figure"
      }
    >
      {zoomable ? (
        <ZoomableImage
          src={src}
          alt={alt}
          captionText={plainCaption}
          hideHint={hasCaption}
        />
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={src} alt={alt} loading="lazy" className="mdx-image-img" />
      )}
      {hasCaption && (
        <figcaption className="media-caption">
          {children ?? renderCaption(trimmedCaption)}
        </figcaption>
      )}
    </figure>
  );
}

export const mdxComponents = {
  Callout,
  Figure,
  YouTube,
  h1: (props: ComponentPropsWithoutRef<"h2">) => <h2 {...props} />,
  a: ({ href = "", children, ...rest }: ComponentPropsWithoutRef<"a">) => {
    const isInternal = href.startsWith("/") || href.startsWith("#");
    if (isInternal) {
      return (
        <Link href={href} {...rest}>
          {children}
        </Link>
      );
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    );
  },
  img: (props: ComponentPropsWithoutRef<"img">) => <ZoomableImage {...props} />,
};
