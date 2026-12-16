import { getArea, getAreas, siteUrl } from "@/lib/api";
import { buildFaq } from "@/lib/faq";

export const revalidate = 3600;

/**
 * /llms.txt: a plain-text map of the site for AI assistants and answer engines
 * (the llms.txt convention). Lists each area with its headline facts and link.
 */
export async function GET() {
  const summaries = await getAreas();
  const lines: string[] = [
    "# Uplift",
    "",
    "> Area reports for Indian property markets: asking and registered rates, ready reckoner values, and the infrastructure projects that move prices. Every figure on the site links to a public source. Indicative information, not financial advice.",
    "",
    "## Areas",
    "",
  ];
  for (const s of summaries) {
    const area = await getArea(s.slug);
    if (!area) continue;
    lines.push(`### [${area.name}, ${area.city}](${siteUrl(`/areas/${area.slug}`)})`, "");
    lines.push(`Updated ${area.updated_at}. ${area.summary}`, "");
    for (const f of buildFaq(area)) lines.push(`- ${f.question} ${f.answer}`);
    lines.push("");
  }
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
