import type { Experience } from "@/data/types";

interface TimelineProps {
  items: Experience[];
}

export function Timeline({ items }: TimelineProps) {
  return (
    <div className="divide-y divide-rule border-t border-b border-rule">
      {items.map((item, index) => (
        <article
          key={`${item.company}-${index}`}
          className="py-6 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-8 items-baseline"
        >
          <p className="md:col-span-3 text-sm text-muted-foreground num">
            {item.startDate} to {item.endDate}
          </p>

          <div className="md:col-span-9 min-w-0">
            <h3 className="font-display text-xl sm:text-2xl text-ink">
              {item.company}
            </h3>
            <p className="text-sm font-medium text-ink-2 mt-1">
              {item.role}
            </p>
            <p className="text-[15px] text-ink-2 leading-[1.6] mt-2">
              {item.summary}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}
