# Uplift: the idea

**One line:** a development tracker for India. For any place, down to village level, Uplift lists what is being planned, built or changed there: highways, railways, airports, industrial areas, land acquisition, new rules. Each item has its stage, its dates and a link to the official source.

**Tagline:** What's coming to your area.

## The problem

Big developments are decided long before you can see them on the ground. The information is public, but it's buried in gazette PDFs, clearance portals, state notifications and Marathi or Hindi newspapers. Nobody organises it **by place**.

- Property portals cover prices in popular city areas, not what's happening in a village.
- Project databases (CMIE CapEx, ProjectsToday and similar) are built for contractors looking for work, not for people who care about a place.

So someone who owns land in a small village, lives near a growing town, or is thinking of moving somewhere has nowhere to check "what's planned around here?"

## What Uplift does

For each place (village, taluka, district, city area):

- **A list of developments:** what it is, which agency is behind it, its current stage, key dates and the source document.
- **A timeline for each project,** showing every stage it has gone through.
- **A map** of developments around the place.
- **Alerts:** follow a place and get told when something new is published.

### What counts as a development

- **Transport:** national and state highways, expressways, railway lines, metro lines, airports, ports. This includes highway land-acquisition notices (NH Act section 3A and 3D).
- **Industry and economy:** MIDC industrial areas, SEZs, logistics parks, large projects applying for environmental clearance.
- **Planning:** development plans, town-planning schemes, rezoning, changes to municipal limits.
- **Rules and restrictions:** eco-sensitive zones, coastal (CRZ) rules, heritage zones, new government rules that affect a place.
- **Acquisition and resettlement:** land being acquired, people being relocated.
- **Public facilities:** dams, power plants, hospitals, universities.

### Stages we track

Proposed / announced → approved / notified → land acquisition → tendered / awarded → under construction → completed. A project can also be marked **stalled** or **cancelled**.

## Fixed scope (please don't break these without talking first)

- **Developments only. No prices.** No actual, estimated or predicted property prices, and no claims like "this will raise prices".
- **Official sources first.** Every item links to its source document. Anything known only from news is clearly labelled as unofficial.
- **No personal data.** No owner names and no plot-by-plot owner lookups. Developments are shown at place level.
- **No buying, selling, brokerage or leads.**
- **Information, not advice.** Every page says so.

## Sources to start with

- Gazette of India (eGazette): Ministry of Road Transport and Highways (MoRTH) notifications, including NH Act 3A/3D land acquisition
- Maharashtra Government Gazette
- PARIVESH (environmental, forest and coastal clearance proposals)
- PM GatiShakti Public (government infrastructure map layers)
- NHAI, MSRDC, MMRDA, CIDCO, MIDC, Indian Railways announcements
- Government tender portals
- PIB and state cabinet decisions
- Marathi, Hindi and English newspapers (marked as unofficial until an official document confirms them)

## How it works (the pipeline)

1. **Collect** new documents from the sources every day.
2. **Extract** with an LLM: what the development is, its type, stage, dates, agency and places mentioned. Most documents are PDFs, many of them scanned and in Marathi or Hindi.
3. **Locate** each item to the right village, taluka and district using official location codes (LGD codes). Village names are spelled many different ways, so this step matters a lot.
4. **Link** items into one project timeline, e.g. announced → 3A notice → 3D notice → tender → construction → opened. Flag projects that go quiet.
5. **Publish** place pages, the map and alerts. A person reviews items before they go live, at least at the start.

**Why we can win:** steps 2 and 3 are messy work (bad scans, regional languages, inconsistent village names) that big companies don't bother with. That's exactly where AI engineers have an edge. And pages like "highway near [village]" answer searches nobody else answers, which brings in Google and AI search traffic.

## Where we are now

- The prototype in this folder (Andheri West) was built **before** we settled the scope, so it still shows prices and price charts. **Those parts must be removed.**
- **What we keep:** the FastAPI + Next.js setup, the search-engine plumbing (structured data, sitemap, `llms.txt`, FAQ), the rule that every item must link to a valid source, and the developments ("signals") table, which becomes the main part of the page.
- How to run it is in `README.md`, or double-click `start-uplift.command` on a Mac.

### Proposed data model

- **Place:** LGD code, name, type (village / taluka / district / city area), parent place
- **Project:** name, type, agency, current stage
- **Event:** project, place(s), stage, date, short summary
- **Source:** URL, publisher, document type, date, language, official or unofficial

## First milestone (suggested)

Do one source in one state completely, end to end: **every NH Act 3A/3D highway notification for Maharashtra** from the eGazette. Collect → extract → match to villages → place pages + map. Then add the Samruddhi Mahamarg corridor, PARIVESH and MIDC.

## Who does what

- **Aditya:** sales, partnerships and early users; owns the scope rules.
- **Dev team:** the pipeline and the site. Development is the priority right now.

## Open questions

- How do we make money? Not decided. Ideas include free place pages with paid alerts, and data feeds for land teams, lenders or NRIs who own land back home.
- Which state comes after Maharashtra?
- How do we handle news-only items, and how much human review do we need before publishing?
