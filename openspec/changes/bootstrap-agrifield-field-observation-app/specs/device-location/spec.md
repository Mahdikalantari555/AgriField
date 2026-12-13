# Device location

## ADDED Requirements

### Requirement: Acquire device location on supported platforms

The application MUST acquire location through native Capacitor Geolocation on Android and the browser Geolocation API in web preview.

#### Scenario: Acquire Android location

- **WHEN** the user requests location in the Android application
- **THEN** the application requests a fresh high-accuracy position through the native location plugin

#### Scenario: Acquire web preview location

- **WHEN** the user requests location in a supported browser
- **THEN** the application requests a fresh high-accuracy position through the browser Geolocation API

### Requirement: Preserve geographic coordinate semantics

The application MUST store WGS84 coordinates with X as longitude and Y as latitude.

#### Scenario: Store position

- **WHEN** a position is returned
- **THEN** longitude is stored as numeric X
- **AND** latitude is stored as numeric Y

### Requirement: Display reported GPS accuracy

The application MUST display the horizontal accuracy reported by the location provider in meters and preserve it with the observation.

#### Scenario: Show accuracy

- **WHEN** a position is acquired
- **THEN** its reported accuracy is visible in the location section and stored as gps_accuracy_m

### Requirement: Never substitute a production mock position

The application MUST NOT silently replace a failed production GPS request with sample coordinates.

#### Scenario: Location unavailable

- **WHEN** location permission is denied, the provider is unavailable, or acquisition times out
- **THEN** the application displays an error and does not create fabricated coordinates
