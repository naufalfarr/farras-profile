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
    <article className="py-7 sm:py-8 first:pt-0 grid grid-cols-[minmax(0,1fr)_7rem] min-[420px]:grid-cols-[minmax(0,1fr)_8rem] sm:grid-cols-12 sm:grid-rows-[auto_auto_1fr] gap-x-4 gap-y-2 sm:gap-x-8 sm:gap-y-0 items-start">
      <div className="col-span-2 sm:col-span-8 md:col-span-9 flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1 text-xs sm:text-sm text-muted-foreground num sm:mb-2">
        <time dateTime={new Date(publishDate).toISOString()}>
          {formatDate(publishDate, "MMM d, yyyy")}
        </time>
        {post.readingTime && <span>{post.readingTime}</span>}
      </div>

      <div className="col-start-1 sm:col-span-8 md:col-span-9 min-w-0">
        <Heading className="font-display text-lg sm:text-2xl leading-[1.24] sm:leading-[1.22] text-ink mb-1.5 sm:mb-2">
          <Link
            href={`/blog/${post.slug}`}
            className="no-underline hover:underline decoration-signal underline-offset-[0.18em]"
          >
            {post.title}
          </Link>
        </Heading>

        {post.description && (
          <p className="text-sm sm:text-base text-ink-2 leading-[1.55] sm:leading-[1.6] line-clamp-2 sm:mb-4">
            {post.description}
          </p>
        )}
      </div>

      <Link
        href={`/blog/${post.slug}`}
        className="col-start-2 row-start-2 sm:col-start-9 md:col-start-10 sm:col-span-4 md:col-span-3 sm:row-start-1 sm:row-span-3 block w-full aspect-[4/3] sm:aspect-[16/10] relative overflow-hidden rounded-md border border-rule bg-paper-2 self-start mt-0.5 sm:mt-0"
      >
        <Image
          alt={post.title}
          className="object-cover"
          src={post.image || "/images/placeholder.webp"}
          fill
          sizes="(max-width: 419px) 112px, (max-width: 639px) 128px, 25vw"
        />
      </Link>

      {post.tags.length > 0 && (
        <div className="col-span-2 sm:col-span-8 md:col-span-9 sm:col-start-1 flex flex-wrap gap-2 mt-1.5 sm:mt-0">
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
