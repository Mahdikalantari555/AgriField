# AgriField

Offline-first Android app for recording agricultural field observations. The hosted web version is a preview; the Android app is designed to work without network access.

## Features

- Record qualitative observations: mite, pest, disease, water stress, drought, moisture, harvested, and other.
- Select low, medium, or high severity and add optional field notes.
- Acquire a one-time high-accuracy device location using Android's location provider (GNSS/GPS works without mobile data or Wi-Fi).
- Adjust the observation coordinate on an offline coordinate grid; no map tiles or remote map services are requested.
- Store observations locally in the app's IndexedDB database.
- Export observations to XLSX in the device Documents directory and open the Android share sheet.
- No account, backend, cloud sync, analytics, remote fonts, or in-app network dependency.

## Offline behavior

The Android build removes the `android.permission.INTERNET` permission from the merged application manifest. The build pipeline verifies that the final APK does not request Internet access and that fine-location permission is present.

All application JavaScript, CSS, icons, and map-rendering code are bundled inside the APK. The map is a local coordinate grid, not satellite imagery. GPS acquisition can take longer without assisted-GPS/network positioning; use the device outdoors with Location enabled.

The Android app's saved records remain on that installation. Uninstalling the app or clearing its storage deletes local records. There is no cloud backup or cross-device synchronization.

Exporting a spreadsheet is local. The Android share sheet is a system feature; choosing an online sharing target is an explicit user action outside AgriField.

## Web preview

**Hosted preview:** https://mahdikalantari555.github.io/AgriField/

The web preview requires a browser and uses browser geolocation where supported. Browser location permission and secure-context requirements apply. The offline-only Android permission restriction does not apply to the hosted website.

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

GitHub Actions builds `agrifield-offline-debug-apk` on pushes to `main`. The workflow also inspects the final APK permissions and fails if Internet permission is present. Artifacts are retained for 14 days.

## Local data and export

Observations are stored in the device's local IndexedDB database. XLSX export includes the UTC save timestamp, local date/time, coordinates, GPS accuracy, position timestamp/source, observation category, severity, and optional description.

## Limitations

- No satellite basemap or online geocoding in the Android app; the coordinate grid is intentionally offline.
- No cloud backup or cross-device synchronization.
- Physical-device GPS behavior and spreadsheet export should be tested on the target Android device.
