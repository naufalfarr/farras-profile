import { Timeline } from "@/components/Timeline";
import { config } from "@/config";
import { signOgImageUrl } from "@/lib/og-image";
import { experience, education } from "@/data/experience";
import { profile } from "@/data/profile";
import { AboutPhotoCard } from "@/components/AboutPhotoCard";
import { AboutNowCard } from "@/components/AboutNowCard";
import { ConnectCard } from "@/components/ConnectCard";

export async function generateMetadata() {
  return {
    title: "About",
    description:
      "About Naufal Farras Trikusuma (Naufal Farras), a software engineer at Deloitte Consulting in Jakarta working on backend services and digital identity systems.",
    alternates: {
      canonical: "/about",
    },
    openGraph: {
      title: "About | Naufal Farras Trikusuma",
      url: "/about",
      description:
        "About Naufal Farras Trikusuma (Naufal Farras), a software engineer at Deloitte Consulting in Jakarta working on backend services and digital identity systems.",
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
      <section className="pb-14 border-b border-rule">
        <h1 className="font-display text-4xl sm:text-5xl leading-[1.08] text-ink mb-6 md:mb-8">
          About
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start md:items-center">
          <div className="md:col-span-8 min-w-0">
            {/* <p className="text-lg font-medium text-signal mb-6 pl-3.5 border-l-2 border-signal">
              Software Engineer &amp; Identity Analyst in Jakarta, Indonesia
            </p> */}

            <div className="space-y-4 text-base text-ink-2 leading-[1.7] max-w-[62ch]">
              <p>
                Apa Kabar 👋 I&apos;m Naufal Farras Trikusuma, a software engineer at{" "}
                <strong className="text-ink font-semibold">Deloitte Consulting</strong>{" "}
                in Jakarta. I mostly work on backend services and digital identity
                systems behind large consumer apps, making sure login and access
                stay reliable at scale.
              </p>
              <p>
                Before Deloitte, I taught coding at Timedoor Academy, assisted
                computer networking labs at{" "}
                <strong className="text-ink font-semibold">Universitas Brawijaya</strong>,
                and had an internship in IT Infrastructure and Operations at MAP Active. Right now,
                I&apos;m also taking a Master&apos;s in Information
                Technology at{" "}
                <strong className="text-ink font-semibold">Universitas Indonesia</strong>.
              </p>
              <p>
                I use this site to write down what I learn along the way, mostly
                around backend engineering, software architecture, and working
                with AI tools, plus the occasional essay outside tech.
              </p>
            </div>
          </div>

          <div className="md:col-span-4">
            <AboutPhotoCard
              name="Naufal Farras"
              caption="Merbabu, 2025."
              role="Software Engineer & Identity Analyst"
              src={profile.avatar}
            />
          </div>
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
