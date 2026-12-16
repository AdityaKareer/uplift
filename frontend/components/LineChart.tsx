import { inr } from "@/lib/format";

type Point = { label: string; value: number; t: number };

/** Server-rendered SVG line chart with a value printed at each point. */
export function LineChart({ points, title }: { points: Point[]; title: string }) {
  if (!points.length) return null;
  const data = [...points].sort((a, b) => a.t - b.t);
  const W = 520;
  const H = 240;
  const m = { l: 72, r: 24, t: 30, b: 34 };
  const inset = 34; // keep the first and last points clear of the axis labels
  const tMin = data[0].t;
  const tMax = data[data.length - 1].t;
  const vMin = Math.min(...data.map((d) => d.value));
  const vMax = Math.max(...data.map((d) => d.value));
  const pad = (vMax - vMin) * 0.2 || vMax * 0.05;
  const lo = Math.floor((vMin - pad) / 1000) * 1000;
  const hi = Math.ceil((vMax + pad) / 1000) * 1000;
  const x = (t: number) => (tMax === tMin ? (m.l + W - m.r) / 2 : m.l + inset + ((t - tMin) / (tMax - tMin)) * (W - m.l - m.r - 2 * inset));
  const y = (v: number) => m.t + (1 - (v - lo) / (hi - lo)) * (H - m.t - m.b);
  const step = (hi - lo) / 4;
  const ticks = [0, 1, 2, 3, 4].map((i) => lo + i * step);
  const path = data.map((d, i) => `${i ? "L" : "M"}${x(d.t).toFixed(1)},${y(d.value).toFixed(1)}`).join(" ");
  const k = (v: number) => `₹${(v / 1000).toFixed(v % 1000 ? 1 : 0)}k`;

  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: ${data.map((d) => `${d.label} ${inr(d.value)}`).join(", ")}`}>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={m.l} x2={W - m.r} y1={y(v)} y2={y(v)} className="grid" />
            <text x={m.l - 8} y={y(v)} dy="0.35em" textAnchor="end" className="tick">
              {k(v)}
            </text>
          </g>
        ))}
        <path d={path} className="line" />
        {data.map((d) => (
          <g key={d.label}>
            <title>{`${d.label}: ${inr(d.value)} per sq ft`}</title>
            <circle cx={x(d.t)} cy={y(d.value)} r={4.5} className="dot" />
            <text x={x(d.t)} y={y(d.value) - 11} textAnchor="middle" className="value">
              {`₹${(d.value / 1000).toFixed(1)}k`}
            </text>
            <text x={x(d.t)} y={H - 10} textAnchor="middle" className="tick">
              {d.label}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
