"""Loads area reports from JSON files.

For the MVP each area is one JSON file in ``data/areas``. Swap this module for a
database (Postgres, SQLite) once data is collected automatically; the API layer
doesn't need to change.
"""

from __future__ import annotations

import json
import os
from functools import lru_cache
from pathlib import Path

from .models import Area, AreaSummary

DEFAULT_DATA_DIR = Path(__file__).resolve().parent.parent / "data" / "areas"


def data_dir() -> Path:
    return Path(os.environ.get("UPLIFT_DATA_DIR", DEFAULT_DATA_DIR))


@lru_cache(maxsize=1)
def load_areas() -> dict[str, Area]:
    areas: dict[str, Area] = {}
    for path in sorted(data_dir().glob("*.json")):
        area = Area.model_validate(json.loads(path.read_text(encoding="utf-8")))
        if area.slug in areas:
            raise ValueError(f"Duplicate area slug: {area.slug}")
        areas[area.slug] = area
    return areas


def get_area(slug: str) -> Area | None:
    return load_areas().get(slug)


def list_areas() -> list[AreaSummary]:
    return [
        AreaSummary(
            slug=a.slug,
            name=a.name,
            city=a.city,
            state=a.state,
            updated_at=a.updated_at,
            summary=a.summary,
            asking_psf=a.headline.asking_psf.value,
            signals_under_construction=a.signals_under_construction,
        )
        for a in load_areas().values()
    ]
