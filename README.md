# GLOBAL SKY VISION
### The World Observatory Network

GLOBAL SKY VISION is a modular platform for discovering, viewing, scheduling and (when explicitly authorized and safely supported) operating remote astronomical observing sources around the world.

> **Truthful-source rule:** a recorded image, satellite-derived product, orbital catalog or demo must never be presented as a live telescope stream. Every viewer identifies its source, modality, timestamp and freshness.

## Product vision

Build a global observing network combining:
1. **Owned observatories** — our own telescope stations, starting with a pilot station in Montes Claros, Minas Gerais, Brazil.
2. **Partner observatories** — third-party robotic telescopes only after documented permission, supported API/driver and redistribution terms.
3. **Earth-observation satellites** — public imagery and products from sources such as Copernicus Sentinel, USGS/NASA Landsat and NASA Worldview. These are generally timestamped acquisitions/products, not user-steerable live video.
4. **Orbital-awareness data** — public orbital catalogs and tracking metadata, kept distinct from optical telescope imagery and satellite Earth-observation products.

The primary observing workspace is a four-panel mosaic. Each panel can select an available source, show provenance/status/time, and expand to a focused view. The platform must scale beyond four panels and support many concurrent viewers.

## What this repository contains

- `apps/web`: responsive observatory dashboard and source viewer.
- `apps/api`: central API for health, stations, sources and observations.
- `apps/station-agent`: edge-agent design and safe integration boundary for a physical station.
- `packages/shared`: shared source/status contracts.
- `docs/`: product requirements, architecture, safety, integrations and delivery roadmap.

## Current implementation status

This repository starts as a foundation and staged MVP. The dashboard can demonstrate the experience with clearly labeled sample sources; it does **not** imply that physical telescopes, partner APIs, satellite feeds, accounts, booking, streaming or payments are already connected. Those integrations require credentials, hardware, agreements and verification.

## Development

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

The web app and API are separate workspaces. See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Core principles

- Honest provenance: live, recorded, external-data, orbital-data and demo are different source types.
- Safety first: no unrestricted mount commands; no solar pointing without certified solar equipment and validated interlocks.
- Outbound-only station connectivity; do not expose INDI/control ports directly to the public internet.
- One control lease at a time per device; many viewers may watch the same public stream.
- Free-first development; no paid service, billing activation, equipment purchase or partner contract without explicit approval.
- Start with one tested station, then expand. Four physical telescopes are not a prerequisite for building the software.

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md) for the full phased plan and acceptance criteria.
