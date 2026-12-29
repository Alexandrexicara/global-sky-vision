# How telescope discovery and connection work

## Local station discovery
The station agent runs inside the observatory network. It connects only to the configured INDI server (default TCP port 7624), requests the device/property list and reports discovered devices to the central API. This is not a scan of the public internet. The station owner explicitly configures the host and authorizes the connection.

## What INDI discovery can identify
The INDI server reports devices and properties exposed by installed drivers: mounts, cameras, focusers, filter wheels, domes and other supported accessories. The exact capabilities depend on the driver and hardware. Discovery does not guarantee every function works; each capability must be tested.

## Third-party remote telescopes
A remote telescope provider is onboarded using its official API or documented integration, an account/credential supplied by the provider, explicit authorization, usage limits and an agreement/license covering images and streams. If the provider offers no API or permission, we can link to its public site but cannot silently control or rebroadcast its equipment.

## Satellite sources
Earth-observation providers expose catalogs/products, acquisition metadata and imagery APIs. They do not expose a general-purpose telescope-like control interface. Orbital catalogs provide orbital metadata, not optical live video.

## Station connection flow
1. Operator registers the station in the admin console.
2. Operator installs the agent on the station computer and configures the station slug, API URL, station token and local INDI host.
3. Agent connects outbound over TLS, sends heartbeat and discovered capabilities.
4. API stores station/device inventory and displays online/offline state.
5. Operator validates camera capture, mount limits, weather sensors and emergency park locally.
6. Only after safety review may a specific device capability be enabled for remote operations.

Never expose INDI port 7624 directly to the public internet. Never accept arbitrary shell commands or arbitrary device commands from the browser.