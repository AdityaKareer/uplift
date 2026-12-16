import type { MetadataRoute } from "next";
import { getAreas, siteUrl } from "@/lib/api";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const areas = await getAreas();
  return [
    { url: siteUrl("/"), changeFrequency: "weekly", priority: 1 },
    ...areas.map((a) => ({
      url: siteUrl(`/areas/${a.slug}`),
      lastModified: a.updated_at,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
