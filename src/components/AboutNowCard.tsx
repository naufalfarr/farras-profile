import Link from "next/link";

export function AboutNowCard() {
  const items = [
    {
      label: "Current role",
      text: (
        <>
          Cyber Digital Privacy and Trust Analyst at{" "}
          <strong className="text-ink font-semibold">Deloitte Consulting</strong>,
          delivering CIAM services and identity APIs across 10+ channels.
        </>
      ),
    },
    {
      label: "Graduate study",
      text: (
        <>
          Master&apos;s candidate in Information Technology at{" "}
          <strong className="text-ink font-semibold">Universitas Indonesia</strong>{" "}
          (2026 to Present).
        </>
      ),
    },
    {
      label: "Technical focus",
      text: (
        <>
          Distributed systems reliability, high-concurrency event pipelines, and
          authentication architecture. You can try a 60-second interactive audit
          of these patterns in the{" "}
          <Link
            href="/playground"
            className="font-medium text-ink underline decoration-signal underline-offset-[0.2em] hover:decoration-2"
          >
            playground
          </Link>
          .
        </>
      ),
    },
    {
      label: "Writing",
      text: (
        <>
          Publishing backend engineering notes, architecture breakdowns, and political
          commentary on my{" "}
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
