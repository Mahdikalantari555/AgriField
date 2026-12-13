# Tasks

## OpenSpec artifacts

- [x] Write change proposal and non-goals.
- [x] Document architecture and data flow.
- [x] Define field-observation requirements.
- [x] Define device-location requirements.
- [x] Define satellite-map requirements.

## Application implementation

- [x] Bootstrap React, TypeScript, Vite, and Capacitor configuration.
- [x] Implement the responsive Persian RTL home and observation form.
- [x] Implement Android/web GPS service with reported accuracy.
- [x] Implement Dexie local persistence.
- [x] Implement XLSX export for web and native Android sharing.
- [x] Implement optional MapLibre satellite map.
- [x] Document setup and Android build workflow.

## Validation

- [x] Install dependencies and run the production web build in GitHub Actions (Node 22).
- [x] Generate the native Android project with Capacitor and compile a debug APK in GitHub Actions.
- [x] Build a debug APK with the Android SDK in GitHub Actions.
- [ ] Validate GPS permissions and location accuracy on a physical Android device.
- [ ] Validate local persistence and XLSX sharing on Android.
- [x] Publish the web preview build to the `gh-pages` branch from GitHub Actions.
- [ ] Enable GitHub Pages in repository settings using `gh-pages` / `/(root)`.
