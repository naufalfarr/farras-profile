import { profile } from "@/data/profile";
import { Github, Linkedin, Mail } from "lucide-react";
import Link from "next/link";
import { ArchAnnotation } from "@/components/audit/ArchAnnotation";

const socialIconMap: Record<string, React.ReactNode> = {
  Github: <Github className="w-4 h-4" aria-hidden="true" />,
  Linkedin: <Linkedin className="w-4 h-4" aria-hidden="true" />,
  Mail: <Mail className="w-4 h-4" aria-hidden="true" />,
};

export function Hero() {
  return (
    <section className="bg-paper border-b border-rule">
      <div className="max-w-5xl mx-auto px-6 sm:px-8 pt-14 pb-12 sm:pt-20 sm:pb-16">
        <div className="max-w-3xl">
          <ArchAnnotation
            label="src/components/Hero.tsx"
            detail="Server Component · Warm Alabaster + Pine OKLCH tokens"
            className="mb-4"
          />
          <h1 className="font-display text-5xl sm:text-6xl md:text-[4.25rem] leading-[1.06] tracking-[-0.02em] text-ink mb-4">
            {profile.name}
          </h1>

          {profile.title && (
            <p className="text-lg sm:text-xl font-medium text-signal mb-4 pl-3.5 border-l-2 border-signal">
              {profile.title} in Jakarta
            </p>
          )}

          <p className="text-base sm:text-[17px] text-ink-2 leading-[1.7] max-w-[60ch] mb-8">
            {profile.introduction}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {profile.ctaButtons.map((cta) => {
                const isExternal = cta.href.startsWith("mailto:");
                const className =
                  cta.variant === "primary"
                    ? "inline-flex items-center justify-center min-h-[48px] px-6 rounded-md border border-signal bg-signal text-signal-ink text-sm font-medium hover:bg-signal-2 hover:border-signal-2 transition-colors whitespace-nowrap"
                    : "inline-flex items-center justify-center min-h-[48px] px-6 rounded-md border border-rule-2 bg-transparent text-ink text-sm font-medium hover:border-ink hover:bg-paper-2 transition-colors whitespace-nowrap";

                return isExternal ? (
                  <a key={cta.label} href={cta.href} className={className}>
                    {cta.label}
                  </a>
                ) : (
                  <Link key={cta.label} href={cta.href} className={className}>
                    {cta.label}
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-2 sm:pl-4 sm:border-l sm:border-rule">
              {profile.socialLinks.map((social) => {
                const isMail = social.href.startsWith("mailto:");
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target={isMail ? undefined : "_blank"}
                    rel={isMail ? undefined : "noopener noreferrer"}
                    aria-label={social.name}
                    title={social.name}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-transparent text-muted-foreground hover:text-ink hover:border-rule-2 hover:bg-paper-2 transition-colors"
                  >
                    {socialIconMap[social.icon] || (
                      <span className="text-xs">{social.name}</span>
                    )}
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
