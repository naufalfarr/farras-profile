# Naufal Farras (Personal Website & Blog)

Personal portfolio, career timeline, and technical blog of **Naufal Farras** (Backend and Identity Engineer in Jakarta, Indonesia). Built with Next.js 15, TypeScript, Tailwind CSS, Keystatic MDX, and Giscus.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-149eca?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38bdf8?logo=tailwindcss)
![Keystatic](https://img.shields.io/badge/CMS-Keystatic_MDX-10b981)

## Features

- **Home (`/`)**: Personal introduction, featured article, and latest published posts
- **About (`/about`)**: Background, career & education timeline, skills, and contact links driven by `src/data/`
- **MDX Blog (`/blog`, `/tag`)**: File-based MDX articles in `src/content/posts/` with tag filtering, pagination, reading-time estimation, syntax highlighting (`shiki` + `rehype-pretty-code`), and custom `Callout` / `YouTube` embeds
- **Keystatic Studio (`/keystatic`)**: Built-in CMS UI using local disk storage in development and GitHub mode in production
- **Comments**: GitHub Discussions powered by [Giscus](https://giscus.app/) with automatic light/dark theme sync
- **Editorial Design System**: Light-first warm ivory & botanical pine palette with espresso-dark parity (`OKLCH` tokens in `src/app/tokens.css`), paired with `Source Serif 4`, `Plus Jakarta Sans`, and `IBM Plex Mono`
- **SEO & Syndication**: Dynamic Open Graph image generation (`/api/og-image`), JSON-LD metadata, XML sitemaps, and an RSS feed (`/rss`)

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 15 (App Router, Turbopack in dev) |
| UI Library | React 19, TypeScript 5 |
| Styling | Tailwind CSS 3, OKLCH design tokens, shadcn/ui + Radix primitives |
| Typography | `Source Serif 4` (display & prose), `Plus Jakarta Sans` (UI), `IBM Plex Mono` (code) |
| CMS & Content | Keystatic (`@keystatic/core`, `@keystatic/next`), `next-mdx-remote-client`, `shiki` |
| Comments | Giscus (`@giscus/react`) |
| Theme & Icons | `next-themes`, `lucide-react` |

## Project Structure

```text
├── keystatic.config.ts              # Keystatic schema (Posts collection, MDX components, GitHub/local storage)
├── vercel.json                      # Vercel install command (pnpm --frozen-lockfile)
├── public/images/                   # Profile photo and post cover/inline images
└── src/
    ├── config.ts                    # Site metadata, base URL, and OG signing config
    ├── content/posts/               # MDX blog posts managed by Keystatic
    ├── data/
    │   ├── profile.ts               # Name, role, bio, expertise, CTAs, social links
    │   ├── experience.ts            # Work experience and education entries
    │   ├── skills.ts                # Categorized skills
    │   ├── navigation.ts            # Top navigation links
    │   └── types.ts                 # Shared TypeScript interfaces
    ├── lib/
    │   ├── posts.ts                 # Keystatic reader, filtering, pagination, reading time
    │   ├── og-image.ts              # Signed OG image URL helper
    │   └── utils.ts                 # Class name helper
    ├── components/                  # Page sections, MDX components, Giscus, Header, Footer, UI primitives
    └── app/
        ├── tokens.css               # Light & dark OKLCH palette, spacing, and typography tokens
        ├── base.css                 # Base element & focus styles
        ├── globals.css              # Editorial prose and layout styles
        ├── rss/route.ts             # RSS 2.0 feed (/rss)
        ├── sitemap.xml              # Root sitemap index
        ├── api/
        │   ├── keystatic/[...params]/route.ts
        │   └── og-image/            # Dynamic Open Graph image generator
        ├── (cms)/keystatic/         # Keystatic Studio UI (/keystatic)
        └── (site)/                  # Public site pages (/, /about, /blog, /tag)
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ and [pnpm](https://pnpm.io/)
- *(Optional, for production CMS & comments)* A GitHub OAuth/App setup for Keystatic and a public GitHub repository with Discussions enabled for Giscus

### 1. Clone the repository

```bash
git clone https://github.com/naufalfarr/farras-profile.git
cd farras-profile
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Copy `.env.example` to `.env.local` (or `.env`) and fill in your values:

```env
# Site metadata
NEXT_PUBLIC_BASE_URL=http://localhost:8080
NEXT_PUBLIC_BLOG_DISPLAY_NAME="Naufal Farras"
NEXT_PUBLIC_BLOG_COPYRIGHT="Naufal Farras Trikusuma"
NEXT_DEFAULT_METADATA_DEFAULT_TITLE="Naufal Farras"
NEXT_PUBLIC_BLOG_DESCRIPTION="Backend engineering, digital identity systems, cloud infrastructure, and technical writing by Naufal Farras."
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

### 4. Run locally

```bash
pnpm dev
```

Open [http://localhost:8080](http://localhost:8080) for the site, or [http://localhost:8080/keystatic](http://localhost:8080/keystatic) to write and edit posts locally.

### 5. Build for production

```bash
pnpm build
pnpm start
```

## Routes

| Route | Purpose |
|-------|---------|
| `/` | Home page with intro and latest posts |
| `/about` | Bio, career timeline, education, and contact links |
| `/blog` | Paginated blog index |
| `/blog/[slug]` | Article page with syntax-highlighted MDX and Giscus comments |
| `/tag` | Tag index |
| `/tag/[slug]` | Posts filtered by tag |
| `/keystatic` | Keystatic CMS editor |
| `/rss` | RSS feed |
| `/api/og-image` | Signed dynamic Open Graph images |

## Updating Content

- **Profile, timeline, skills, and navigation**: Edit the typed files in `src/data/` (`profile.ts`, `experience.ts`, `skills.ts`, `navigation.ts`).
- **Blog posts**: Create or edit articles via `/keystatic` or directly as `.mdx` files under `src/content/posts/`. Posts support `draft` and `published` statuses, cover images in `public/images/posts/`, tags, `Callout` blocks, and `YouTube` embeds.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start Next.js dev server with Turbopack on port `8080` |
| `pnpm build` | Create production build |
| `pnpm start` | Start production server |
| `pnpm lint` | Run ESLint |

## License

MIT. See [LICENSE](./LICENSE).
