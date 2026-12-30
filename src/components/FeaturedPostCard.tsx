import type { PostSummary } from "@/lib/posts";
import { formatDate } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import { FunctionComponent } from "react";

export const FeaturedPostCard: FunctionComponent<{
  post: PostSummary;
}> = ({ post }) => {
  const publishDate = post.publishedAt || post.updatedAt;

  return (
    <article className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start pb-10 border-b border-rule">
      <Link
        href={`/blog/${post.slug}`}
        className="md:col-span-5 block w-full aspect-[16/10] relative overflow-hidden rounded-md border border-rule bg-paper-2"
      >
        <Image
          alt={post.title}
          src={post.image || "/images/placeholder.webp"}
          fill
          priority
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 42vw"
        />
      </Link>

      <div className="md:col-span-7 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1 text-xs sm:text-sm text-muted-foreground num mb-2">
            <time dateTime={new Date(publishDate).toISOString()}>
              {formatDate(publishDate, "MMM d, yyyy")}
            </time>
            {post.readingTime && <span>{post.readingTime}</span>}
          </div>

          <h3 className="font-display text-2xl sm:text-3xl leading-[1.18] text-ink mb-3">
            <Link
              href={`/blog/${post.slug}`}
              className="no-underline hover:underline decoration-signal underline-offset-[0.18em]"
            >
              {post.title}
            </Link>
          </h3>

          {post.description && (
            <p className="text-base text-ink-2 leading-[1.65] line-clamp-3 mb-5">
              {post.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Link
                key={tag.id}
                href={`/blog?tag=${encodeURIComponent(tag.name)}`}
                className="inline-flex items-center min-h-[44px] sm:min-h-[34px] px-3 rounded-md bg-paper-2 border border-rule-2 text-xs text-ink-2 hover:border-ink transition-colors"
              >
                {tag.name}
              </Link>
            ))}
          </div>

          <Link
            href={`/blog/${post.slug}`}
            className="inline-flex items-center min-h-[44px] text-sm font-medium text-ink underline decoration-signal underline-offset-[0.2em] hover:decoration-2"
          >
            Read article
          </Link>
        </div>
      </div>
    </article>
  );
};
