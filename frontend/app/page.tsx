import Link from "next/link";
import { getAreas } from "@/lib/api";
import { inr, longDate } from "@/lib/format";

export const revalidate = 3600; // keep in step with REVALIDATE_SECONDS in lib/api.ts

export default async function Home() {
  const areas = await getAreas();
  return (
    <>
      <section className="hero">
        <h1>Where will property prices move next?</h1>
        <p className="lede">
          Uplift tracks property rates alongside the metro lines, roads and redevelopment that change them, starting
          with Mumbai. Every number links to its public source.
        </p>
      </section>

      <section aria-labelledby="areas-heading">
        <h2 id="areas-heading">Area reports</h2>
        <ul className="area-list">
          {areas.map((a) => (
            <li key={a.slug} className="card">
              <h3>
                <Link href={`/areas/${a.slug}`}>
                  {a.name}, {a.city}
                </Link>
              </h3>
              <p>{a.summary}</p>
              <p className="meta">
                Avg asking {inr(a.asking_psf)}/sq ft · {a.signals_under_construction} projects under construction ·
                Updated {longDate(a.updated_at)}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
