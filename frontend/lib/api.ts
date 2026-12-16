import type { Area, AreaSummary } from "./types";

const API_URL = process.env.UPLIFT_API_URL ?? "http://localhost:8000";

// Pages are regenerated at most once an hour (incremental static regeneration),
// so search engines always get fully rendered HTML and the API isn't hit per visit.
export const REVALIDATE_SECONDS = 3600;

async function getJson<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API_URL}${path}`, { next: { revalidate: REVALIDATE_SECONDS } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Uplift API ${path} failed with ${res.status}`);
  return (await res.json()) as T;
}

export async function getAreas(): Promise<AreaSummary[]> {
  return (await getJson<AreaSummary[]>("/api/areas")) ?? [];
}

export async function getArea(slug: string): Promise<Area | null> {
  return getJson<Area>(`/api/areas/${encodeURIComponent(slug)}`);
}

export function siteUrl(path = ""): string {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return `${base}${path}`;
}
