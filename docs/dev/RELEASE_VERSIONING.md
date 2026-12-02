# Release numbering

- Last published baseline: `0.25.2` (`versionCode` 28).
- Version in this branch: `0.25.3` (`versionCode` 29), with matching panel data and package.
- Increment patch only for subsequent releases: `0.25.2`, `0.25.3`, and so on.
- Keep the middle component at `25` until the developer explicitly asks to roll it over; then continue at `0.26.0`.
- Increase Android `versionCode` by one for every APK and keep `config/releases.json` current in the same change.
- Do not retain release-history entries below semantic version `0.23.0`; older entries were intentionally pruned.
