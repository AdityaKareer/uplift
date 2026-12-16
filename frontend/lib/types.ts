// Mirrors backend/app/models.py. Keep the two in step.

export type Figure = { value: number; period: string; source_id: string };

export type ReadyReckoner = {
  low_per_sqm: number;
  high_per_sqm: number;
  low_per_sqft: number;
  high_per_sqft: number;
  change_pct: number;
  fiscal_year: string;
  source_id: string;
};

export type RentalYield = { low_pct: number; high_pct: number; period: string; source_id: string };

export type Headline = {
  asking_psf: Figure;
  registered_psf: Figure;
  registered_deals: Figure;
  registered_value_cr: Figure;
  ready_reckoner: ReadyReckoner;
  rental_yield: RentalYield;
};

export type MicroMarket = { name: string; asking_psf: number; yoy_pct: number | null; source_id: string };
export type TrendPoint = { period: string; asking_psf: number; source_id: string };
export type YearPoint = { year: number; avg_psf: number; source_id: string };
export type AltView = { label: string; value_pct: number; source_id: string };

export type SignalStatus = "Operational" | "Under construction" | "Active" | "Announced" | "Planned";

export type Signal = {
  id: string;
  name: string;
  type: string;
  status: SignalStatus;
  timeline: string;
  detail: string;
  source_id: string;
};

export type Source = { id: string; name: string; url: string | null; accessed: string };

export type Area = {
  slug: string;
  name: string;
  city: string;
  state: string;
  country: string;
  updated_at: string;
  summary: string;
  headline: Headline;
  micromarkets: MicroMarket[];
  price_trend: TrendPoint[];
  long_run: YearPoint[];
  alt_views: AltView[];
  signals: Signal[];
  checklist: string[];
  sources: Source[];
  signals_under_construction: number;
};

export type AreaSummary = {
  slug: string;
  name: string;
  city: string;
  state: string;
  updated_at: string;
  summary: string;
  asking_psf: number;
  signals_under_construction: number;
};
