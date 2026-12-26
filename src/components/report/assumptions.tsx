import { TASK_LABELS } from "@/app/engine/labels";
import type { ReportData } from "@/app/engine/report";
import type { TaskType } from "@/app/engine/types";
import { formatPercent } from "@/app/lib/format";

export function Assumptions({ data }: { data: ReportData }) {
  const { assumptions } = data;
  const tasks = Object.keys(assumptions.routingShares) as TaskType[];

  return (
    <section aria-labelledby="assumptions-heading" className="py-12">
      <h2 id="assumptions-heading" className="font-display text-3xl">
        How this was calculated
      </h2>
      <p className="mt-3 max-w-2xl text-muted">
        The arithmetic is plain code, not AI, and every figure below can be
        reproduced by hand. These are the assumptions behind it.
      </p>

      <details className="mt-6 rounded-2xl border border-sand bg-white/60 p-6">
        <summary className="cursor-pointer text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moss">
          Show assumptions and limits
        </summary>
        <ul className="mt-5 flex list-disc flex-col gap-2 pl-5 text-sm text-ink">
          <li>
            Prices come from each provider&rsquo;s official pricing page, checked
            on {data.pricedOn}. Prices change, so treat this as a snapshot.
          </li>
          <li>
            Levers apply in order: model change first, then caching, then
            batch, then committed capacity, each on what the previous step left.
            Nothing is counted twice.
          </li>
          <li>
            Caching assumes {formatPercent(assumptions.cacheHitRate)} of the
            repeated prefix is served from cache. Low-traffic workloads may hit
            the cache less often.
          </li>
          <li>
            Routing sends a share of easy requests to a small model:{" "}
            {tasks
              .map(
                (task) =>
                  `${TASK_LABELS[task].toLowerCase()} ${formatPercent(assumptions.routingShares[task])}`,
              )
              .join(", ")}
            . Routing and a model change are never combined on the same line.
          </li>
          <li>
            Batch discounts use each provider&rsquo;s published rate where one
            exists. Providers without a batch API get no batch saving.
          </li>
          <li>
            Committed capacity is a flat {formatPercent(assumptions.commitDiscount)} off
            list price. It is an illustrative figure for what Meterline offers,
            not a quote.
          </li>
          <li>
            Not modelled: reasoning tokens, differences in how providers count
            tokens, rate limits, and quality differences within a tier. Test any
            model change on your own prompts before switching.
          </li>
        </ul>
      </details>
    </section>
  );
}