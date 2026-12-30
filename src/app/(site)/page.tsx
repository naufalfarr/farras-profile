import { Hero } from "@/components/Hero";
import { FeaturedPostCard } from "@/components/FeaturedPostCard";
import { BlogPostsPreview } from "@/components/BlogPostPreview";
import { config } from "@/config";
import { profile } from "@/data/profile";
import { getPublishedPosts } from "@/lib/posts";
import Link from "next/link";
import type { Graph } from "schema-dts";
import urlJoin from "url-join";

const Page = async () => {
  const { posts } = await getPublishedPosts({ limit: 6 });

  const sameAs = profile.socialLinks
    .map((s) => s.href)
    .filter((href) => href.startsWith("http"));

  const jsonLd: Graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${config.baseUrl}/#person`,
        name: config.blog.fullName,
        alternateName: [profile.name, "naufalfarr"],
        url: config.baseUrl,
        image: profile.avatar
          ? urlJoin(config.baseUrl, profile.avatar)
          : undefined,
        jobTitle: "Software Engineer & Technology Analyst",
        knowsAbout: [
          "CIAM",
          "Deloitte",
          "Backend Engineering",
          "Software Engineering",
          "MTI",
          "Digital Identity",
          "Technology Analyst",
          "Tech",
          "UI"
        ],
        worksFor: {
          "@type": "Organization",
          name: "Deloitte Consulting",
        },
        alumniOf: [
          {
            "@type": "CollegeOrUniversity",
            name: "Universitas Indonesia",
          },
          {
            "@type": "CollegeOrUniversity",
            name: "Universitas Brawijaya",
          },
        ],
        sameAs,
      },
      {
        "@type": "WebSite",
        "@id": `${config.baseUrl}/#website`,
        url: config.baseUrl,
        name: config.blog.fullName,
        alternateName: profile.name,
        description: config.blog.metadata.description,
        keywords: "CIAM, Deloitte, Backend, Software, MTI, Engineer, Analyst, Tech",
        publisher: {
          "@id": `${config.baseUrl}/#person`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero />

      <section id="writing" className="py-14 sm:py-20">
        <div className="max-w-5xl mx-auto px-6 sm:px-8">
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
