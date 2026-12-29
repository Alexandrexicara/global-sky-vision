# GLOBAL SKY VISION — Product specification

## Mission
Create a global, reliable and safe portal for remote astronomical observing, bringing owned telescope stations, authorized partner telescopes, public Earth-observation satellite products and orbital-awareness data into one interface.

## User experiences
- Public visitor: explore public sources, browse the sky catalog and watch public sessions where available.
- Registered explorer: save observations, manage favorites, request sessions and use permitted capture features.
- Researcher: access advanced metadata, FITS files where available, observation logs and exports under provider/license rules.
- Station operator: monitor station health, approve operations and manage local safety procedures.
- Administrator: manage users, stations, devices, providers, source permissions, moderation, audit logs and system configuration.

## Observatory workspace
- Four simultaneous independent panels as the default layout.
- Source picker per panel, panel expansion/focus and return to mosaic.
- Target name, source type, station/provider, geographic location, local time, capture/received timestamp, connection status and data freshness.
- More than four registered sources supported; four is the visible workspace layout, not a network limit.
- Viewer can combine a physical telescope stream, a partner telescope, an Earth-observation product and an orbital-data visualization, each with a distinct viewer and label.

## Astronomical catalog
Moon, Sun (only with certified solar equipment), planets, stars, constellations, nebulae, galaxies, comets, asteroids and selected near-Earth objects. Show coordinates, visibility windows and which station can observe the target only when calculations and station data are available.

## Station network
Start with one owned pilot station in Montes Claros. Evaluate four modest telescopes as a future expansion, but test one end-to-end first. Later add stations across longitudes and hemispheres to improve night-time coverage. A station record includes location, timezone, equipment, capabilities, weather, connectivity, maintenance, permissions and safety status.

## Equipment and edge computing
Evaluate a Raspberry Pi 5 or suitable mini-PC as the station host. INDI is the candidate abstraction for supported mounts, cameras, focusers and domes; exact driver compatibility must be verified for each selected model. Auxiliary Arduino/ESP32 sensors may report rain, temperature, humidity, enclosure and power state. They must not be assumed to replace the mount controller. Include UPS, secure enclosure, reliable network and tested park/close mechanisms.

## External sources
- Partner telescope networks (for example Slooh or iTelescope) only if an official API, agreement, account permission and redistribution license allow the intended use.
- Earth observation: assess Copernicus Sentinel, USGS/NASA Landsat and NASA Worldview. Store acquisition time, platform, product, footprint, processing details and attribution.
- Orbital data: evaluate a permitted public catalog/provider for orbit metadata. This is not the same as telescope video or control of satellites.
- No scraping, rebroadcasting or remote control without permission.

## Live operations
- Many viewers can watch a public stream at once.
- One active control lease per device; queue commands and expire leases safely.
- Scheduler supports availability, visibility, weather, station night, reservations, cancellation and operator overrides.
- Allowlisted actions only: status, connect/disconnect, approved target slew, focus, capture and park, each gated by capabilities and safety rules.
- No arbitrary shell/serial commands from a browser.

## Capture and research
Capture images and video where supported; preserve timestamps, target coordinates, equipment, exposure, filter, station and provenance. Personal gallery, download/share permissions, FITS support and researcher exports are later phases.

## Accounts and monetization
Authentication and role-based permissions are required before private sessions or control. Initial product should prioritize public viewing and defer paid plans until real operating costs and legal/provider terms are known. Potential future tiers: public visitor, explorer, researcher. Do not implement checkout or charge users without explicit approval.

## Quality requirements
Responsive PC/tablet/mobile; accessible controls; clear localization/timezones; observability/metrics; audit trail; backups and retention; provider attribution; rate limiting; secure secret handling; load tests for concurrent viewers; documented incident and recovery procedures.

## Explicit non-goals / constraints
- Do not represent a satellite image product as a live camera feed.
- Do not claim external telescope integration before permission and a working adapter exist.
- Do not imply that one telescope can observe unrelated targets simultaneously.
- Do not control satellites.
- Do not enable solar pointing without certified equipment and verified interlocks.
- Do not buy four telescopes before one pilot is proven.
- Do not activate paid hosting, billing or subscriptions without explicit approval.
