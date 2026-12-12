/**
 * Grouped bar chart for MDX articles — pure SVG, no JavaScript, no
 * dependencies. Colours come from the site's Tailwind tokens only
 * (fill-emerald / fill-gold / fill-navy / fill-slate, assigned by series
 * index), so no hard-coded hex lives here.
 *
 * Data arrives as a JSON string in the `data` prop — next-mdx-remote v6
 * drops JSX expression props (arrays/objects/numbers), so only string
 * props survive from MDX. Format:
 *   {"series":["A","B"],"groups":[{"label":"G1","values":[10,20]}]}
 *
 * Data is illustrative unless the caption says otherwise — the `note`
 * prop carries that label, and every chart must have one.
 */
type BarChartData = {
  series: string[];
  groups: { label: string; values: number[] }[];
};

type BarChartProps = {
  caption: string;
  data: string;
  unit?: string;
  note?: string;
};

const SERIES_FILLS = ["fill-emerald", "fill-gold", "fill-navy", "fill-slate"];

export default function BarChart({
  caption,
  data,
  unit = "%",
  note,
}: BarChartProps) {
  let parsed: BarChartData | null = null;
  try {
    const candidate = JSON.parse(data) as BarChartData;
    if (
      Array.isArray(candidate.series) &&
      Array.isArray(candidate.groups) &&
      candidate.groups.every(
        (g) =>
          typeof g.label === "string" &&
          Array.isArray(g.values) &&
          g.values.every((v) => typeof v === "number"),
      )
    ) {
      parsed = candidate;
    }
  } catch {
    parsed = null;
  }
  if (!parsed) return null;

  const { series, groups } = parsed;
  const allValues = groups.flatMap((g) => g.values);
  const maxValue = Math.max(...allValues, 0);
  const max = Math.max(25, Math.ceil(maxValue / 25) * 25);

  const width = 640;
  const height = 340;
  const plotTop = 24;
  const plotHeight = 240;
  const plotBottom = plotTop + plotHeight;
  const plotLeft = 48;
  const plotWidth = width - plotLeft - 16;

  const groupSlot = plotWidth / groups.length;
  const barWidth = Math.min(36, (groupSlot - 24) / series.length);
  const groupWidth = barWidth * series.length;

  const yFor = (value: number) => plotBottom - (value / max) * plotHeight;
  const gridSteps = [0, 0.25, 0.5, 0.75, 1];

  return (
    <figure className="my-8 rounded-xl border border-sage bg-white p-4 sm:p-6">
      <figcaption className="font-display text-lg font-bold text-navy">
        {caption}
      </figcaption>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${caption}. ${groups
          .map(
            (g) =>
              `${g.label}: ${g.values
                .map((v, i) => `${series[i]} ${v}${unit}`)
                .join(", ")}`,
          )
          .join("; ")}`}
        className="chart-svg-bars mt-4 w-full"
      >
        {gridSteps.map((step) => {
          const y = plotBottom - step * plotHeight;
          const value = Math.round(step * max);
          return (
            <g key={step}>
              <line
                x1={plotLeft}
                y1={y}
                x2={width - 16}
                y2={y}
                className="stroke-sage"
                strokeWidth={step === 0 ? 1.5 : 1}
              />
              <text
                x={plotLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize={12}
                className="fill-slate"
              >
                {value}
                {unit}
              </text>
            </g>
          );
        })}

        {groups.map((group, gi) => {
          const groupX = plotLeft + gi * groupSlot + (groupSlot - groupWidth) / 2;
          return (
            <g key={group.label}>
              {group.values.map((value, si) => {
                const x = groupX + si * barWidth;
                const y = yFor(value);
                return (
                  <g key={si}>
                    <rect
                      x={x}
                      y={y}
                      width={barWidth - 4}
                      height={Math.max(0, plotBottom - y)}
                      rx={2}
                      className={SERIES_FILLS[si % SERIES_FILLS.length]}
                    />
                    <text
                      x={x + (barWidth - 4) / 2}
                      y={y - 6}
                      textAnchor="middle"
                      fontSize={12}
                      fontWeight={600}
                      className="fill-navy"
                    >
                      {value}
                      {unit}
                    </text>
                  </g>
                );
              })}
              <text
                x={groupX + groupWidth / 2}
                y={plotBottom + 20}
                textAnchor="middle"
                fontSize={13}
                fontWeight={600}
                className="fill-navy"
              >
                {group.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
        {series.map((label, si) => (
          <span key={label} className="inline-flex items-center gap-2 text-sm text-slate">
            <span
              aria-hidden="true"
              className={`inline-block h-3 w-3 rounded-sm ${SERIES_FILLS[si % SERIES_FILLS.length]}`}
            />
            {label}
          </span>
        ))}
      </div>

      {note && (
        <p className="mt-3 text-sm leading-relaxed text-slate/80">{note}</p>
      )}
    </figure>
  );
}
