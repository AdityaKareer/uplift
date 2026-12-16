# Uplift

Area reports for Indian property markets: **areas, rates and signals**. Each page shows asking and registered prices, ready reckoner values, micro-market rates, price trends and the infrastructure projects that could move prices, with every figure linked to a public source.

First area: **Andheri West, Mumbai** (data compiled from public sources on 8 Dec 2026).

## Stack

| Part | Tech | Why |
|---|---|---|
| `backend/` | FastAPI + Pydantic | Serves area data as JSON. Validates every file on startup and refuses any figure whose source isn't listed. |
| `frontend/` | Next.js 16 (React 19, App Router, TypeScript) | Pages are rendered on the server and cached (ISR, hourly), so search engines and AI crawlers get full HTML. A plain React SPA would send them an empty page. |

Charts are plain HTML/SVG rendered on the server: no chart library and no client JavaScript on the area page.

## Run it locally

You need Python 3.11+ and Node 20+.

```bash
# 1. API (terminal 1)
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000
# API docs: http://localhost:8000/docs

# 2. Site (terminal 2)
cd frontend
cp .env.example .env.local
npm install
npm run dev
# http://localhost:3000/areas/andheri-west
```

Production build: `npm run build` (the API must be running, since pages are pre-rendered from it), then `node .next/standalone/server.js`.

Tests: `cd backend && pytest`. Type check: `cd frontend && npm run typecheck`.

Docker: see the comment at the top of `docker-compose.yml` (start the backend first). The Docker files haven't been tested yet.

## How it's organised

```
backend/
  app/models.py        Area schema (every figure has a source_id)
  app/store.py         Loads data/areas/*.json; swap for a database later
  app/main.py          GET /api/health, /api/areas, /api/areas/{slug}
  data/areas/          One JSON file per area
  tests/
frontend/
  app/areas/[slug]/    Area page, metadata and structured data
  app/sitemap.ts       /sitemap.xml
  app/robots.ts        /robots.txt
  app/llms.txt/        /llms.txt for AI assistants
  components/          Charts, signals table, source links, JSON-LD
  lib/faq.ts           Q&A generated from each area's data
```

**Adding an area:** add `backend/data/areas/<slug>.json` following `andheri-west.json`, restart the API. The page, sitemap entry and llms.txt entry appear automatically (within the hour, or on the next build).

## SEO, GEO and AEO

- **SEO:** server-rendered HTML, unique title and description per area, canonical URLs, sitemap, robots.txt, Open Graph tags, semantic headings, breadcrumbs.
- **Structured data (schema.org JSON-LD):** `Place`, `Dataset` (with citations and `dateModified`), `FAQPage`, `BreadcrumbList`.
- **AEO (answer engines):** a "Key facts" block and a FAQ that answer common questions in one or two sentences, number first, generated from the same data as the charts so they can't drift.
- **GEO (generative engines):** `/llms.txt` summarises every area with its key facts; every figure has a visible source and access date, which makes pages easier for AI systems to cite.

## Data rules

- Areas, rates and signals only. No owner names or personal data from land records.
- Every number carries a `source_id`; the API won't start if one doesn't resolve.
- No commissions or project promotion on these pages; that would bring MahaRERA agent registration and advertising rules into play.
- Keep the disclaimer: indicative information, not financial or legal advice.

## Known gaps / next steps

1. **Data pipeline:** today the JSON is hand-compiled. Next: scripts that collect ready reckoner rates (IGR eASR), registered sales and project updates (MMRDA, MSRDC, BMC notices) on a schedule, with a human review step before publishing.
2. **More areas:** next batch along the Samruddhi Expressway corridor (Shahapur, Kasara, Igatpuri) and the Andheri West neighbours.
3. **Marathi and Hindi pages** (`/mr/...`, `/hi/...` with `hreflang`).
4. **Alerts:** "tell me when something changes in this area" sign-up (email or WhatsApp).
5. **Database:** move from JSON files to Postgres once there are more than a few dozen areas.
6. **Verify before launch:** Metro Line 6 was targeted for H2 2026 but its opening wasn't confirmed as of 8 Dec 2026. Two sources (Adani Realty yield, Housing.com trend) have no link yet.
