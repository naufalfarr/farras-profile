import { cn } from "@/lib/utils";
import type { PostSummary } from "@/lib/posts";
import { formatDate } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import { FunctionComponent } from "react";

export const BlogPostPreview: FunctionComponent<{
  post: PostSummary;
  headingLevel?: "h2" | "h3";
}> = ({ post, headingLevel = "h3" }) => {
  const publishDate = post.publishedAt || post.updatedAt;
  const Heading = headingLevel;

  return (
    <article className="py-8 first:pt-0 grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-8 items-start">
      <div className="sm:col-span-8 md:col-span-9 min-w-0">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground num mb-2">
          <time dateTime={new Date(publishDate).toISOString()}>
            {formatDate(publishDate, "MMM d, yyyy")}
          </time>
          {post.readingTime && <span>{post.readingTime}</span>}
        </div>

        <Heading className="font-display text-xl sm:text-2xl leading-[1.22] text-ink mb-2">
          <Link
            href={`/blog/${post.slug}`}
            className="no-underline hover:underline decoration-signal underline-offset-[0.18em]"
          >
            {post.title}
          </Link>
        </Heading>

        {post.description && (
          <p className="text-[15px] sm:text-base text-ink-2 leading-[1.6] line-clamp-2 mb-4">
            {post.description}
          </p>
        )}

        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Link
                key={tag.id}
                href={`/blog?tag=${encodeURIComponent(tag.name)}`}
                className="inline-flex items-center min-h-[44px] sm:min-h-[34px] px-2.5 rounded-md bg-paper-2 border border-rule-2 text-xs text-ink-2 hover:border-ink transition-colors"
              >
                {tag.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      <Link
        href={`/blog/${post.slug}`}
        className="sm:col-span-4 md:col-span-3 block w-full aspect-[16/10] relative overflow-hidden rounded-md border border-rule bg-paper-2"
      >
        <Image
          alt={post.title}
          className="object-cover"
          src={post.image || "/images/placeholder.webp"}
          fill
          sizes="(max-width: 640px) 100vw, 25vw"
        />
      </Link>
    </article>
  );
};

export const BlogPostsPreview: FunctionComponent<{
  posts: PostSummary[];
  headingLevel?: "h2" | "h3";
  className?: string;
}> = ({ posts, headingLevel = "h3", className }) => {
  return (
    <div className={cn("divide-y divide-rule", className)}>
      {posts.map((post) => (
        <BlogPostPreview
          key={post.id}
          post={post}
          headingLevel={headingLevel}
        />
      ))}
    </div>
  );
};
