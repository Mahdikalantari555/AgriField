# AgriField

Android-first, offline-first agricultural field observation app. The web target is provided for UI preview and development.

## Current scope

- Qualitative observations: mite, pest, disease, water stress, drought, moisture, harvested, other.
- Severity: low, medium, high.
- One independent point per observation; points can be repositioned by dragging the map marker or tapping the map.
- WGS84 coordinates: X = longitude, Y = latitude.
- GPS accuracy shown in meters; manually adjusted points are labelled separately.
- Exact observation save timestamp stored as ISO 8601 UTC and displayed in local time.
- One-time foreground GPS location acquisition when creating an observation; continuous/background tracking is not included.
- Optional satellite map, opened only from the location section.
- Local persistence with IndexedDB.
- XLSX export includes UTC timestamp, local date/time, position timestamp, source and coordinates.
- No account, backend, cloud sync, farm hierarchy, or analytics.

## Requirements

- Node.js 20 or newer.
- npm.
- For local Android builds: Android Studio and a configured Android SDK.

## Web preview

**Hosted preview:** https://mahdikalantari555.github.io/AgriField/

The hosted preview uses the device/browser's real geolocation. It does not inject demo coordinates into the production build. Grant location permission when prompted. Browser geolocation requires a secure context (localhost or HTTPS).

For local preview:

```bash
npm install
cp .env.example .env.local
npm run dev
```

The example environment can enable a clearly labelled demo location for UI exploration. Set `VITE_DEMO_GPS=false` to test real browser geolocation.

Create a production web build:

```bash
npm run build
npm run preview
```

## Validation and deployment

GitHub Actions runs the TypeScript/Vite production build for pull requests and pushes to `main`. Successful pushes to `main` deploy the generated `dist/` artifact to GitHub Pages using the official Pages deployment actions. The legacy `gh-pages` branch is not the source of truth for current deployments.

## Android

Generate the native Android project and sync the web assets:

```bash
npm install
npm run build
npx cap add android
npx cap sync android
```

Open Android Studio:

```bash
npm run android
```

Or build a debug APK from the command line:

```bash
cd android
./gradlew assembleDebug
```

The APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.

GitHub Actions also builds a debug APK on pushes to `main`. Download the `agrifield-debug-apk` artifact from the successful workflow run; artifacts are retained for 14 days.

The Android app uses the native Capacitor Geolocation plugin. Allow precise location for best accuracy. Location is acquired when requested while the app is open; continuous background tracking is not included. Test location permission and GPS behavior on a physical Android device.

## Satellite map

MapLibre displays a raster satellite basemap. The default tile source is Esri World Imagery and its attribution is shown on the map. Configure another provider using:

- `VITE_SATELLITE_TILE_URL`
- `VITE_SATELLITE_ATTRIBUTION`

Satellite imagery needs an internet connection. Follow the selected provider's attribution, licensing, and usage terms.

## Local data and export

Observations are stored in the device/browser IndexedDB database. They remain available after restarting the app on that same installation/browser profile.

The XLSX export includes an ISO UTC save timestamp, local date and time, coordinates, GPS accuracy, GPS acquisition time, point source, observation category, severity, and optional description. Android exports are written to Documents and opened with the native share sheet.

## OpenSpec

The initial change is documented at:

`openspec/changes/bootstrap-agrifield-field-observation-app/`

## Important limitations

- No cloud backup or cross-device synchronization.
- Browser preview data and Android app data are separate local stores.
- Satellite map imagery is not available offline.
- Physical-device GPS and Android XLSX sharing still require device validation.
