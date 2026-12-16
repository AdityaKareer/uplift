import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArea, getAreas, siteUrl } from "@/lib/api";
import { buildFaq } from "@/lib/faq";
import { inr, longDate, num, pct, shortMonthLabel } from "@/lib/format";
import type { Area } from "@/lib/types";
import { JsonLd } from "@/components/JsonLd";
import { LineChart } from "@/components/LineChart";
import { MicroMarketChart } from "@/components/MicroMarketChart";
import { SignalsTable } from "@/components/SignalsTable";
import { SourceRef } from "@/components/SourceRef";

export const revalidate = 3600; // keep in step with REVALIDATE_SECONDS in lib/api.ts
// New areas added to the API get their page on first request, then are cached.
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const areas = await getAreas();
  return areas.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const area = await getArea(slug);
  if (!area) return { title: "Area not found" };
  const h = area.headline;
  const title = `${area.name}, ${area.city} property rates and infrastructure (${area.updated_at.slice(0, 4)})`;
  const description = `${area.name} homes list at about ${inr(h.asking_psf.value)}/sq ft; registered deals average ${inr(h.registered_psf.value)}/sq ft. ${area.signals_under_construction} nearby projects under construction. Sourced, updated ${longDate(area.updated_at)}.`;
  const url = siteUrl(`/areas/${area.slug}`);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "article", modifiedTime: area.updated_at },
  };
}

function structuredData(area: Area) {
  const url = siteUrl(`/areas/${area.slug}`);
  const faq = buildFaq(area);
  const place = {
    "@type": "Place",
    "@id": `${url}#place`,
    name: `${area.name}, ${area.city}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: area.city,
      addressRegion: area.state,
      addressCountry: area.country,
    },
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Uplift", item: siteUrl("/") },
          { "@type": "ListItem", position: 2, name: area.name, item: url },
        ],
      },
      place,
      {
        "@type": "Dataset",
        "@id": `${url}#dataset`,
        name: `${area.name}, ${area.city}: property rates and infrastructure signals`,
        description: area.summary,
        url,
        dateModified: area.updated_at,
        isAccessibleForFree: true,
        creator: { "@type": "Organization", name: "Uplift" },
        spatialCoverage: { "@id": `${url}#place` },
        variableMeasured: [
          "Average asking price per sq ft",
          "Average registered deal rate per sq ft",
          "Ready reckoner rate per sq m",
          "Gross rental yield",
        ],
        citation: area.sources.map((s) => (s.url ? { "@type": "CreativeWork", name: s.name, url: s.url } : s.name)),
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
    ],
  };
}

