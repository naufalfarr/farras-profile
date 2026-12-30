export const revalidate = 3600; // 1 hour

import { NextResponse } from "next/server";
import RSS from "rss";
import urlJoin from "url-join";
import { getPublishedPosts } from "@/lib/posts";
import { config } from "@/config";

export async function GET() {
  const baseUrl = config.baseUrl;
  const result = await getPublishedPosts({ limit: 20 });

  const feed = new RSS({
    title: config.blog.fullName,
    description: config.blog.metadata.description,
    site_url: baseUrl,
    feed_url: urlJoin(baseUrl, "/rss"),
    language: "en",
    copyright: `© ${new Date().getFullYear()} ${config.blog.copyright}`,
    pubDate: result.posts[0]?.publishedAt
      ? new Date(result.posts[0].publishedAt)
      : new Date(),
  });

  result.posts.forEach((post) => {
    feed.item({
      title: post.title,
      description: post.description || "",
      url: urlJoin(baseUrl, `/blog/${post.slug}`),
      date: post.publishedAt ? new Date(post.publishedAt) : new Date(),
      author: config.blog.fullName,
      categories: post.tags.map((t) => t.name),
    });
  });

  const xml: string = feed.xml({ indent: true });

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET",
    },
  });
}
