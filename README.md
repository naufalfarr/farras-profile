# Naufal Farras Trikusuma (Personal Website & Blog)

Personal website, career timeline, and writing archive of **Naufal Farras Trikusuma** (Software Engineer & Technology Analyst in Jakarta, Indonesia), live at [naufalfarras.xyz](https://naufalfarras.xyz). Built with Next.js 15, React 19, TypeScript, Tailwind CSS, Keystatic MDX, and Giscus.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-149eca?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38bdf8?logo=tailwindcss)
![Keystatic](https://img.shields.io/badge/CMS-Keystatic_MDX-10b981)

## Features

- **Home (`/`)**: Personal introduction, featured article with full-width cover, and latest published posts with compact inline thumbnails on mobile
- **About (`/about`)**: Intro, *Currently* summary card, one-line career & education timeline, profile photo, and contact links driven by `src/data/`
- **MDX Blog (`/blog`, `/blog/[slug]`, `/tag`)**:
  - File-based MDX posts under `src/content/posts/` with reading-time estimation (`200 wpm`) and pagination
  - GFM support (tables, strikethrough, footnotes, and custom-styled task-list checkboxes)
  - High-contrast dual-theme syntax highlighting (`github-light-high-contrast` and `github-dark-default` via `rehype-pretty-code` + `shiki`)
  - Responsive breakout diagrams and a native `<dialog>` **click/tap-to-zoom lightbox** with **Zoom / Fit** toggle (auto-zooms wide diagrams on phones)
  - Medium-style **cover and inline captions** supporting Markdown links and `*italics*` (`coverImageCaption`, `<Figure>`, and Markdown image titles)
  - Top **Share** menu (`Copy link`, Facebook, LinkedIn, Threads, X, and WhatsApp) with keyboard navigation and `aria-live` feedback
  - Custom `Callout` (`note`, `tip`, `warning`), `Figure`, and privacy-enhanced `YouTube` embed components
- **Keystatic Studio (`/keystatic`)**: Built-in CMS UI using local disk storage in development and GitHub mode in production
- **Comments**: GitHub Discussions powered by [Giscus](https://giscus.app/) with automatic light/dark theme sync
- **Editorial Design System**: OKLCH light (warm alabaster ivory & botanical pine) and espresso-dark tokens with `defaultTheme="system"`, paired with `Source Serif 4`, `Plus Jakarta Sans`, and `IBM Plex Mono`
- **Image Optimization**: `next/image` configured with `formats: ["image/avif", "image/webp"]` for automatic AVIF/WebP delivery on cover and profile images
- **SEO & Syndication**: Dynamic `/sitemap.xml` (`src/app/sitemap.ts`), `/robots.txt` (`src/app/robots.ts`), `Person` / `WebSite` / `BlogPosting` JSON-LD, canonical URLs, Twitter cards, signed dynamic OG images (`/api/og-image`), and RSS 2.0 feed (`/rss`)

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 15 (App Router, Turbopack in dev) |
| UI Library | React 19, TypeScript 5 |
| Styling | Tailwind CSS 3, OKLCH design tokens, shadcn/ui + Radix primitives |
| Typography | `Source Serif 4` (display & prose), `Plus Jakarta Sans` (UI), `IBM Plex Mono` (code) |
| CMS & Content | Keystatic (`@keystatic/core`, `@keystatic/next`), `next-mdx-remote-client`, `remark-gfm`, `rehype-pretty-code`, `shiki` |
| Comments | Giscus (`@giscus/react`) |
| Theme & Icons | `next-themes`, `lucide-react` |

## Project Structure

```text
├── keystatic.config.ts              # Keystatic schema (Posts collection, Callout/Figure/YouTube blocks)
├── next.config.mjs                  # AVIF/WebP image config & outputFileTracingIncludes
├── vercel.json                      # Vercel install command (pnpm --frozen-lockfile)
├── public/images/                   # Profile photo and post cover/inline images
└── src/
    ├── config.ts                    # Site metadata, base URL, full name, and OG signing secret
    ├── content/posts/               # MDX blog posts managed by Keystatic
    ├── data/
    │   ├── profile.ts               # Name, bio, avatar, CTAs, social links
    │   ├── experience.ts            # One-line work experience and education entries
    │   ├── skills.ts                # Categorized skills
    │   ├── navigation.ts            # Top navigation links
    │   └── types.ts                 # Shared TypeScript interfaces
    ├── lib/
    │   ├── posts.ts                 # Keystatic reader, filtering, pagination, reading time
    │   ├── caption.tsx              # Safe inline Markdown parser for image captions
    │   ├── og-image.ts              # Signed OG image URL helper (HMAC-SHA256)
    │   └── utils.ts                 # Class name helper
    ├── components/                  # Sections, ZoomableImage, ArticleShareMenu, MdxComponents, Giscus, UI
    └── app/
        ├── tokens.css               # Light & dark OKLCH palette, spacing, and typography tokens
        ├── base.css                 # Base element & focus styles
        ├── globals.css              # Prose, task lists, captions, lightbox, and share menu styles
        ├── sitemap.ts               # Dynamic sitemap (/sitemap.xml)
        ├── robots.ts                # Crawler rules (/robots.txt)
        ├── rss/route.ts             # RSS 2.0 feed (/rss)
        ├── api/
        │   ├── keystatic/[...params]/route.ts
        │   └── og-image/            # Signed dynamic Open Graph image generator
        ├── (cms)/keystatic/         # Keystatic Studio UI (/keystatic)
        └── (site)/                  # Public site pages (/, /about, /blog, /tag)
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ and [pnpm](https://pnpm.io/)
- *(Optional, for production CMS & comments)* A GitHub App for Keystatic and a public GitHub repository with Discussions enabled for Giscus

### 1. Clone & install

```bash
git clone https://github.com/naufalfarr/farras-profile.git
cd farras-profile
pnpm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` for local development (use `http://localhost:8080` locally and `https://naufalfarras.xyz` in Vercel Production):

```env
# Site metadata
NEXT_PUBLIC_BASE_URL=http://localhost:8080
NEXT_PUBLIC_BLOG_DISPLAY_NAME="Naufal Farras"
NEXT_PUBLIC_BLOG_COPYRIGHT="Naufal Farras Trikusuma"
NEXT_DEFAULT_METADATA_DEFAULT_TITLE="Naufal Farras Trikusuma"
NEXT_PUBLIC_BLOG_DESCRIPTION="Personal website and writing of Naufal Farras Trikusuma, a software engineer in Jakarta working on backend services, digital identity systems, and software architecture."
OG_IMAGE_SECRET=replace_with_random_secret

# Keystatic CMS (uses local disk in dev unless NEXT_PUBLIC_KEYSTATIC_STORAGE_MODE=github)
NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO=naufalfarr/farras-profile
NEXT_PUBLIC_KEYSTATIC_STORAGE_MODE=local
KEYSTATIC_GITHUB_CLIENT_ID=
KEYSTATIC_GITHUB_CLIENT_SECRET=
KEYSTATIC_SECRET=

# Giscus comments (optional; comments section is hidden if omitted)
NEXT_PUBLIC_GISCUS_REPO=naufalfarr/blog-comments
NEXT_PUBLIC_GISCUS_REPO_ID=
NEXT_PUBLIC_GISCUS_CATEGORY=Announcements
NEXT_PUBLIC_GISCUS_CATEGORY_ID=
```

### 3. Run locally

```bash
pnpm dev
```

Open [http://localhost:8080](http://localhost:8080) for the site, or [http://localhost:8080/keystatic](http://localhost:8080/keystatic) to edit posts locally.

## Writing & MDX Features

Create or edit posts through `/keystatic` or directly in `src/content/posts/<slug>.mdx`.

### Frontmatter

```yaml
title: Your post title
description: Short summary for post cards and social previews.
status: draft # "draft" | "published"
publishedAt: 2026-12-30
updatedAt: 2026-12-30
coverImage: /images/posts/your-slug/front-page.jpg
coverImageCaption: "Photo by [Name](https://unsplash.com) on [Unsplash](https://unsplash.com)"
tags:
  - software-engineering
```

### Custom MDX components

```mdx
<Figure
  src="/images/posts/your-slug/diagram.webp"
  alt="Accessible description of the diagram"
  caption="Source or caption with *italics* and [links](https://example.com)."
/>

<Callout type="tip" title="Optional title">
  Supports `note`, `tip`, and `warning`.
</Callout>

<YouTube id="aqz-KE-bpKQ" title="Video title" />
```

Inline Markdown images also support captions via quoted title syntax:

```markdown
![Alt text](/images/posts/your-slug/photo.webp "Photo by [Name](https://example.com)")
```

## Routes

| Route | Purpose |
|-------|---------|
| `/` | Home page with intro, featured article, latest posts, and `Person` / `WebSite` JSON-LD |
| `/about` | Bio, *Currently* card, one-line career & education timeline, and contact links |
| `/blog` | Paginated writing index |
| `/blog/[slug]` | Article page with share menu, captions, zoomable diagrams, Shiki code blocks, and Giscus |
| `/tag`, `/tag/[slug]` | Tag index and filtered article list |
| `/keystatic` | Keystatic CMS editor |
| `/rss` | RSS 2.0 feed |
| `/sitemap.xml` | Dynamic XML sitemap |
| `/robots.txt` | Search crawler directives |
| `/api/og-image` | Signed dynamic Open Graph image generator |

## Deployment (Vercel)

1. Set **Environment Variables** in Vercel Production (at minimum `NEXT_PUBLIC_BASE_URL=https://naufalfarras.xyz` and a random `OG_IMAGE_SECRET`).
2. Add your production custom domain in **Settings → Domains** and configure the matching `A` and `CNAME` DNS records at your registrar.
3. If using `/keystatic` in production, add `https://naufalfarras.xyz/api/keystatic/github/oauth/callback` as a Callback URL in your GitHub App settings.
4. Submit `https://naufalfarras.xyz/sitemap.xml` in Google Search Console.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start Next.js dev server with Turbopack on port `8080` |
| `pnpm build` | Create production build |
| `pnpm start` | Start production server |
| `pnpm lint` | Run ESLint |

## License

MIT. See [LICENSE](./LICENSE).
