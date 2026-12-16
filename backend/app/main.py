"""Uplift API: areas, rates and signals."""

from __future__ import annotations

import os

from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .models import Area, AreaSummary
from .store import get_area, list_areas, load_areas

@asynccontextmanager
async def lifespan(_: FastAPI):
    # Fail fast if any data file is malformed or cites an unknown source.
    load_areas()
    yield


app = FastAPI(
    lifespan=lifespan,
    title="Uplift API",
    version="0.1.0",
    description="Area reports built from public data: rates, micro-markets and infrastructure signals.",
)

allowed = [o.strip() for o in os.environ.get("UPLIFT_CORS_ORIGINS", "http://localhost:3000").split(",") if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=allowed, allow_methods=["GET"], allow_headers=["*"])


@app.get("/api/health")
def health() -> dict[str, object]:
    return {"status": "ok", "areas": len(load_areas())}


@app.get("/api/areas", response_model=list[AreaSummary])
def areas() -> list[AreaSummary]:
    return list_areas()


@app.get("/api/areas/{slug}", response_model=Area)
def area(slug: str) -> Area:
    found = get_area(slug)
    if found is None:
        raise HTTPException(status_code=404, detail=f"No area called '{slug}'")
    return found
