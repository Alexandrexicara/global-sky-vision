# Delivery roadmap and acceptance gates

## Phase 0 — Repository foundation
- [x] Product principles and source taxonomy.
- [x] Responsive four-panel preview with DEMO / EXTERNAL DATA labels.
- [x] API health, station, source and observation starter endpoints.
- [x] Station-agent and safety boundaries documented.
- [ ] Run build and smoke tests in CI.

## Phase 1 — Real MVP without physical control
- [ ] Verify build/deploy configuration and environment variables.
- [ ] Add PostgreSQL schema/migrations and Neon connection.
- [ ] Add authentication, roles and admin-only station/source management.
- [ ] Add source catalog and provider metadata with attribution/licensing.
- [ ] Add a real external image-product integration (not falsely live).
- [ ] Add map, timezone, day/night and weather context.
- Acceptance: users browse verified sources; samples remain labeled; API persists data; no unsafe control route is enabled.

## Phase 2 — One owned pilot station in Montes Claros
- [ ] Select one telescope/mount/camera after driver and budget review.
- [ ] Confirm INDI support for exact equipment models.
- [ ] Prepare Raspberry Pi/mini-PC, internet, UPS, enclosure and sensors.
- [ ] Build station identity, heartbeat and capability discovery.
- [ ] Test camera capture and upload, then restricted live stream.
- [ ] Validate park, weather, watchdog, manual stop and power-loss behavior.
- Acceptance: verified real image/stream with station identity, timestamps and health; no remote slew before safety gate passes.

## Phase 3 — Viewer, scheduling and controlled operation
- [ ] Multi-source viewer and focused view.
- [ ] Streaming gateway and concurrent-viewer tests.
- [ ] Observation requests, scheduler, queue and exclusive control leases.
- [ ] Safe allowlisted commands: connect, status, approved slew, focus, capture, park.
- [ ] Personal gallery, downloads and sharing permissions.
- Acceptance: one controller per device, multiple viewers, audited commands and fail-safe tests.

## Phase 4 — Partner observatories
- [ ] Partner agreement and source licensing checklist.
- [ ] Provider adapter per approved partner; no unauthorized scraping/control.
- [ ] Timezone, hemisphere, weather, night window and availability calculation.
- Acceptance: partner sources attributed and permissions enforced.

## Phase 5 — Satellite and orbital data
- [ ] Evaluate Copernicus Sentinel, USGS/NASA Landsat and NASA Worldview.
- [ ] Record acquisition time, platform, footprint, product type, processing level and license.
- [ ] Orbital catalog adapter kept separate from Earth imagery.
- [ ] Research optional all-sky/satellite tracking camera; not assumed to be a telescope feature.
- Acceptance: satellite products and orbital metadata are typed correctly, never described as steerable live telescope feeds.

## Phase 6 — Research, scale and optional business model
- [ ] FITS metadata/archive, observation logs and researcher exports.
- [ ] Usage analytics, reliability, backup/retention and load tests.
- [ ] Consider public viewing, scheduled control and research plans only after costs are measured.
- [ ] Payments only after explicit product and compliance approval.

## Not in first release
No purchase of four telescopes before first pilot; no claim of Slooh/iTelescope integration without agreement/API; no satellite control; no unrestricted remote telescope control; no checkout before pricing approval.