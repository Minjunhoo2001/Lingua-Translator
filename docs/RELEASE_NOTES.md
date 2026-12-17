# Lingua v4.0.0-rc2

Second release candidate for personal unpacked use and portfolio preparation.

- Refreshed icons and visual identity.
- Added a reproducible UI demonstration, source checks and GitHub Actions configuration.
- Preserved translation engines, Ctrl inline translation, OCR, PDF, subtitles and storage compatibility.
- Updated release instructions and privacy guidance.

Validation: 34 unit tests and 10 mock browser scripts passed; real extension offscreen Service Worker startup timed out. Live provider APIs, OCR/PDF runtimes and Windows setup are not verified by this build. Source archive does not bundle downloaded runtime dependencies.

Upgrade RC1 by overlaying the incremental ZIP in the existing folder. Reload and refresh webpages. Do not uninstall or replace downloaded assets.
