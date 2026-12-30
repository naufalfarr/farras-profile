import { config } from "@/config";
import { getAllTags, getPublishedPosts } from "@/lib/posts";
import type { MetadataRoute } from "next";
import urlJoin from "url-join";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [postsResult, tagsResult] = await Promise.all([
    getPublishedPosts({ limit: "all" }),
    getAllTags(),
  ]);

  const latestPostDate = postsResult.posts[0]?.updatedAt
    ? new Date(postsResult.posts[0].updatedAt)
    : new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: config.baseUrl,
      lastModified: latestPostDate,
      priority: 1.0,
    },
    {
      url: urlJoin(config.baseUrl, "/about"),
      lastModified: new Date(),
      priority: 0.9,
    },
    {
      url: urlJoin(config.baseUrl, "/blog"),
      lastModified: latestPostDate,
      priority: 0.9,
    },
  ];

  const postEntries: MetadataRoute.Sitemap = postsResult.posts.map((post) => ({
    url: urlJoin(config.baseUrl, `/blog/${post.slug}`),
    lastModified: new Date(post.updatedAt || post.publishedAt),
    priority: 0.8,
  }));

  const tagEntries: MetadataRoute.Sitemap = tagsResult.tags.map((tag) => ({
    url: urlJoin(config.baseUrl, `/tag/${encodeURIComponent(tag.name)}`),
    lastModified: latestPostDate,
    priority: 0.5,
  }));

  return [...staticEntries, ...postEntries, ...tagEntries];
}
