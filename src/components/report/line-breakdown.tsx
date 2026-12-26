import { getModel } from "@/app/engine/catalog";
import { QUALITY_LABELS } from "@/app/engine/labels";
import type { ReportData, ReportLine } from "@/app/engine/report";
import type { PlanSegment } from "@/app/engine/types";
import { formatCount, formatUsd } from "@/app/lib/format";
import { LEVER_NAMES } from "@/app/lib/waterfall";

function describePlan(plan: PlanSegment[]): string {
  return plan
    .map((part) =>
      plan.length === 1
        ? getModel(part.modelId).name
        : `${Math.round(part.share * 100)}% ${getModel(part.modelId).name}`,
    )
    .join(" + ");
}

function LineCard({ line, index }: { line: ReportLine; index: number }) {
  const unchanged =
    line.plan.length === 1 && line.plan[0].modelId === line.currentModelId;

  return (
    <article
      aria-labelledby={`line-${index}`}
      className="rounded-2xl border border-sand bg-white/60 p-6 sm:p-8"
    >
      <h3 id={`line-${index}`} className="font-display text-2xl">
        {line.title}
      </h3>
      <p className="mt-1 text-sm text-muted">
        {formatCount(line.requestsPerMonth)} requests a month,{" "}
        {formatCount(line.inputTokens)} tokens in and {formatCount(line.outputTokens)}{" "}
        out. {QUALITY_LABELS[line.quality]}.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div>
          <p className="text-xs tracking-wide text-muted uppercase">Today</p>
          <p className="mt-1 text-ink">{getModel(line.currentModelId).name}</p>
          <p className="font-display text-2xl tabular-nums">
            {formatUsd(line.currentCost)}
            <span className="text-base text-muted"> / month</span>
          </p>
        </div>
        <span aria-hidden="true" className="hidden text-2xl text-muted sm:block">
          →
        </span>
        <div>
          <p className="text-xs tracking-wide text-muted uppercase">Recommended</p>
          <p className="mt-1 text-ink">
            {unchanged ? "Stay on your model" : describePlan(line.plan)}
          </p>
          <p className="font-display text-2xl text-moss tabular-nums">
            {formatUsd(line.optimisedCost)}
            <span className="text-base text-muted"> / month</span>
          </p>
        </div>
      </div>

      <p className="mt-6 text-pretty text-ink">{line.reason}</p>

      <ul className="mt-5 flex flex-wrap gap-2">
        {line.steps
          .filter((step) => step.saving >= 0.005)
          .map((step) => (
            <li
              key={step.lever}
              className="rounded-full bg-moss-soft px-3 py-1 text-sm text-moss tabular-nums"
            >
              {LEVER_NAMES[step.lever]} −{formatUsd(step.saving)}
            </li>
          ))}
      </ul>

      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left text-sm">
          <caption className="pb-3 text-left text-sm text-muted">
            Top three options for this workload, priced with caching and batch,
            before committed capacity.
          </caption>
          <thead>
            <tr className="border-b border-sand text-muted">
              <th scope="col" className="py-2 pr-4 font-medium">Model</th>
              <th scope="col" className="py-2 pr-4 font-medium">Quality tier</th>
              <th scope="col" className="py-2 pr-4 text-right font-medium">Per month</th>
              <th scope="col" className="py-2 font-medium">Trade-off</th>
            </tr>
          </thead>
          <tbody>
            {line.options.map((option) => (
              <tr key={option.modelId} className="border-b border-sand/70 align-top">
                <th scope="row" className="py-3 pr-4 font-medium text-ink">
                  {option.name}
                  {option.isCurrent ? (
                    <span className="ml-2 text-xs font-normal text-muted">(current)</span>
                  ) : null}
                </th>
                <td className="py-3 pr-4 text-ink">{option.tierLabel}</td>
                <td className="py-3 pr-4 text-right text-ink tabular-nums">
                  {formatUsd(option.monthlyCost)}
                </td>
                <td className="py-3 text-muted">{option.tradeoff}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}

export function LineBreakdown({ data }: { data: ReportData }) {
  return (
    <section aria-labelledby="lines-heading" className="py-12">
      <h2 id="lines-heading" className="font-display text-3xl">
        Line by line
      </h2>
      <div className="mt-8 flex flex-col gap-6">
        {data.lines.map((line, index) => (
          <LineCard key={line.lineId} line={line} index={index} />
        ))}
      </div>
    </section>
  );
}