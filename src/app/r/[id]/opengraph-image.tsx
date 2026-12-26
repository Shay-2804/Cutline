import { ImageResponse } from "next/og";
import { headlineChange } from "@/app/engine/report";
import { formatUsd } from "@/app/lib/format";
import { getPublicReport } from "@/app/lib/reports";

export const alt = "Cutline LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

interface ImageProps {
  params: Promise<{ id: string }>;
}

const INK = "#1c1b19";
const MOSS = "#2f5d50";
const MUTED = "#6b675f";
const PAPER = "#faf8f4";
const SAND = "#e9e4da";

export default async function Image({ params }: ImageProps) {
  const { id } = await params;
  const report = await getPublicReport(id);
  const data = report?.data ?? null;
  const lean = data?.band === "low";
  const change = data ? headlineChange(data) : null;

  const big = !data
    ? "Know what your LLM bill should be"
    : lean
      ? "Already running lean"
      : formatUsd(data.annualSavings);
  const unit = data && !lean ? "a year" : "";
  const sub = !data
    ? "A free, honest cost check for LLM workloads"
    : lean
      ? `Estimated waste: ${formatUsd(data.monthlySavings)} a month`
      : `could be saved on a ${formatUsd(data.currentMonthly)} a month LLM bill`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: PAPER,
          padding: "72px 80px",
          color: INK,
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 30,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: MUTED,
          }}
        >
          Cutline
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "baseline" }}>
            <div
              style={{
                display: "flex",
                fontSize: data && !lean ? 168 : 110,
                fontWeight: 700,
                lineHeight: 1,
                color: MOSS,
              }}
            >
              {big}
            </div>
            {unit ? (
              <div style={{ display: "flex", fontSize: 52, marginLeft: 24, color: MUTED }}>
                {unit}
              </div>
            ) : null}
          </div>
          <div style={{ display: "flex", fontSize: 38, marginTop: 28, color: MUTED }}>
            {sub}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: `2px solid ${SAND}`,
            paddingTop: 28,
            fontSize: 30,
          }}
        >
          <div style={{ display: "flex" }}>{change ?? "Check your own stack"}</div>
          <div style={{ display: "flex", color: MUTED }}>Free cost check</div>
        </div>
      </div>
    ),
    { ...size },
  );
}