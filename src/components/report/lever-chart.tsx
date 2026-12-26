import { formatUsd } from "@/app/lib/format";
import type { LeverKey } from "@/app/engine/types";
import { waterfallRows } from "@/app/lib/waterfall";

interface LeverChartProps {
  current: number;
  byLever: Record<LeverKey, number>;
}

const WIDTH = 640;
const LABEL = 172;
const VALUE = 100;
const BAR_W = WIDTH - LABEL - VALUE;
const ROW = 46;
const BAR_H = 22;
const PAD = 8;

const FILL = {
  today: "fill-muted",
  saving: "fill-moss",
  after: "fill-ink",
} as const;

export function LeverChart({ current, byLever }: LeverChartProps) {
  if (current <= 0) return null;
  const rows = waterfallRows(current, byLever);
  const height = rows.length * ROW + PAD * 2;

  return (
    <figure>
      <svg
        viewBox={`0 0 ${WIDTH} ${height}`}
        role="img"
        aria-labelledby="lever-chart-title lever-chart-desc"
        className="h-auto w-full"
      >
        <title id="lever-chart-title">Where the savings come from</title>
        <desc id="lever-chart-desc">
          A waterfall from today&rsquo;s monthly spend down to the optimised spend,
          one bar per pricing lever.
        </desc>
        {rows.map((row, index) => {
          const y = PAD + index * ROW;
          const x = LABEL + (row.start / current) * BAR_W;
          const width = Math.max(2, ((row.end - row.start) / current) * BAR_W);
          const fill =
            row.kind === "saving"
              ? FILL.saving
              : row.key === "today"
                ? FILL.today
                : FILL.after;
          return (
            <g key={row.key}>
              <text
                x={0}
                y={y + BAR_H / 2 + 5}
                fontSize={14}
                className="fill-ink"
              >
                {row.label}
              </text>
              <rect x={x} y={y} width={width} height={BAR_H} rx={4} className={fill} />
              <text
                x={WIDTH}
                y={y + BAR_H / 2 + 5}
                fontSize={14}
                textAnchor="end"
                className="fill-ink"
              >
                {row.kind === "saving" ? `−${formatUsd(row.value)}` : formatUsd(row.value)}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">
        <table>
          <caption>Monthly spend by step</caption>
          <thead>
            <tr>
              <th scope="col">Step</th>
              <th scope="col">Amount</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                <th scope="row">{row.label}</th>
                <td>{formatUsd(row.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figcaption>
    </figure>
  );
}