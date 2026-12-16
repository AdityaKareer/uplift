import type { Area } from "./types";
import { inr, num, pct } from "./format";

export type FaqItem = { question: string; answer: string };

/**
 * Questions people (and AI answer engines) actually ask about an area, answered
 * from the same data the page shows. Answers lead with the number, then the source.
 */
export function buildFaq(area: Area): FaqItem[] {
  const h = area.headline;
  const where = `${area.name}, ${area.city}`;
  const src = (id: string) => area.sources.find((s) => s.id === id)?.name.split(":")[0] ?? "public sources";
  const items: FaqItem[] = [];

  items.push({
    question: `What is the average property price in ${where}?`,
    answer: `Listed homes in ${area.name} averaged about ${inr(h.asking_psf.value)} per sq ft (${h.asking_psf.period}, ${src(h.asking_psf.source_id)}). Registered deals averaged ${inr(h.registered_psf.value)} per sq ft over ${h.registered_psf.period}, across ${num(h.registered_deals.value)} transactions.`,
  });

  const rr = h.ready_reckoner;
  items.push({
    question: `What is the ready reckoner rate in ${where} for ${rr.fiscal_year}?`,
    answer: `Residential ready reckoner rates in ${area.name} range from ${inr(rr.low_per_sqm)} to ${inr(rr.high_per_sqm)} per sq m (about ${inr(rr.low_per_sqft)} to ${inr(rr.high_per_sqft)} per sq ft) depending on sub-zone, a ${pct(rr.change_pct, 0)} change for FY ${rr.fiscal_year}. Check the exact sub-zone on the IGR Maharashtra eASR portal.`,
  });

  if (area.micromarkets.length) {
    const sorted = [...area.micromarkets].sort((a, b) => b.asking_psf - a.asking_psf);
    const top = sorted[0];
    const low = sorted[sorted.length - 1];
    items.push({
      question: `Which parts of ${area.name} are most and least expensive?`,
      answer: `${top.name} is the most expensive micro-market at about ${inr(top.asking_psf)} per sq ft; ${low.name} is the most affordable at about ${inr(low.asking_psf)} per sq ft (listed prices, ${src(top.source_id)}).`,
    });
  }

  const building = area.signals.filter((s) => s.status === "Under construction");
  if (building.length) {
    items.push({
      question: `What infrastructure is coming to ${where}?`,
      answer: `${building.length} projects near ${area.name} are under construction: ${building.map((s) => `${s.name} (${s.timeline})`).join("; ")}.`,
    });
  }

  const y = h.rental_yield;
  items.push({
    question: `What rental yield can you expect in ${area.name}?`,
    answer: `Gross rental yields in ${area.name} are about ${y.low_pct}% to ${y.high_pct}% a year (${y.period}, ${src(y.source_id)}).`,
  });

  return items;
}
