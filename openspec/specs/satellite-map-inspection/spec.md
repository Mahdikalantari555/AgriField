# Offline coordinate inspection

## Requirements

### Requirement: Keep coordinate inspection off the home screen

The application MUST NOT display a map or coordinate grid on the home/observations screen.

#### Scenario: Open home
- **WHEN** the user opens the application
- **THEN** the home screen shows observations and primary actions without a map

### Requirement: Open coordinate inspection only on request

The application MUST open coordinate inspection only when the user explicitly presses the map action beside the geographic location.

#### Scenario: Inspect acquired position
- **WHEN** the user presses the map action in the location section
- **THEN** a locally rendered coordinate grid opens and displays the selected point

### Requirement: Work without network imagery

The Android application MUST NOT request satellite tiles, remote styles, glyphs, or other network map resources.

#### Scenario: Inspect coordinates offline
- **WHEN** the Android app displays coordinate inspection without network access
- **THEN** the coordinate grid and point marker remain usable
- **AND** the app makes no remote map requests

### Requirement: Support manual coordinate adjustment

The application MUST allow the user to reposition the observation point by selecting a coordinate on the grid or dragging its marker.

#### Scenario: Move observation point
- **WHEN** the user taps the grid or drags the marker
- **THEN** the selected longitude and latitude are updated and marked as manually selected