export default async function AreaPage({ params }: Props) {
  const { slug } = await params;
  const area = await getArea(slug);
  if (!area) notFound();

  const h = area.headline;
  const rr = h.ready_reckoner;
  const faq = buildFaq(area);
  const sorted = [...area.micromarkets].sort((a, b) => b.asking_psf - a.asking_psf);

  return (
    <article className="area">
      <JsonLd data={structuredData(area)} />

      <nav aria-label="Breadcrumb" className="crumbs">
        <Link href="/">Uplift</Link> <span aria-hidden>›</span> <span>{area.name}</span>
      </nav>

      <header>
        <p className="eyebrow">Area report · {area.city}, {area.state}</p>
        <h1>{area.name}, {area.city}</h1>
        <p className="lede">
          Homes in {area.name} are listed at about <strong>{inr(h.asking_psf.value)}</strong> per sq ft, while registered
          deals averaged <strong>{inr(h.registered_psf.value)}</strong>. {area.signals_under_construction} of the{" "}
          {area.signals.length} signals tracked here are still under construction, so most of the connectivity upside is
          still ahead.
        </p>
        <p className="updated">
          Updated <time dateTime={area.updated_at}>{longDate(area.updated_at)}</time>
        </p>
      </header>

      <section aria-labelledby="key-facts" className="key-facts">
        <h2 id="key-facts">Key facts</h2>
        <ul>
          <li>
            Average asking price: {inr(h.asking_psf.value)} per sq ft ({h.asking_psf.period}).
          </li>
          <li>
            Registered deals: {num(h.registered_deals.value)} worth ₹{num(h.registered_value_cr.value)} crore at an
            average {inr(h.registered_psf.value)} per sq ft ({h.registered_psf.period}).
          </li>
          <li>
            Ready reckoner FY {rr.fiscal_year}: {inr(rr.low_per_sqft)} to {inr(rr.high_per_sqft)} per sq ft by
            sub-zone, {pct(rr.change_pct, 0)} change from last year.
          </li>
          {sorted.length ? (
            <li>
              Most expensive micro-market: {sorted[0].name} ({inr(sorted[0].asking_psf)}/sq ft). Most affordable:{" "}
              {sorted[sorted.length - 1].name} ({inr(sorted[sorted.length - 1].asking_psf)}/sq ft).
            </li>
          ) : null}
          <li>
            Gross rental yield: {h.rental_yield.low_pct}% to {h.rental_yield.high_pct}%.
          </li>
        </ul>
      </section>

      <section aria-labelledby="rates" className="stats">
        <h2 id="rates" className="visually-hidden">Rates</h2>
        <div className="stat">
          <h3>Average asking price</h3>
          <p className="big">{inr(h.asking_psf.value)}</p>
          <p className="sub">per sq ft, listed prices</p>
          <SourceRef id={h.asking_psf.source_id} sources={area.sources} period={h.asking_psf.period} />
        </div>
        <div className="stat">
          <h3>Registered deal rate</h3>
          <p className="big">{inr(h.registered_psf.value)}</p>
          <p className="sub">
            per sq ft across {num(h.registered_deals.value)} deals worth ₹{num(h.registered_value_cr.value)} crore
          </p>
          <SourceRef id={h.registered_psf.source_id} sources={area.sources} period={h.registered_psf.period} />
        </div>
        <div className="stat">
          <h3>Ready reckoner (official minimum)</h3>
          <p className="big range">
            {inr(rr.low_per_sqft)}–{num(rr.high_per_sqft)}
          </p>
          <p className="sub">
            per sq ft by sub-zone ({inr(rr.low_per_sqm)} to {inr(rr.high_per_sqm)} per sq m); {pct(rr.change_pct, 0)}{" "}
            for FY {rr.fiscal_year}
          </p>
          <SourceRef id={rr.source_id} sources={area.sources} period={`FY ${rr.fiscal_year}`} />
        </div>
        <div className="stat">
          <h3>Gross rental yield</h3>
          <p className="big">
            {h.rental_yield.low_pct}–{h.rental_yield.high_pct}%
          </p>
          <p className="sub">annual rent as a share of price</p>
          <SourceRef id={h.rental_yield.source_id} sources={area.sources} period={h.rental_yield.period} />
        </div>
      </section>

      {area.micromarkets.length ? (
        <section aria-labelledby="micro">
          <h2 id="micro">Asking price by micro-market</h2>
          <p className="section-note">
            Average listed price per sq ft, with the change over the past year where the source gives one.
          </p>
          <MicroMarketChart rows={area.micromarkets} overall={h.asking_psf.value} areaName={area.name} />
          <SourceRef id={area.micromarkets[0].source_id} sources={area.sources} />
        </section>
      ) : null}

      <section aria-labelledby="trend">
        <h2 id="trend">How prices have moved</h2>
        <p className="section-note">Two series from different sources, so read the shape, not the exact gap between them.</p>
        <div className="two-col">
          {area.price_trend.length ? (
            <div>
              <h3>Recent readings</h3>
              <LineChart
                title="Average asking price per sq ft"
                points={area.price_trend.map((p) => ({
                  label: shortMonthLabel(p.period),
                  value: p.asking_psf,
                  t: Date.UTC(+p.period.slice(0, 4), +p.period.slice(5, 7) - 1, 1),
                }))}
              />
              <SourceRef id={area.price_trend[0].source_id} sources={area.sources} />
            </div>
          ) : null}
          {area.long_run.length ? (
            <div>
              <h3>Since {area.long_run[0].year}</h3>
              <LineChart
                title="Average listed price per sq ft by year"
                points={area.long_run.map((p) => ({ label: String(p.year), value: p.avg_psf, t: Date.UTC(p.year, 0, 1) }))}
              />
              <SourceRef id={area.long_run[0].source_id} sources={area.sources} />
            </div>
          ) : null}
        </div>
        {area.alt_views.map((v) => (
          <p key={v.label} className="note">
            Sources don&apos;t all agree: {v.label.toLowerCase()} is {pct(v.value_pct, 2)} per{" "}
            {area.sources.find((s) => s.id === v.source_id)?.name.split(":")[0] ?? v.source_id}. Treat any single number
            as indicative.
          </p>
        ))}
      </section>

      {area.signals.length ? (
        <section aria-labelledby="signals">
          <h2 id="signals">Signals nearby</h2>
          <p className="section-note">
            Infrastructure and development that could move prices. Timelines often slip, so dates are targets, not
            promises.
          </p>
          <SignalsTable signals={area.signals} sources={area.sources} />
        </section>
      ) : null}

      <section aria-labelledby="faq" className="faq">
        <h2 id="faq">Common questions about {area.name}</h2>
        {faq.map((f) => (
          <details key={f.question}>
            <summary>
              <h3>{f.question}</h3>
            </summary>
            <p>{f.answer}</p>
          </details>
        ))}
      </section>

      {area.checklist.length ? (
        <section aria-labelledby="checklist">
          <h2 id="checklist">Before you buy here</h2>
          <ul className="checklist">
            {area.checklist.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <aside className="disclaimer">
        <strong>Indicative information only.</strong> Compiled from the public sources below. Not financial, legal or
        investment advice, and not an offer to buy or sell any property. Prices change; verify every figure before you
        act on it.
      </aside>

      <section aria-labelledby="sources" className="sources">
        <h2 id="sources">Sources</h2>
        <ol>
          {area.sources.map((s) => (
            <li key={s.id} id={`source-${s.id}`}>
              {s.url ? (
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.name}
                </a>
              ) : (
                s.name
              )}{" "}
              <span className="accessed">(accessed {longDate(s.accessed)})</span>
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}
