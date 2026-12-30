/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingIncludes: {
    "/blog": ["./src/content/posts/**/*"],
    "/blog/**/*": ["./src/content/posts/**/*"],
    "/tag/**/*": ["./src/content/posts/**/*"],
    "/rss": ["./src/content/posts/**/*"],
    "/sitemap.xml": ["./src/content/posts/**/*"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [],
  },
  redirects: async () => {
    return [];
  },
};

export default nextConfig;
