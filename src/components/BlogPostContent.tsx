import { config } from "@/config";
import { renderCaption } from "@/lib/caption";
import type { PostDetail } from "@/lib/posts";
import { ArticleShareMenu } from "@/components/ArticleShareMenu";
import { mdxComponents } from "@/components/MdxComponents";
import { MDXRemote } from "next-mdx-remote-client/rsc";
import Image from "next/image";
import Link from "next/link";
import remarkGfm from "remark-gfm";
import rehypePrettyCode, { type Options as PrettyCodeOptions } from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import { createHighlighter } from "shiki";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

const prettyCodeOptions: PrettyCodeOptions = {
  theme: {
    light: "github-light-high-contrast",
    dark: "github-dark-default",
  },
  keepBackground: false,
  getHighlighter: (options) =>
    createHighlighter({
      ...options,
      engine: createJavaScriptRegexEngine(),
    }),
};

export const BlogPostContent = ({ post }: { post: PostDetail }) => {
  const {
    slug,
    title,
    publishedAt,
    createdAt,
    content,
    tags,
    author,
    image,
    imageCaption,
    readingTime,
  } = post;
  const publishDate = new Date(publishedAt || createdAt);
  const shareUrl = new URL(`/blog/${slug}`, config.baseUrl).toString();

  return (
    <article>
      <div className="mb-6">
        <Link
          href="/blog"
          className="inline-flex items-center min-h-[44px] text-sm text-muted-foreground hover:text-ink underline decoration-signal underline-offset-[0.2em] hover:decoration-2"
        >
          All writing
        </Link>
      </div>

      <header className="pb-8 mb-8 border-b border-rule">
        <h1 className="font-display text-3xl sm:text-[2.75rem] leading-[1.12] tracking-[-0.02em] text-ink mb-5">
          {title}
        </h1>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-muted-foreground num">
            <span className="font-medium text-ink">
              {author?.name || config.blog.name}
            </span>
            <time dateTime={publishDate.toISOString()}>
              {Intl.DateTimeFormat("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              }).format(publishDate)}
            </time>
            {readingTime && <span>{readingTime}</span>}
          </div>

          <ArticleShareMenu title={title} url={shareUrl} />
        </div>
      </header>

      {image && (
        <figure className="mb-10">
          <div className="relative w-full aspect-[16/9] rounded-md border border-rule bg-paper-2 overflow-hidden">
            <Image
              src={image}
              alt={title}
              fill
              priority
              sizes="(max-width: 720px) 100vw, 680px"
              className="object-cover"
            />
          </div>
          {imageCaption && (
            <figcaption className="media-caption">
              {renderCaption(imageCaption)}
            </figcaption>
          )}
        </figure>
      )}

      <div className="editorial-prose">
        <div className="blog-content">
          <MDXRemote
            source={content}
            components={mdxComponents}
            options={{
              mdxOptions: {
                remarkPlugins: [remarkGfm],
                rehypePlugins: [
                  rehypeSlug,
                  [rehypePrettyCode, prettyCodeOptions],
                ],
              },
            }}
          />
        </div>
      </div>

      {tags.length > 0 && (
        <div className="mt-12 pt-8 border-t border-rule flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/blog?tag=${encodeURIComponent(tag.name)}`}
              className="inline-flex items-center min-h-[44px] px-3.5 rounded-md bg-paper-2 border border-rule-2 text-sm text-ink-2 hover:border-ink transition-colors"
            >
              {tag.name}
            </Link>
          ))}
        </div>
      )}
    </article>
  );
};
