import type { PostSummary } from "@/lib/posts";
import Image from "next/image";
import Link from "next/link";
import type { FunctionComponent } from "react";

export const RelatedPosts: FunctionComponent<{
  posts: PostSummary[];
}> = ({ posts }) => {
  if (posts.length === 0) {
    return null;
  }

  return (
    <aside aria-label="Related articles" className="mt-14 pt-10 border-t border-rule">
      <h2 className="font-display text-2xl sm:text-3xl text-ink mb-6">
        Further reading
      </h2>

      <div className="divide-y divide-rule border-t border-rule">
        {posts.slice(0, 3).map((post) => (
          <article
            key={post.id}
            className="py-6 grid grid-cols-[minmax(0,1fr)_7rem] min-[420px]:grid-cols-[minmax(0,1fr)_8rem] sm:grid-cols-12 sm:grid-rows-[auto_1fr] gap-x-4 gap-y-1 sm:gap-x-6 sm:gap-y-0 items-start"
          >
            <div className="col-start-1 sm:col-span-8 min-w-0">
              <h3 className="font-display text-lg sm:text-xl leading-[1.24] sm:leading-[1.2] text-ink mb-1.5">
                <Link
                  href={`/blog/${post.slug}`}
                  className="no-underline hover:underline decoration-signal underline-offset-[0.18em]"
                >
                  {post.title}
                </Link>
              </h3>
              {post.description && (
                <p className="text-sm text-ink-2 leading-[1.55] line-clamp-2 sm:mb-2">
                  {post.description}
                </p>
              )}
            </div>

            <Link
              href={`/blog/${post.slug}`}
              className="col-start-2 row-start-1 sm:col-start-9 sm:col-span-4 sm:row-start-1 sm:row-span-2 block w-full aspect-[4/3] sm:aspect-[16/10] relative overflow-hidden rounded-md border border-rule bg-paper-2 self-start mt-0.5 sm:mt-0"
            >
              <Image
                src={post.image || "/images/placeholder.webp"}
                alt={post.title}
                fill
                sizes="(max-width: 419px) 112px, (max-width: 639px) 128px, 220px"
                className="object-cover"
              />
            </Link>

            <div className="col-span-2 sm:col-span-8 sm:col-start-1">
              <Link
                href={`/blog/${post.slug}`}
                className="inline-flex items-center min-h-[44px] text-sm font-medium text-ink underline decoration-signal underline-offset-[0.2em] hover:decoration-2"
              >
                Read article
              </Link>
            </div>
          </article>
        ))}
      </div>
    </aside>
  );
};
