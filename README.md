# AgriField

Android-first, offline-first agricultural field observation app. The web target is provided for UI preview and development.

## Current scope

- Qualitative observations: mite, pest, disease, water stress, drought, moisture, harvested, other.
- Severity: low, medium, high.
- One independent point per observation.
- WGS84 coordinates: X = longitude, Y = latitude.
- GPS accuracy shown in meters.
- Optional satellite map, opened only from the location section.
- Local persistence with IndexedDB.
- XLSX export.
- No account, backend, cloud sync, farm hierarchy, or analytics.

## Requirements

- Node.js 20 or newer.
- npm.
- For Android builds: Android Studio and a configured Android SDK.

## Web preview

**Hosted preview:** https://mahdikalantari555.github.io/AgriField/

The hosted preview uses a clearly labelled demo GPS position so the form can be explored without granting browser location permission. This is sample data, not a real observation or a real device position. Records are stored only in that browser's local IndexedDB.

The workflow automatically publishes the built site to the `gh-pages` branch. One-time repository setup is required: open **Settings → Pages**, choose **Deploy from a branch**, select branch `gh-pages` and folder `/(root)`, then save. Once enabled, future pushes to `main` update the hosted preview automatically.

For local preview:

```bash
npm install
cp .env.example .env.local
npm run dev
```

The example environment enables a clearly labelled demo location. Set `VITE_DEMO_GPS=false` to test real browser geolocation. Browser geolocation requires permission and a secure context (localhost or HTTPS).

Create a production web build:

```bash
npm run build
npm run preview
```

## Validation and deployment

GitHub Actions runs the TypeScript/Vite production build for pull requests and pushes to `main`. Successful pushes to `main` and the initial feature branch publish the web preview to the `gh-pages` branch.

The hosted preview is a UI/demo environment. Do not use its demo coordinates for field data collection.

## Android

Install dependencies, then generate the native Android project:

```bash
npm install
npx cap add android
npm run cap:sync
npm run android
```

Build and run the app from Android Studio. For subsequent frontend changes, run `npm run cap:sync` before rebuilding.

The Android app uses the native Capacitor Geolocation plugin. Test location permission and GPS behavior on a physical Android device; emulator location may be simulated.

## Satellite map

MapLibre displays a raster satellite basemap. The default tile source is Esri World Imagery and its attribution is shown on the map. Configure another provider using:

- `VITE_SATELLITE_TILE_URL`
- `VITE_SATELLITE_ATTRIBUTION`

Satellite imagery needs an internet connection. Follow the selected provider's attribution, licensing, and usage terms.

## Local data and export

Observations are stored in the device/browser IndexedDB database. They remain available after restarting the app on that same installation/browser profile.

The XLSX export includes ID, timestamp, X, Y, GPS accuracy, position timestamp, observation category, and severity. Android exports are written to Documents and opened with the native share sheet.

## OpenSpec

The initial change is documented at:

`openspec/changes/bootstrap-agrifield-field-observation-app/`

It defines the proposal, design, capability specs, and implementation/validation tasks.

## Important limitations

- No cloud backup or cross-device synchronization.
- Browser preview data and Android app data are separate local stores.
- Satellite map imagery is not available offline.
- Physical-device GPS and Android XLSX sharing still require device validation.
