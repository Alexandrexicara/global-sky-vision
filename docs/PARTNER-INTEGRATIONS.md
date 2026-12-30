# Partner and external data integrations

## What is already implemented

The API exposes a provider-neutral integration registry and a public Copernicus STAC metadata search:

- `GET /api/v1/integrations/status` — integration readiness and safety state.
- `GET /api/v1/integrations/partners` — partner contacts, portals and current onboarding state.
- `GET /api/v1/integrations/copernicus/collections` — live STAC collection catalogue.
- Admin-only LCO adapter: `GET /api/v1/integrations/lco/profile`, `GET /api/v1/integrations/lco/proposals`, `GET /api/v1/integrations/lco/requestgroups`, `POST /api/v1/integrations/lco/requestgroups/validate`, `POST /api/v1/integrations/lco/requestgroups`, and `POST /api/v1/integrations/lco/requestgroups/:id/cancel`. These proxy the official LCO API using the server-side token and the authenticated local admin JWT.
- `POST /api/v1/integrations/copernicus/search` — bounded search of Earth-observation products.

Copernicus requests use the official current STAC endpoint `https://stac.dataspace.copernicus.eu/v1/`. The API limits the supported collections, validates geographic bounding boxes, caps results at 20, applies timeouts, and returns metadata/assets only. It does not proxy arbitrary URLs, download large satellite files, or claim live video. Full-resolution asset download/rendering, attribution and commercial redistribution checks remain separate work.

Example request:

```bash
curl -X POST https://global-sky-vision.onrender.com/api/v1/integrations/copernicus/search \
  -H "Content-Type: application/json" \
  -d '{"collection":"sentinel-2-l2a","bbox":[-44.0,-17.0,-43.0,-16.0],"datetime":"2026-01-01/2026-12-29","limit":10}'
```

The bbox example covers an approximate region around Montes Claros, Minas Gerais. Adjust it to the intended study area.

## Partner access: what the platform cannot obtain automatically

No third-party telescope provider's private API token, commercial account, allocated observing time, contract, resale permission, or OAuth client can be created on behalf of the platform without the provider's approval and the account holder's participation.

### 1. Las Cumbres Observatory (LCO) — first technical candidate

- Portal: https://observe.lco.global/
- API reference: https://api-beta.lco.global/
- Help: https://observe.lco.global/help
- Technical contact: science-support@lco.global
- Commercial image/data-use contact: image_use@lco.global

LCO users can submit proposals and, once a proposal has been evaluated and awarded observing time, submit and monitor observation requests programmatically and retrieve completed data. A normal portal registration alone does not grant observing time. Commercial use of LCO images/data is not allowed under the standard non-commercial terms; an explicit commercial arrangement is required before reselling sessions or redistributing commercially. Ask LCO for a written commercial integration/reseller agreement, API credentials and technical onboarding.

The official developer documentation confirms token authentication with `Authorization: Token <token>`, plus endpoints for proposals, request-group validation/submission/status/cancellation and archive retrieval. The initial server-side LCO adapter is now implemented for profile, proposals, request groups, validation, submission and cancellation. These routes are restricted to a logged-in local admin and remain inactive until the provider token is configured. After creating an LCO account and obtaining the API token from the Observation Portal profile page, add it to Render as `LCO_API_TOKEN`. Do not put it in GitHub, frontend code, chat messages, or Netlify. A successful API call still depends on an approved LCO proposal with available allocation and the provider's written commercial permission. Start with validation and a test proposal; do not submit paid customer observations until the commercial agreement is signed.

### 2. Slooh — partner program

- Partner application: https://slooh.com/partner-application
- Partner contact: marketing@slooh.com

Slooh publishes a formal partner onboarding process. Its page says partners submit an application, are reviewed, and if approved receive onboarding, co-branded materials and any custom integrations needed. This is the best path to ask about embedded access, branded member access, API/webhooks, session pricing, revenue share and commercial resale. The public page does not promise an unrestricted public API. Submit the partner application and wait for the technical/commercial terms.

### 3. iTelescope — commercial access inquiry

- Website: https://www.itelescope.net/
- Support/contact: support@itelescope.net
- Legal terms: https://www.itelescope.net/legal

iTelescope documents member subscriptions and image-data download, but we have not verified a public third-party API or a right to resell sessions. Ask its team whether they offer an official partner API, enterprise/reseller access, permitted automated booking, image-delivery mechanism, and commercial redistribution terms. Do not automate member website/FTP logins or scrape the service.

## Questions to send to every provider

1. Do you offer a supported public or partner API, and where is its current API reference/OpenAPI specification?
2. Can Global Sky Vision create bookings for its own end users through that API?
3. Can end users select targets, exposure/instrument settings and time windows, or is the service limited to provider-hosted booking?
4. Can the provider return job status by API/webhook and deliver original FITS plus processed previews/metadata?
5. Is there a sandbox/test account and a test proposal or test telescope?
6. What OAuth/API authentication is supported, how are credentials rotated, and what are the rate limits?
7. Is commercial resale/white-label/embedded access allowed? What are the fees, minimum commitments, per-session charges and revenue-share terms?
8. Who owns the resulting data, what license/attribution is required, and can Global Sky Vision display, store, download and redistribute it to paying customers?
9. What are the cancellation, weather, failure, refund and support rules?
10. Can the provider supply a signed agreement authorizing the exact integration and commercial model?

## What the platform must still implement after approval

- Provider-specific authentication and secret storage in Render.
- Provider adapter for proposal/account lookup, target validation, booking submission, status polling/webhooks, cancellation and result download.
- Mapping provider states into the internal booking lifecycle.
- Provider billing ledger, customer receipts, refunds and provider payout/reconciliation, only after contract terms are known.
- License/attribution metadata on every observation and asset.
- Sandbox tests, rate limits, retries, audit logs and alerting.
- Explicit source labels: live session, completed observation, archived image, satellite product, demo.

## Security and safety

Partner telescope control remains disabled by default. A booking API integration is not permission to send arbitrary mount/camera commands. No telescope control is enabled until the provider explicitly grants the required control scope and the local station safety system has been commissioned. Never store partner credentials in browser storage or expose them to the frontend.
