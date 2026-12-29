import Link from "next/link";

export function AboutNowCard() {
  const items = [
    {
      label: "Current role",
      text: (
        <>
          Software Engineer and Analyst at{" "}
          <strong className="text-ink font-semibold">Deloitte Consulting</strong>,
          building CIAM platforms, OAuth 2.0/OIDC, SSO, and
          Node.js microservices.
        </>
      ),
    },
    {
      label: "Graduate study",
      text: (
        <>
          Pursuing Master of Information Technology at{" "}
          <strong className="text-ink font-semibold">Universitas Indonesia</strong>{" "},
          focusing on Enterprise Software Solutions and
          IT Governance.
        </>
      ),
    },
    {
      label: "Daily stack",
      text: (
        <>
          Node.js, Java, Python, Ping Identity, AWS (SQS, S3,
          ElastiCache), Kubernetes, Redis, Grafana.
        </>
      ),
    },
    {
      label: "Writing",
      text: (
        <>
          Working through backend architecture, identity management, software
          engineering practices, and occasional essays outside tech on my{" "}
          <Link
            href="/blog"
            className="font-medium text-ink underline decoration-signal underline-offset-[0.2em] hover:decoration-2"
          >
            blog
          </Link>
          .
        </>
      ),
    },
  ];

  return (
    <div className="rounded-md bg-paper-2 border border-rule p-6 sm:p-10">
      <h2 className="font-display text-2xl sm:text-3xl text-ink mb-6">
        Currently
      </h2>

      <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6 pt-6 border-t border-rule">
        {items.map((item) => (
          <div key={item.label}>
            <dt className="text-sm font-medium text-ink mb-1">{item.label}</dt>
            <dd className="text-sm sm:text-[15px] text-ink-2 leading-[1.65]">
              {item.text}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
