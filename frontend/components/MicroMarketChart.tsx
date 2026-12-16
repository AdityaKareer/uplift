import type { MicroMarket } from "@/lib/types";
import { inr, pct } from "@/lib/format";

/**
 * Horizontal bar chart built from plain HTML, rendered on the server: no client
 * JavaScript, text stays readable at any width, and every label is crawlable.
 */
export function MicroMarketChart({
  rows,
  overall,
  areaName,
}: {
  rows: MicroMarket[];
  overall?: number;
  areaName: string;
}) {
  const data = [...rows].sort((a, b) => b.asking_psf - a.asking_psf);
  const max = Math.max(...data.map((d) => d.asking_psf), overall ?? 0);
  const share = (v: number) => `${((v / max) * 100).toFixed(2)}%`;

  return (
    <figure className="bars" aria-label="Average asking price per sq ft by micro-market">
      <ol>
        {data.map((d) => (
          <li key={d.name} className="bar-row">
            <span className="bar-name">{d.name}</span>
            <span className="bar-track" aria-hidden="true">
              <span className="bar-fill" style={{ width: share(d.asking_psf) }} />
              {overall ? <span className="bar-ref" style={{ left: share(overall) }} /> : null}
            </span>
            <span className="bar-value">
              {inr(d.asking_psf)}
              {d.yoy_pct == null ? null : (
                <span className={d.yoy_pct >= 0 ? "up" : "down"}> {pct(d.yoy_pct)}</span>
              )}
            </span>
          </li>
        ))}
      </ol>
      {overall ? (
        <figcaption>
          Dashed line: {areaName} average, {inr(overall)} per sq ft. Changes are over the past year.
        </figcaption>
      ) : null}
    </figure>
  );
}
