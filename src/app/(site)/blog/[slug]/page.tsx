import { BlogPostContent } from "@/components/BlogPostContent";
import { GiscusComments } from "@/components/GiscusComments";
import { RelatedPosts } from "@/components/RelatedPosts";
import { config } from "@/config";
import { signOgImageUrl } from "@/lib/og-image";
import {
  getAllPublishedSlugs,
  getPostBySlug,
  getRelatedPosts,
} from "@/lib/posts";
import { notFound } from "next/navigation";
import type { BlogPosting, WithContext } from "schema-dts";
import urlJoin from "url-join";

export async function generateStaticParams() {
  const slugs = await getAllPublishedSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata(props: { params: Promise<Params> }) {
  const params = await props.params;
  const { slug } = params;

  const post = await getPostBySlug(slug);
  if (!post) {
    return {
      title: "Blog post not found",
    };
  }

  const { title, description, image, publishedAt, updatedAt } = post;
  const generatedOgImage = signOgImageUrl({ title, brand: config.blog.name });
  const ogImages = image ? [generatedOgImage, image] : [generatedOgImage];
  const canonicalPath = `/blog/${slug}`;

  return {
    title,
    description: description ?? undefined,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      url: canonicalPath,
      title,
      description: description ?? undefined,
      publishedTime: publishedAt,
      modifiedTime: updatedAt,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description ?? undefined,
      images: ogImages,
    },
  };
}

interface Params {
  slug: string;
}

const Page = async (props: { params: Promise<Params> }) => {
  const params = await props.params;
  const { slug } = params;

  const [post, related] = await Promise.all([
    getPostBySlug(slug),
    getRelatedPosts(slug, 3),
  ]);

  if (!post) {
    return notFound();
  }

  const { title, publishedAt, updatedAt, image, author } = post;

  const jsonLd: WithContext<BlogPosting> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    image: image ? urlJoin(config.baseUrl, image) : undefined,
    datePublished: publishedAt,
    dateModified: updatedAt,
    author: {
      "@type": "Person",
      name: config.blog.fullName,
      alternateName: author.name ?? undefined,
      url: config.baseUrl,
      image: author.image ? urlJoin(config.baseUrl, author.image) : undefined,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-[680px] mx-auto px-6 py-12 sm:py-16">
        <BlogPostContent post={post} />
        <RelatedPosts posts={related.posts} />
        <GiscusComments />
      </div>
    </>
  );
};

export default Page;
