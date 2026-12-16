"""Data models for Uplift area reports.

Every figure carries a ``source_id`` that points into the area's ``sources`` list,
so the frontend can always show where a number came from.
"""

from __future__ import annotations

from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, HttpUrl, computed_field, model_validator

SQFT_PER_SQM = 10.764

SignalStatus = Literal["Operational", "Under construction", "Active", "Announced", "Planned"]


class Figure(BaseModel):
    value: float
    period: str
    source_id: str


class ReadyReckoner(BaseModel):
    low_per_sqm: float
    high_per_sqm: float
    change_pct: float
    fiscal_year: str
    source_id: str

    @computed_field  # type: ignore[prop-decorator]
    @property
    def low_per_sqft(self) -> int:
        return round(self.low_per_sqm / SQFT_PER_SQM)

    @computed_field  # type: ignore[prop-decorator]
    @property
    def high_per_sqft(self) -> int:
        return round(self.high_per_sqm / SQFT_PER_SQM)


class RentalYield(BaseModel):
    low_pct: float
    high_pct: float
    period: str
    source_id: str


class Headline(BaseModel):
    asking_psf: Figure
    registered_psf: Figure
    registered_deals: Figure
    registered_value_cr: Figure
    ready_reckoner: ReadyReckoner
    rental_yield: RentalYield


class MicroMarket(BaseModel):
    name: str
    asking_psf: float
    yoy_pct: float | None = None
    source_id: str


class TrendPoint(BaseModel):
    period: str = Field(pattern=r"^\d{4}-\d{2}$", description="YYYY-MM")
    asking_psf: float
    source_id: str


class YearPoint(BaseModel):
    year: int
    avg_psf: float
    source_id: str


class AltView(BaseModel):
    label: str
    value_pct: float
    source_id: str


class Signal(BaseModel):
    id: str
    name: str
    type: str
    status: SignalStatus
    timeline: str
    detail: str
    source_id: str


class Source(BaseModel):
    id: str
    name: str
    url: HttpUrl | None = None
    accessed: date


class Area(BaseModel):
    slug: str = Field(pattern=r"^[a-z0-9-]+$")
    name: str
    city: str
    state: str
    country: str = "IN"
    updated_at: date
    summary: str
    headline: Headline
    micromarkets: list[MicroMarket] = []
    price_trend: list[TrendPoint] = []
    long_run: list[YearPoint] = []
    alt_views: list[AltView] = []
    signals: list[Signal] = []
    checklist: list[str] = []
    sources: list[Source]

    @model_validator(mode="after")
    def every_source_id_resolves(self) -> "Area":
        """Refuse to load an area whose figures point at a source that isn't listed."""
        known = {s.id for s in self.sources}
        used: set[str] = set()
        h = self.headline
        used.update(
            {
                h.asking_psf.source_id,
                h.registered_psf.source_id,
                h.registered_deals.source_id,
                h.registered_value_cr.source_id,
                h.ready_reckoner.source_id,
                h.rental_yield.source_id,
            }
        )
        for group in (self.micromarkets, self.price_trend, self.long_run, self.alt_views, self.signals):
            used.update(item.source_id for item in group)
        missing = used - known
        if missing:
            raise ValueError(f"{self.slug}: unknown source ids {sorted(missing)}")
        return self

    @computed_field  # type: ignore[prop-decorator]
    @property
    def signals_under_construction(self) -> int:
        return sum(1 for s in self.signals if s.status == "Under construction")


class AreaSummary(BaseModel):
    slug: str
    name: str
    city: str
    state: str
    updated_at: date
    summary: str
    asking_psf: float
    signals_under_construction: int
