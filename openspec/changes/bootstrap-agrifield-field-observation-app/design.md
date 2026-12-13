# Design

## Architecture

A single React + TypeScript + Vite frontend is shared by the browser preview and Android WebView. Capacitor provides the native Android shell and native location access.

- UI: React components and lightweight CSS.
- Platform detection: Capacitor.
- Location: a small location service selects Capacitor Geolocation on native platforms and Browser Geolocation on web.
- Persistence: Dexie over IndexedDB.
- Mapping: MapLibre GL JS with a configurable raster satellite tile source.
- Export: SheetJS creates XLSX; native Android writes the workbook to Documents and opens the share sheet, while web uses a browser download.

## Data flow

1. User opens the new-observation form.
2. User requests location once.
3. Location service returns longitude, latitude, reported horizontal accuracy, and position timestamp.
4. User selects a category and qualitative severity.
5. The app creates an observation record and stores it in IndexedDB.
6. Home list refreshes from the local database.
7. Excel export reads all records from IndexedDB.

The map is not part of the home view. It is opened only by the explicit map action in the location section. Opening the map does not add a confirmation requirement to saving.

## Data model

Observation:
- id: UUID string.
- timestamp: ISO-8601 save timestamp.
- x: numeric longitude in WGS84 (EPSG:4326).
- y: numeric latitude in WGS84 (EPSG:4326).
- gps_accuracy_m: numeric reported horizontal accuracy in meters.
- position_timestamp: ISO-8601 location acquisition timestamp.
- observation_type: stable category key.
- severity: low, medium, or high.

Each record is an independent point. Duplicate coordinates are allowed.

## Location behavior

Use high-accuracy mode, a fresh position, and a bounded timeout. Preserve the platform-reported accuracy value as-is. The interface displays it in meters and does not infer a guaranteed error radius or impose quality thresholds.

The web preview may use a clearly labelled demo position only when VITE_DEMO_GPS=true; production builds must not silently substitute mock coordinates.

## Satellite tiles

Use MapLibre with a raster XYZ source. VITE_SATELLITE_TILE_URL and VITE_SATELLITE_ATTRIBUTION override defaults. The default source is Esri World Imagery and must retain attribution. Tile availability is online-only in this version.

## Android packaging

Capacitor Android is part of the project from the beginning. The native android/ project is generated with npx cap add android after dependency installation, then synchronized with npx cap sync android. This repository change provides the shared app and Capacitor configuration; an actual APK and physical-device validation require Android SDK/Studio.

## Failure handling

- Location permission denied: show a short actionable message; do not fabricate coordinates.
- Position unavailable or timeout: show an error and allow retry.
- No location: disable save because every observation requires a point.
- Map tile/network failure: keep the rest of the app usable.
- Empty observation list: show a concise empty state.
- Export failure: show a readable error without deleting local records.
