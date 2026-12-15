# FiberGrid Connect

Android-first telecom GIS / FTTH management MVP for FiberGrid Technologies.

## Included in this starter
- Dashboard with demo projects and network KPIs
- OFC route map-style schematic with sample assets
- FTTH architecture / connectivity overview
- Editable BOQ/BOM quantity calculator
- Optical power budget calculator (illustrative values)
- Responsive interface suitable for Android phones
- Capacitor Android wrapper and GitHub Actions debug APK build

## Important
All project names, quantities, routes, and optical values are DEMO data. This starter has no production authentication, live customer records, server database, or live GIS integration. The schematic map is not a survey-grade map. Do not use illustrative optical calculations for live network acceptance.

## Run locally
```bash
npm install
npm run dev
```

## Build Android APK
Push this project to a GitHub repository. Open **Actions → Build FiberGrid Android APK → Run workflow**. The workflow builds a debug APK and uploads it as an artifact. Download the artifact ZIP, extract `app-debug.apk`, then install it on an Android device (allow installation from that source when prompted).

Package ID: `com.fibergrid.connect`
