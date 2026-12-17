# Map inspection and basemap selection

## Requirements

### Requirement: Keep map inspection off the home screen
The application MUST NOT display a map on the home/observations screen.

#### Scenario: Open home
- **WHEN** the user opens the application
- **THEN** the home screen shows observations and primary actions without a map

### Requirement: Open map inspection only on request
The application MUST open map inspection only when the user explicitly presses the map action beside the geographic location.

#### Scenario: Inspect acquired position
- **WHEN** the user presses the map action in the location section
- **THEN** the map opens and displays the selected point

### Requirement: Offer multiple basemaps
The map MUST provide six selectable basemap options: OpenStreetMap, Esri satellite imagery, Esri streets, OpenTopoMap, CARTO light, and an offline coordinate grid.

#### Scenario: Change basemap
- **WHEN** the user selects a different basemap
- **THEN** the map changes its background layer without changing the selected observation coordinate
- **AND** the selection is remembered for the next map session

### Requirement: Preserve offline field workflows
Observation capture, local persistence, GPS acquisition through the device location provider, and XLSX export MUST remain usable without internet access.

#### Scenario: Inspect coordinates offline
- **WHEN** the device has no internet connection
- **AND** the user selects the offline coordinate grid
- **THEN** the grid and point marker remain usable
- **AND** the application does not require remote map resources for the rest of its workflows

### Requirement: Clearly identify online basemaps
Online basemaps MUST declare attribution and require internet access. The app MUST retain a local offline grid as a network-independent option.

### Requirement: Support manual coordinate adjustment
The application MUST allow the user to reposition the observation point by selecting a coordinate on the map or dragging its marker.

#### Scenario: Move observation point
- **WHEN** the user taps the map or drags the marker
- **THEN** the selected longitude and latitude are updated and marked as manually selected
