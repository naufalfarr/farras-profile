import { Hero } from "@/components/Hero";
import { HomeAuditCallout } from "@/components/audit/HomeAuditCallout";
import { ArchAnnotation } from "@/components/audit/ArchAnnotation";
import { FeaturedPostCard } from "@/components/FeaturedPostCard";
import { BlogPostsPreview } from "@/components/BlogPostPreview";
import { getPublishedPosts } from "@/lib/posts";
import Link from "next/link";

const Page = async () => {
  const { posts } = await getPublishedPosts({ limit: 6 });

  return (
    <>
      <Hero />

      <HomeAuditCallout />

      <section id="writing" className="py-14 sm:py-20">
        <div className="max-w-5xl mx-auto px-6 sm:px-8">
          <ArchAnnotation
            label="src/lib/posts.ts"
            detail="Keystatic MDX index rendered at build/request time"
            className="mb-4"
          />
          <div className="flex items-baseline justify-between gap-4 pb-6 mb-10 border-b border-rule">
            <h2 className="font-display text-3xl sm:text-4xl text-ink">
              Latest writing
            </h2>

            <Link
              href="/blog"
              className="min-h-[44px] inline-flex items-center text-sm font-medium text-ink underline decoration-signal underline-offset-[0.2em] hover:decoration-2 whitespace-nowrap"
            >
              All articles
            </Link>
          </div>

          {posts.length > 0 ? (
            <div>
              <FeaturedPostCard post={posts[0]} />

              {posts.length > 1 && (
                <BlogPostsPreview
                  posts={posts.slice(1)}
                  headingLevel="h3"
                  className="mt-8"
                />
              )}
            </div>
          ) : (
            <div className="rounded-md border border-rule bg-paper-2 text-center py-14 px-6">
              <p className="text-muted-foreground text-base">
                No articles published yet.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default Page;
