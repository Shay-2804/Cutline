import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReportView } from "@/components/report/report-view";
import { formatUsd } from "@/app/lib/format";
import { getPublicReport } from "@/app/lib/reports";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const report = await getPublicReport(id);

  if (!report) {
    return { title: "Report not found | Cutline", robots: { index: false } };
  }

  const { data } = report;
  const lean = data.band === "low";
  const title = lean
    ? "Already running lean | Cutline"
    : `${formatUsd(data.annualSavings)} a year in LLM savings | Cutline`;
  const description = lean
    ? "An honest LLM cost check: this stack is already efficient."
    : `LLM spend could fall from ${formatUsd(data.currentMonthly)} to ${formatUsd(data.optimisedMonthly)} a month. See where the savings come from.`;

  return {
    title,
    description,
    robots: { index: false, follow: false },
        openGraph: {
      siteName: "Cutline",
      title,
      description,
      type: "website",
      images: [
        {
          url: `/r/${id}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: "Cutline LLM cost report",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/r/${id}/opengraph-image`],
    },
  };
}

export default async function ReportPage({ params }: PageProps) {
  const { id } = await params;
  const report = await getPublicReport(id);
  if (!report) notFound();

  return (
    <ReportView id={report.id} data={report.data} createdAt={report.createdAt} />
  );
}