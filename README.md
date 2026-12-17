# AgriField

Offline-first Android app for recording agricultural field observations. The hosted web version is a preview; the Android app keeps field records locally and does not require a network connection for its core workflows.

## Features

- Record qualitative observations: mite, pest, disease, water stress, drought, moisture, harvested, and other.
- Select low, medium, or high severity and add optional field notes.
- Acquire a one-time high-accuracy device location using Android's location provider (GNSS/GPS works without mobile data or Wi-Fi).
- Adjust the observation coordinate on a selectable map.
- Choose among six basemaps: OpenStreetMap, Esri satellite imagery, Esri streets, OpenTopoMap, CARTO light, and an offline coordinate grid.
- Store observations locally in the app's IndexedDB database.
- Export observations to XLSX in the device Documents directory and open the Android share sheet.

## Offline and network behavior

Observation capture, GPS positioning, local storage, and XLSX export work without internet access. Five basemaps use online map tiles and therefore require an internet connection; the sixth option (offline coordinate grid) works without network access. The selected basemap is remembered on the device.

The Android app requests Internet permission solely to load a basemap when an online layer is selected. It does not use a backend, account, cloud sync, analytics, or remote fonts. If the device is offline, switch the map selector to **شبکه مختصات آفلاین**; the rest of the app remains usable. GPS acquisition can take longer without assisted-GPS/network positioning; use the device outdoors with Location enabled.

The Android app's saved records remain on that installation. Uninstalling the app or clearing its storage deletes local records. There is no cloud backup or cross-device synchronization.

Exporting a spreadsheet is local. The Android share sheet is a system feature; choosing an online sharing target is an explicit user action outside AgriField.

## Web preview

**Hosted preview:** https://mahdikalantari555.github.io/AgriField/

The web preview requires a browser and uses browser geolocation where supported. Browser location permission and secure-context requirements apply.

For local preview:

```bash
npm install
cp .env.example .env.local
npm run dev
```

The example environment can enable a clearly labelled demo location for local UI exploration. Production builds use real location.

## Android build

Requirements: Node.js 20+, npm, JDK 21, and Android SDK platform/build tools 35.

```bash
npm install
npm run build
npx cap add android
node scripts/prepare-android-offline.mjs
npx cap sync android
cd android
./gradlew assembleDebug
```

The APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.

GitHub Actions builds `agrifield-offline-debug-apk` on pushes to `main`. The workflow verifies Internet and location permissions in the final APK. Artifacts are retained for 14 days.

## Local data and export

Observations are stored in the device's local IndexedDB database. XLSX export includes the UTC save timestamp, local date/time, coordinates, GPS accuracy, position timestamp/source, observation category, severity, and optional description.

## Limitations

- Online basemaps depend on the tile provider's availability, coverage, usage policy, and internet access.
- The offline coordinate grid is intentionally minimal and contains no geographic imagery.
- No cloud backup or cross-device synchronization.
- Physical-device GPS behavior, online/offline map switching, and spreadsheet export should be tested on the target Android device.
