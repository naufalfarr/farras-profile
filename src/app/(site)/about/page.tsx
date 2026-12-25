import { Timeline } from "@/components/Timeline";
import { config } from "@/config";
import { signOgImageUrl } from "@/lib/og-image";
import { experience, education } from "@/data/experience";
import { profile } from "@/data/profile";
import { AboutPhotoCard } from "@/components/AboutPhotoCard";
import { AboutNowCard } from "@/components/AboutNowCard";
import { ConnectCard } from "@/components/ConnectCard";
import { ArchAnnotation } from "@/components/audit/ArchAnnotation";

export async function generateMetadata() {
  return {
    title: "About",
    description:
      "Backend and Identity Engineer working on digital identity, cloud infrastructure, and distributed systems in Jakarta.",
    openGraph: {
      title: "About | Naufal Farras Trikusuma",
      description:
        "Backend and Identity Engineer working on digital identity, cloud infrastructure, and distributed systems in Jakarta.",
      images: [
        signOgImageUrl({
          title: "Naufal Farras Trikusuma",
          label: "About",
          brand: config.blog.name,
        }),
      ],
    },
  };
}

const Page = () => {
  return (
    <div className="max-w-5xl mx-auto px-6 sm:px-8 py-12 sm:py-16 space-y-20">
      <section className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 items-start pb-14 border-b border-rule">
        <div className="md:col-span-8 min-w-0">
          <ArchAnnotation
            label="src/app/(site)/about/page.tsx"
            detail="Static RSC + HMAC-signed /api/og-image"
            className="mb-4"
          />
          <h1 className="font-display text-4xl sm:text-5xl leading-[1.08] text-ink mb-4">
            About Naufal Farras
          </h1>

          <p className="text-lg font-medium text-signal mb-6 pl-3.5 border-l-2 border-signal">
            Backend and Identity Engineer in Jakarta, Indonesia
          </p>

          <div className="space-y-4 text-base text-ink-2 leading-[1.7] max-w-[62ch]">
            <p>
              I build backend systems and digital identity platforms at{" "}
              <strong className="text-ink font-semibold">Deloitte Consulting</strong>{" "}
              in Jakarta. As a Cyber Digital Privacy and Trust Analyst, I work with Ping
              Identity and Node.js microservices to run authentication and authorization
              across 10+ digital channels serving more than 70M users.
            </p>
            <p>
              Before Deloitte, I taught programming at Timedoor Academy, assisted
              computer networking labs (OSPF, BGP, and Python socket protocols) at{" "}
              <strong className="text-ink font-semibold">Universitas Brawijaya</strong>,
              and interned on AWS cloud migrations at MAP Active. Alongside work, I am
              pursuing a Master&apos;s degree in Information Technology at{" "}
              <strong className="text-ink font-semibold">Universitas Indonesia</strong>.
            </p>
            <p>
              I care about systems that stay predictable under load, keep security clear
              rather than bolted on, and remain easy for the next engineer to operate.
            </p>
          </div>
        </div>

        <div className="md:col-span-4">
          <AboutPhotoCard
            name="Naufal Farras"
            location={profile.location}
            role="Backend and Identity Engineer"
            src={profile.avatar}
          />
        </div>
      </section>

      <section aria-label="Current focus">
        <AboutNowCard />
      </section>

      <section>
        <h2 className="font-display text-3xl sm:text-4xl text-ink mb-8">
          Experience
        </h2>
        <Timeline items={experience} />
      </section>

      <section>
        <h2 className="font-display text-3xl sm:text-4xl text-ink mb-8">
          Education
        </h2>

        <div className="divide-y divide-rule border-t border-b border-rule">
          {education.map((edu) => (
            <div
              key={`${edu.institution}-${edu.degree}`}
              className="py-6 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-8 items-baseline"
            >
              {(edu.startDate || edu.endDate) && (
                <p className="md:col-span-3 text-sm text-muted-foreground num">
                  {edu.startDate} to {edu.endDate}
                </p>
              )}
              <div className="md:col-span-9 min-w-0">
                <h3 className="font-display text-xl sm:text-2xl text-ink">
                  {edu.degree}
                </h3>
                <p className="text-sm font-medium text-ink-2 mt-1">
                  {edu.institution}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Contact">
        <ConnectCard />
      </section>
    </div>
  );
};

export default Page;
