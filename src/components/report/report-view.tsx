import Link from "next/link";
import type { ReportData } from "@/app/engine/report";
import { formatUsd } from "@/app/lib/format";
import { siteUrl } from "@/app/lib/site";
import { Assumptions } from "./assumptions";
import { Headline } from "./headline";
import { LeverChart } from "./lever-chart";
import { LineBreakdown } from "./line-breakdown";
import { NextStep } from "./next-step";
import { ShareBar } from "./share-bar";

interface ReportViewProps {
  id: string;
  data: ReportData;
  createdAt: string;
}

export function ReportView({ id, data, createdAt }: ReportViewProps) {
  const created = new Date(createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const shareText =
    data.band === "low"
      ? "I checked my LLM costs with Cutline and I am already running lean. Check yours:"
      : `My LLM bill could drop by ${formatUsd(data.annualSavings)} a year. Check yours:`;

  return (
    <div className="mx-auto max-w-3xl px-6 pb-24">
      <nav className="flex items-center justify-between py-6" aria-label="Report">
        <Link
          href="/"
          className="font-display text-xl text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moss"
        >
          Cutline
        </Link>
        <Link
          href="/"
          className="rounded-full border border-sand px-5 py-2 text-sm text-ink hover:bg-sand/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
        >
          Check your own
        </Link>
      </nav>

      <main>
        <Headline data={data} />

        {data.unverifiedPrices ? (
          <p className="rounded-lg bg-sand/60 px-4 py-3 text-sm text-ink">
            A few prices in this report are still waiting for a fresh check
            against the provider&rsquo;s page, so treat those lines as approximate.
          </p>
        ) : null}

        <section aria-labelledby="levers-heading" className="py-12">
          <h2 id="levers-heading" className="font-display text-3xl">
            Where the savings come from
          </h2>
          <div className="mt-8 rounded-2xl border border-sand bg-white/60 p-6 sm:p-8">
            <LeverChart current={data.currentMonthly} byLever={data.byLever} />
          </div>
        </section>

        <LineBreakdown data={data} />
        <NextStep data={data} reportId={id} />
        <Assumptions data={data} />

        <section aria-labelledby="share-heading" className="border-t border-sand pt-10">
          <h2 id="share-heading" className="font-display text-2xl">
            Share this report
          </h2>
          <p className="mt-2 mb-6 text-sm text-muted">
            Anyone with the link sees the models, volumes and savings. No email
            or company name is ever shown. Created {created}.
          </p>
          <ShareBar path={`/r/${id}`} serverOrigin={siteUrl()} text={shareText} />
        </section>
      </main>
    </div>
  );
}