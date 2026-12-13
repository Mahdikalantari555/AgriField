# Change: Bootstrap AgriField field observation app

## Why

AgriField currently contains only its product scope document. The next step is to turn that scope into a runnable Android-first application while retaining a browser preview for quick UI review.

Field workers need a very short workflow to record qualitative agricultural observations at independent geographic points. The application must preserve records locally, expose GPS accuracy, and export the collected data without requiring an account or network service.

## What changes

- Establish a React + TypeScript + Vite application with Capacitor Android support.
- Implement a mobile-first Persian RTL observation interface.
- Capture Android location through Capacitor Geolocation and browser location through the Web Geolocation API.
- Store each observation locally in IndexedDB using Dexie.
- Provide an optional satellite map opened only from the location control.
- Export all observations as an XLSX workbook, including coordinates and GPS metadata.
- Document setup, web preview, Android synchronization, and build steps.

## Capabilities

- **field-observations**: Create, list, persist, and export qualitative point observations.
- **device-location**: Acquire geographic position and report the device-provided horizontal accuracy.
- **satellite-map-inspection**: Open an optional satellite map from the location control to inspect the acquired point.

## Non-goals

No authentication, backend, cloud synchronization, farm/field hierarchy, polygon tools, GIS analysis, dashboards, AI, recommendations, sensor measurements, or mandatory map confirmation.

## Risks and constraints

- Browser geolocation generally requires HTTPS or localhost and explicit user permission.
- Android location behavior must be validated on a physical device; emulator location may be simulated.
- Satellite imagery requires network access and a tile provider. The default Esri World Imagery endpoint is configurable and must be used according to provider terms and attribution requirements.
- The GitHub-based implementation environment cannot run Android Studio or validate a physical device. Those checks remain explicit follow-up tasks.
