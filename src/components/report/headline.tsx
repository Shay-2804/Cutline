import type { ReportData } from "@/app/engine/report";
import { formatPercent, formatUsd } from "@/app/lib/format";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 font-display text-3xl text-ink tabular-nums sm:text-4xl">
        {value}
      </dd>
    </div>
  );
}

export function Headline({ data }: { data: ReportData }) {
  const lean = data.band === "low";
  const share =
    data.currentMonthly > 0 ? data.monthlySavings / data.currentMonthly : 0;

  return (
    <section aria-labelledby="headline" className="pt-4 pb-12">
      <p className="text-sm tracking-wide text-muted uppercase">
        {lean ? "Your result" : "You could save"}
      </p>
      <h1
        id="headline"
        className="mt-4 font-display text-5xl leading-none text-balance text-moss tabular-nums sm:text-7xl"
      >
        {lean ? "Already running lean" : `${formatUsd(data.annualSavings)} a year`}
      </h1>
      <p className="mt-5 max-w-xl text-lg text-pretty text-muted">
        {lean
          ? `We found about ${formatUsd(data.monthlySavings)} a month. That is too small to justify changing your setup, and we would rather say so than invent a bigger number.`
          : `That is ${formatPercent(share)} of your current LLM bill, found by changing the model, caching, batching and committing capacity, in that order.`}
      </p>

      <dl className="mt-10 grid gap-8 border-t border-sand pt-8 sm:grid-cols-3">
        <Stat label="Spend today, per month" value={formatUsd(data.currentMonthly)} />
        <Stat label="After the changes, per month" value={formatUsd(data.optimisedMonthly)} />
        <Stat label="Saved, per month" value={formatUsd(data.monthlySavings)} />
      </dl>
    </section>
  );
}