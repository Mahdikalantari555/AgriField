# AgriField

**Product specification:** v1.0  
**Status:** Initial scope  
**Primary platform:** Android  
**Development preview:** Web

AgriField is a lightweight, offline-first application for collecting qualitative agricultural field observations. A field worker records an observation, its severity, and the geographic point where it was observed. The application prioritizes fast data entry and a simple mobile interface.

## Product goals

- Record agricultural observations quickly in the field.
- Attach geographic coordinates to every observation.
- Capture and display GPS horizontal accuracy.
- Keep observations available offline.
- Export collected records to Excel.
- Develop and inspect the interface in a web browser while keeping Android as the primary runtime.

## Explicitly out of scope for v1

No user accounts, backend, cloud synchronization, farm/field hierarchy, polygon drawing, spatial analysis, dashboards, remote-sensing integration, AI detection, recommendations, notifications, or numerical sensor measurements.

## User workflow

1. Open the observation form.
2. Acquire the current GPS position with one action.
3. Select an observation category.
4. Select its qualitative severity.
5. Save the observation.

The map is not part of the home screen or the default entry flow. It opens only when the user explicitly presses the map button beside the geographic location.

GPS acquisition and saving must not require a map confirmation or manual approval step.

## Observation categories

Initial categories:

- Mite (کنه)
- Pest (آفت)
- Disease (بیماری)
- Water stress (تنش آبی)
- Drought (خشکی)
- Moisture (رطوبت)
- Harvested (برداشت شده)
- Other (سایر)

Severity levels:

- Low (کم)
- Medium (متوسط)
- High (زیاد)

Categories should be straightforward to extend. The v1 data model is qualitative; do not add numeric severity or sensor-value fields.

## Geographic data and GPS

Each observation is an independent point. Multiple observations may share the same coordinates. No farm or field entity is required.

Coordinate reference system: WGS84 (EPSG:4326).

Coordinate convention:

- X = longitude
- Y = latitude

Store the following location metadata with each observation:

- `x`: longitude
- `y`: latitude
- `gps_accuracy_m`: reported horizontal accuracy in meters
- `position_timestamp`: time associated with the acquired position

Preserve the GPS-reported accuracy value. It is an estimate, not a guarantee of the true positional error.

### Platform-specific location acquisition

- Android: use the native Capacitor Geolocation plugin.
- Web preview: use the browser Geolocation API.
- Request high-accuracy positioning and a fresh position.
- Handle denied permissions, unavailable location services, timeouts, and acquisition errors with concise messages.
- Display the reported accuracy in meters.
- Do not require manual confirmation before saving.

Keep platform-specific location access behind a small shared location service so the form does not depend directly on browser or native APIs.

## Map

Use MapLibre GL JS for map rendering.

- The map opens only from the map button beside the location field.
- Use a configurable satellite imagery tile provider.
- Display the current acquired position as a marker.
- Display the reported GPS accuracy.
- Allow the user to inspect the surrounding area.
- Do not add drawing, digitizing, farm boundaries, routing, or GIS analysis.

The tile provider must be configurable. Include required attribution and comply with provider licensing, terms, and usage limits. Map imagery requires an internet connection in v1; observation capture and local saving must work offline.

## Data model

One record represents one observation at one geographic point.

Example:

```json
{
  "id": "uuid",
  "timestamp": "ISO-8601",
  "x": 48.684220,
  "y": 31.325410,
  "gps_accuracy_m": 6.5,
  "position_timestamp": "ISO-8601",
  "observation_type": "mite",
  "severity": "medium"
}
```

Coordinates are illustrative.

Requirements:

- Generate a unique ID for every record.
- Generate the observation timestamp when the record is saved.
- Store coordinates as numeric values.
- Allow multiple records at the same point.
- No mandatory observer account or farm identifier.

## Main screens

### Home / observations

- Application name.
- Primary action to create an observation.
- List of saved observations.
- Excel export action.
- No map displayed on this screen.

### New observation

- Geographic location section.
- GPS acquisition action.
- Display latitude, longitude, and accuracy.
- Map button that opens the map separately.
- Observation category selector.
- Severity selector.
- Save action.

Keep the form compact and optimized for one-handed mobile use.

### Map view

- Satellite basemap.
- Current position marker.
- GPS accuracy display.
- Simple return/close navigation.

## Local persistence and offline behavior

Use IndexedDB through Dexie for local persistence.

- Save records locally without requiring network access.
- Preserve records across application restarts.
- Do not automatically delete records.
- GPS acquisition and observation saving must work offline when the device location service is available.
- Map imagery may be unavailable offline.
- No cloud synchronization is required in v1.

## Excel export

Generate a standard `.xlsx` file containing all saved observations, with one observation per row.

Required columns:

| Column | Description |
|---|---|
| ID | Unique record identifier |
| DateTime | Observation timestamp |
| X | Longitude |
| Y | Latitude |
| GPS_Accuracy_m | Reported horizontal accuracy |
| Position_DateTime | Position acquisition timestamp |
| Observation | Observation category |
| Severity | Qualitative severity |

X, Y, and GPS accuracy must be numeric spreadsheet cells. Export must work on Android and in the web preview.

## Technology baseline

| Layer | Technology |
|---|---|
| UI | React |
| Language | TypeScript |
| Development/build | Vite |
| Android runtime | Capacitor |
| Android GPS | Capacitor Geolocation |
| Web GPS preview | Browser Geolocation API |
| Map | MapLibre GL JS |
| Local database | IndexedDB + Dexie |
| Excel | SheetJS (XLSX) |
| Styling | Lightweight CSS or Tailwind CSS |

Use one shared frontend codebase. Keep native platform integrations isolated behind small service modules. Avoid unnecessary dependencies and infrastructure.

## Development phases

### Phase 1 — Web UI preview

- Initialize React, TypeScript, and Vite.
- Build responsive mobile-first screens.
- Implement the observation form and list.
- Add a mock location provider for deterministic web UI previews.
- Keep the mock provider clearly separated from real GPS functionality.

### Phase 2 — Core functionality

- Integrate Android and browser location providers.
- Display GPS accuracy.
- Implement Dexie persistence.
- Implement Excel export.
- Verify offline observation capture.

### Phase 3 — Map

- Integrate MapLibre.
- Configure a satellite tile provider and attribution.
- Display current location and accuracy.
- Open the map only from the location section.

### Phase 4 — Android validation

- Add and configure the Capacitor Android platform.
- Configure location permissions.
- Build a debug APK.
- Test GPS on a physical Android device.
- Test persistence, offline capture, and Excel export on Android.

## Development commands

Expected scripts and commands:

```bash
npm install
npm run dev
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

The repository should document any additional Android SDK / Android Studio requirements and build steps when implementation is added.

## Acceptance criteria

Version 1 is complete when:

1. The web preview starts and builds successfully.
2. The interface is responsive on mobile-sized screens.
3. An Android debug APK can be built from the repository.
4. GPS works on a physical Android device.
5. GPS accuracy is displayed in meters.
6. Each observation stores numeric X/Y coordinates in EPSG:4326.
7. Users can select an observation category and qualitative severity.
8. The map opens only through the location button.
9. Observations persist after the application is closed and reopened.
10. Observation capture and local saving work without internet access.
11. Excel export contains all observations and required geographic metadata.

## Product principle

Build a small, reliable field-data collection tool. Keep the primary workflow fast. Do not expand AgriField into a general-purpose agricultural management platform.
