# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-11

### Added

- First version of the Rehau Nea Smart integration, created from the Gladys JavaScript template.
- Local control of a Rehau Nea Smart 2.0 underfloor heating through the Rehau Neasmart 2.0 Gateway REST API: base station (global mode and state, outside temperature, alert level), one thermostat per room (temperature, humidity, target temperature, state) and up to 3 mixed circuits.
- Scene triggers `heating_mode_changed`, `alert_raised` and `gateway_offline`, scene actions `set_global_mode`, `set_zone_setpoint` and `refresh_now`, and the `heating_status` dashboard widget.
- Configuration button "Test the gateway".
- Descriptions, manifest texts and documentation in English, French, German and Spanish; cover image.

### Changed

- The SDK `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

### Removed

- The template demo code: weather station, plug, light, switch, motion sensor and camera devices, Open-Meteo driver, `identify` action and demo widget.

[Unreleased]: https://github.com/gboulvin/gladys-rehau-nea-smart/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-rehau-nea-smart/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-rehau-nea-smart/releases/tag/v1.1.0
