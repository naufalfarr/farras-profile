import { BlogPostsPreview } from "@/components/BlogPostPreview";
import { BlogPostsPagination } from "@/components/BlogPostsPagination";
import { config } from "@/config";
import { signOgImageUrl } from "@/lib/og-image";
import { getPublishedPosts } from "@/lib/posts";
// import { getAllTags } from "@/lib/posts";
// import { cn } from "@/lib/utils";
import Link from "next/link";

export async function generateMetadata() {
  return {
    title: "Writing",
    description:
        "Thoughts and notes on software engineering, cyber security, AI tools, and whatever else is on my mind.",
    alternates: {
      canonical: "/blog",
    },
    openGraph: {
      title: "Writing | Naufal Farras Trikusuma",
      url: "/blog",
      description:
        "Thoughts and notes on software engineering, cyber security, AI tools, and whatever else is on my mind.",
      images: [
        signOgImageUrl({
          title: "Writing",
          brand: config.blog.name,
        }),
      ],
    },
  };
}

const Page = async (props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  const searchParams = await props.searchParams;
  const parsedPage = Number.parseInt(String(searchParams.page ?? "1"), 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const rawTag = searchParams.tag;
  const tag = typeof rawTag === "string" && rawTag.trim() ? rawTag.trim() : undefined;

  const result = await getPublishedPosts({
    limit: 6,
    page,
    tag,
  });
  // const tagsResult = await getAllTags();

  const posts = result.posts;

  return (
    <div className="max-w-5xl mx-auto px-6 sm:px-8 py-12 sm:py-16">
      <header className="pb-8 mb-10 border-b border-rule">
        <h1 className="font-display text-4xl sm:text-5xl text-ink mb-3">
          Writing
        </h1>
        <p className="text-base sm:text-[17px] text-ink-2 max-w-[60ch]">
            Thoughts and notes on software engineering, cyber security, AI tools, and whatever else is on my mind.
        </p>
      </header>

      {/* {tagsResult.tags.length > 0 && (
        <nav
          aria-label="Filter articles by topic"
          className="flex flex-wrap items-center gap-2 py-5 border-y border-rule mb-10"
        >
          <Link
            href="/blog"
            aria-current={!tag ? "page" : undefined}
            className={cn(
              "inline-flex items-center min-h-[44px] px-3.5 text-sm rounded-md border transition-colors",
              !tag
                ? "bg-signal text-signal-ink border-signal"
                : "bg-paper text-ink-2 border-rule-2 hover:border-ink hover:bg-paper-2"
            )}
          >
            All
          </Link>
          {tagsResult.tags.map((t) => {
            const active = tag === t.name;
            return (
              <Link
                key={t.id}
                href={active ? "/blog" : `/blog?tag=${encodeURIComponent(t.name)}`}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex items-center min-h-[44px] px-3.5 text-sm rounded-md border transition-colors",
                  active
                    ? "bg-signal text-signal-ink border-signal"
                    : "bg-paper text-ink-2 border-rule-2 hover:border-ink hover:bg-paper-2"
                )}
              >
                {t.name}
              </Link>
            );
          })}
        </nav>
      )} */}

      {posts.length > 0 ? (
        <>
          <BlogPostsPreview posts={posts} headingLevel="h2" />
          {result.pagination.totalPages > 1 && (
            <div className="mt-10 pt-8 border-t border-rule">
              <BlogPostsPagination
                pagination={result.pagination}
                basePath={
                  tag ? `/blog?tag=${encodeURIComponent(tag)}&page=` : "/blog?page="
                }
              />
            </div>
          )}
        </>
      ) : (
        <div className="rounded-md border border-rule bg-paper-2 text-center py-14 px-6">
          <p className="text-muted-foreground text-base mb-4">
            {tag
              ? `No articles found under ${tag}.`
              : "No articles published yet."}
          </p>
          {tag && (
            <Link
              href="/blog"
              className="inline-flex items-center min-h-[44px] text-sm font-medium text-ink underline decoration-signal underline-offset-[0.2em]"
            >
              Show all articles
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default Page;
