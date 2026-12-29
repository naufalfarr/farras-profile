import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "../../keystatic.config";
import { profile } from "@/data/profile";

export interface TagItem {
  id: string;
  name: string;
}

export interface PostSummary {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  image: string | null;
  imageCaption: string | null;
  status: "draft" | "published";
  publishedAt: string;
  updatedAt: string;
  createdAt: string;
  tags: TagItem[];
  readingTime: string | null;
  author: {
    name: string;
    image: string | null;
  };
}

export interface PostDetail extends PostSummary {
  content: string;
}

export interface PaginationMeta {
  page: number;
  limit: number | "all";
  totalPages: number;
  totalPosts: number;
  nextPage: number | null;
  prevPage: number | null;
}

const reader = createReader(process.cwd(), keystaticConfig);

/**
 * Estimates reading time from full MDX body at ~200 words per minute.
 */
export function estimateReadingTimeFromMdx(mdxContent?: string | null): string | null {
  if (!mdxContent) return null;
  const plain = mdxContent
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_~\-]/g, " ")
    .trim();
  if (!plain) return null;
  const wordCount = plain.split(/\s+/).filter(Boolean).length;
  if (wordCount === 0) return null;
  const minutes = Math.max(1, Math.ceil(wordCount / 200));
  return `${minutes} min read`;
}

function normalizeDate(value?: string | null): string {
  if (!value) return new Date().toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

async function loadAllPublishedPosts(): Promise<PostDetail[]> {
  const entries = await reader.collections.posts.all();

  const published = await Promise.all(
    entries
      .filter((item) => item.entry.status === "published")
      .map(async ({ slug, entry }) => {
        const mdx = await entry.content();
        const publishedAt = normalizeDate(entry.publishedAt);
        const updatedAt = normalizeDate(entry.updatedAt || entry.publishedAt);
        const tags: TagItem[] = (entry.tags || [])
          .map((name) => name.trim())
          .filter(Boolean)
          .map((name) => ({
            id: name.toLowerCase(),
            name,
          }));

        return {
          id: slug,
          slug,
          title: entry.title,
          description: entry.description?.trim() || null,
          image: entry.coverImage || null,
          imageCaption: entry.coverImageCaption?.trim() || null,
          status: entry.status,
          publishedAt,
          updatedAt,
          createdAt: publishedAt,
          tags,
          readingTime: estimateReadingTimeFromMdx(mdx),
          author: {
            name: profile.name,
            image: profile.avatar ?? null,
          },
          content: mdx,
        } satisfies PostDetail;
      })
  );

  return published.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export async function getPublishedPosts(options?: {
  page?: number;
  limit?: number | "all";
  tag?: string;
}): Promise<{ posts: PostSummary[]; pagination: PaginationMeta }> {
  const all = await loadAllPublishedPosts();
  const tagFilter = options?.tag?.trim().toLowerCase();

  const filtered = tagFilter
    ? all.filter((post) =>
        post.tags.some((t) => t.name.toLowerCase() === tagFilter)
      )
    : all;

  const totalPosts = filtered.length;
  const limit = options?.limit ?? 6;

  if (limit === "all") {
    return {
      posts: filtered.map(({ content: _content, ...summary }) => summary),
      pagination: {
        page: 1,
        limit: "all",
        totalPages: 1,
        totalPosts,
        nextPage: null,
        prevPage: null,
      },
    };
  }

  const totalPages = Math.max(1, Math.ceil(totalPosts / limit));
  const page = Math.min(Math.max(1, options?.page ?? 1), totalPages);
  const start = (page - 1) * limit;
  const slice = filtered.slice(start, start + limit);

  return {
    posts: slice.map(({ content: _content, ...summary }) => summary),
    pagination: {
      page,
      limit,
      totalPages,
      totalPosts,
      nextPage: page < totalPages ? page + 1 : null,
      prevPage: page > 1 ? page - 1 : null,
    },
  };
}

export async function getPostBySlug(slug: string): Promise<PostDetail | null> {
  const entry = await reader.collections.posts.read(slug);
  if (!entry || entry.status !== "published") {
    return null;
  }

  const mdx = await entry.content();
  const publishedAt = normalizeDate(entry.publishedAt);
  const updatedAt = normalizeDate(entry.updatedAt || entry.publishedAt);
  const tags: TagItem[] = (entry.tags || [])
    .map((name) => name.trim())
    .filter(Boolean)
    .map((name) => ({
      id: name.toLowerCase(),
      name,
    }));

  return {
    id: slug,
    slug,
    title: entry.title,
    description: entry.description?.trim() || null,
    image: entry.coverImage || null,
    imageCaption: entry.coverImageCaption?.trim() || null,
    status: entry.status,
    publishedAt,
    updatedAt,
    createdAt: publishedAt,
    tags,
    readingTime: estimateReadingTimeFromMdx(mdx),
    author: {
      name: profile.name,
      image: profile.avatar ?? null,
    },
    content: mdx,
  };
}

export async function getAllPublishedSlugs(): Promise<string[]> {
  const all = await loadAllPublishedPosts();
  return all.map((p) => p.slug);
}

export async function getAllTags(): Promise<{ tags: TagItem[] }> {
  const all = await loadAllPublishedPosts();
  const seen = new Map<string, TagItem>();

  for (const post of all) {
    for (const tag of post.tags) {
      if (!seen.has(tag.id)) {
        seen.set(tag.id, tag);
      }
    }
  }

  const tags = Array.from(seen.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  return { tags };
}

export async function getRelatedPosts(
  slug: string,
  limit = 3
): Promise<{ posts: PostSummary[] }> {
  const all = await loadAllPublishedPosts();
  const current = all.find((p) => p.slug === slug);
  const currentTags = new Set((current?.tags || []).map((t) => t.id));

  const others = all
    .filter((p) => p.slug !== slug)
    .map((post) => {
      const overlap = post.tags.reduce(
        (acc, t) => acc + (currentTags.has(t.id) ? 1 : 0),
        0
      );
      return { post, overlap };
    })
    .sort((a, b) => {
      if (b.overlap !== a.overlap) return b.overlap - a.overlap;
      return (
        new Date(b.post.publishedAt).getTime() -
        new Date(a.post.publishedAt).getTime()
      );
    })
    .slice(0, limit)
    .map(({ post: { content: _content, ...summary } }) => summary);

  return { posts: others };
}
