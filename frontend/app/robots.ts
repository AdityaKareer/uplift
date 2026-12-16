import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/api";

// Search engines and AI crawlers are welcome: being cited is the point.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: siteUrl("/sitemap.xml"),
  };
}
