# Device location

## Requirements

### Requirement: Acquire device location on supported platforms

The application MUST acquire location through native Capacitor Geolocation on Android and the browser Geolocation API in web preview.

#### Scenario: Acquire Android location

- **WHEN** the user requests location in Android
- **THEN** the application requests a fresh high-accuracy position through the native plugin

#### Scenario: Acquire web location

- **WHEN** the user requests location in a supported browser
- **THEN** the application requests a fresh high-accuracy position through the browser API

### Requirement: Preserve geographic coordinate semantics

The application MUST store WGS84 coordinates with X as longitude and Y as latitude.

#### Scenario: Store position

- **WHEN** a position is returned
- **THEN** longitude is stored as numeric X and latitude as numeric Y

### Requirement: Display reported GPS accuracy

The application MUST display horizontal accuracy reported by the location provider in meters and preserve it with the observation.

#### Scenario: Show accuracy

- **WHEN** a position is acquired
- **THEN** reported accuracy is visible and stored as gps_accuracy_m

### Requirement: Never substitute a production mock position

The application MUST NOT silently replace a failed production GPS request with sample coordinates.

#### Scenario: Location unavailable

- **WHEN** permission is denied, location is unavailable, or acquisition times out
- **THEN** the application displays an error and does not create fabricated coordinates
