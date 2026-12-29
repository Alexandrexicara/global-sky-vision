# GLOBAL SKY VISION Station Agent

This folder defines the future edge service installed on a station computer such as a Raspberry Pi. It is intentionally not a motor-control implementation.

## Responsibilities
- Establish an outbound authenticated connection to the central API.
- Report heartbeat, station health, weather and device capability metadata.
- Discover only locally supported devices through approved INDI drivers.
- Accept allowlisted, schema-validated commands only after server-side authorization and an exclusive control lease.
- Record command results and audit events.
- Support a tested park/close procedure on unsafe weather where the station hardware supports it.

## Safety boundaries
- Never expose INDI ports or mount-control endpoints directly to the public internet.
- Never accept arbitrary shell commands or raw serial payloads from the cloud.
- No solar pointing unless certified solar optics/filters, equipment profile and independent safety interlocks are verified.
- Enforce altitude/azimuth limits, horizon masks, slew limits, watchdogs and emergency park.
- Loss of network must fail safe; hardware-specific behavior must be tested locally.
- A Raspberry Pi can host the agent. Arduino/ESP32 may handle auxiliary environmental sensors, not replace the telescope mount controller by assumption.

## First hardware pilot
Evaluate one modest telescope/mount/camera combination before purchasing multiple units. Confirm exact INDI driver support, remote focus/camera support, power, weather enclosure, UPS and network reliability. No equipment is presumed compatible until tested.