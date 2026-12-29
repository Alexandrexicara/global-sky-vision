# Observatory safety requirements

This is a mandatory engineering gate.

- No solar observation without certified solar-rated optics/filters designed for the exact optical train and independently verified installation.
- Default deny for remote-control commands until device profile, operator permissions and safety checks are complete.
- Validate mount limits, horizon masks, collision/obstruction zones, cable wrap, slew rate and target altitude.
- Require weather telemetry appropriate to the site; define rain, wind, humidity and lightning policies with the station operator.
- Safe park/roof-close procedure must be tested under network loss and power interruption; provide UPS and manual emergency stop.
- Do not rely on one cloud check or one low-cost sensor as the only safety barrier.
- Keep audit records for user, device, command, validation, execution result and timestamps.
- Never allow arbitrary command strings, shell execution or direct public access to INDI.
- Hardware-specific interlocks must be validated on the ground before unattended operation.