import { config } from "@/config";
import { signOgImageUrl } from "@/lib/og-image";
import { ProductionAudit } from "@/components/audit/ProductionAudit";
import { OnCallLogbook } from "@/components/audit/OnCallLogbook";
import { ArchAnnotation } from "@/components/audit/ArchAnnotation";

export async function generateMetadata() {
  return {
    title: "Playground",
    description:
      "The 60-Second Production Audit: step in as an on-call engineer and patch three interactive backend incidents covering JWT verification, rate limiting, and Redis caching.",
    openGraph: {
      title: "Playground | Naufal Farras Trikusuma",
      description:
        "Interactive 60-second production audit covering JWT signature verification, token bucket rate limiting, and read-through Redis caching.",
      images: [
        signOgImageUrl({
          title: "The 60-Second Production Audit",
          label: "Playground",
          brand: config.blog.name,
        }),
      ],
    },
  };
}

export default function PlaygroundPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 sm:px-8 py-12 sm:py-16 space-y-14">
      <header className="space-y-4 pb-8 border-b border-rule">
        <ArchAnnotation
          label="src/app/(site)/playground/page.tsx"
          detail="Server shell + Client simulation workbench"
        />

        <h1 className="font-display text-4xl sm:text-5xl leading-[1.08] text-ink">
          The 60-Second Production Audit
        </h1>

        <p className="text-base sm:text-[17px] text-ink-2 leading-[1.7] max-w-[64ch]">
          Step in as a guest on-call engineer inspecting a simulated backend
          service. Each incident follows a short break, fix, and takeaway loop
          covering three production topics I work with regularly: JWT
          verification, rate limiting, and caching.
        </p>
      </header>

      <ProductionAudit />

      <OnCallLogbook />
    </div>
  );
}
