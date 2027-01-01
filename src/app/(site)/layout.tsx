import { config } from "@/config";
import { signOgImageUrl } from "@/lib/og-image";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import {
  IBM_Plex_Mono,
  Plus_Jakarta_Sans,
  Source_Serif_4,
} from "next/font/google";
import "../globals.css";
import { Providers } from "./providers";
import { Navbar } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Toaster } from "@/components/ui/toaster";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const fontSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
  variable: "--font-jakarta",
});

const fontSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: "variable",
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-source-serif",
});

const fontMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-plex-mono",
});

const defaultOgImage = signOgImageUrl({
  title: config.blog.fullName,
});

export const metadata: Metadata = {
  metadataBase: new URL(config.baseUrl),
  title: {
    default: config.blog.metadata.title.default,
    template: config.blog.metadata.title.template,
  },
  description: config.blog.metadata.description,
  authors: [{ name: config.blog.fullName, url: config.baseUrl }],
  creator: config.blog.fullName,
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": "/rss",
    },
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: config.blog.fullName,
    title: config.blog.metadata.title.default,
    description: config.blog.metadata.description,
    images: [defaultOgImage],
  },
  twitter: {
    card: "summary_large_image",
    title: config.blog.metadata.title.default,
    description: config.blog.metadata.description,
    images: [defaultOgImage],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        fontSans.variable,
        fontSerif.variable,
        fontMono.variable
      )}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-paper text-ink font-sans antialiased"
      >
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Providers>
          <Navbar />
          <main id="main" className="min-h-[calc(100dvh-12rem)] pt-16">
            {children}
          </main>
          <Footer />
          <Toaster />
        </Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
