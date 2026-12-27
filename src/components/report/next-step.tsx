import type { ReportData } from "@/app/engine/report";
import { formatUsd } from "@/app/lib/format";
import { LeadForm } from "./lead-form";

interface NextStepProps {
  data: ReportData;
  reportId: string;
}

export function NextStep({ data, reportId }: NextStepProps) {
  const high = data.band === "high";
  const low = data.band === "low";

  const heading = high
    ? "This is worth acting on"
    : low
      ? "Nothing to fix right now"
      : "Keep this report";

  const body = high
    ? `At ${formatUsd(data.monthlySavings)} a month, a short call with Meterline is worth it. Meterline sells committed capacity at a discount and runs a gateway that sends each request to the cheapest model that can handle it, which is how teams capture the rest of this.`
    : low
      ? "Prices drop often. Leave your email and we will tell you when something cheaper appears for your stack."
      : "Save the report to your inbox so you can share it with your team or check it again after your next release.";

  return (
    <section
      id="save"
      aria-labelledby="next-heading"
      className="relative rounded-2xl border border-sand bg-paper p-6 sm:p-10"
    >
      <h2 id="next-heading" className="font-display text-3xl">
        {heading}
      </h2>
      <p className="mt-3 max-w-2xl text-pretty text-muted">{body}</p>
      <LeadForm reportId={reportId} band={data.band} />
    </section>
  );
}