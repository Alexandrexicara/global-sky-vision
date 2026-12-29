# System architecture

## Components
- Web client: responsive four-panel workspace, sky catalog, station map, accounts (later), personal gallery and admin console.
- Central API: authentication/authorization, station registry, source adapters, scheduler, control leases, observations, metadata and audit logs.
- PostgreSQL (Neon target): users, roles, stations, devices, capabilities, feeds, sessions, bookings, observations, media metadata, telemetry and audit events.
- Station agent: outbound-only bridge from observatory LAN to API; local INDI integration and hardware safety.
- Media pipeline: ingest from a station/provider, validate provenance, distribute with a suitable gateway. Evaluate HLS for broad playback and WebRTC for low latency before choosing hosting.
- Provider adapters: INDI, authorized partner telescope APIs, Earth-observation products, orbital-data providers and recorded-image archives.

## Source taxonomy
1. Owned physical telescope: camera exposure or stream from a registered station.
2. Partner physical telescope: only under explicit partner authorization and provider API/license.
3. Earth-observation satellite product: georeferenced image/product with acquisition time, platform, processing level and provider attribution. Usually not live controllable video.
4. Orbital catalog: element sets/track metadata and derived positions; not an optical image.
5. Recorded observation: stored image/video with capture metadata.
6. Demo: sample content, visibly labeled.

Every source should carry type, mode, status, provider, license, capturedAt, receivedAt, lastHeartbeatAt, verifiedAt and stationId where applicable.

## Four-panel viewer
- Four independent slots; each selects any source the user is authorized to view.
- Expand/collapse to focused mode and return to mosaic.
- Show category, live/demo/external status, target, station/provider, acquisition/received time and freshness.
- One telescope cannot simultaneously observe four unrelated targets. Different panels may show different sources, or a valid crop from one field.
- Architecture supports far more than four sources.

## Scheduling and concurrency
Many viewers may watch a public source simultaneously. Device control is exclusive: one lease/controller at a time. Queue commands and validate permission, capability, target visibility, limits and safety before dispatch. Reservations are time-bounded. No public endpoint sends raw mount commands.

## Security
Station identity credentials; rotate/revoke tokens; prefer mutual TLS; outbound-only station tunnel; never expose INDI; role-based access; rate limits; validation; secure password hashing; audit trail; server-side secrets only.

## Deployment target (to be verified)
Frontend Netlify, API Render, database Neon PostgreSQL. Free-first local development. Do not activate billing or paid add-ons without explicit approval.