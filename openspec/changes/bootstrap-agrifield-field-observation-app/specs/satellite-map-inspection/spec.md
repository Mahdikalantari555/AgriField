# Satellite map inspection

## ADDED Requirements

### Requirement: Keep the map out of the home screen

The application MUST NOT display a map on the home/observations screen.

#### Scenario: Open home

- **WHEN** the user opens the application
- **THEN** the home screen shows observations and primary actions without a map

### Requirement: Open the map only from the location control

The application MUST open the map only when the user explicitly presses the map action beside the geographic location.

#### Scenario: Inspect acquired position

- **WHEN** the user presses the map action in the location section
- **THEN** a satellite map opens and displays the acquired point when available

### Requirement: Attribute satellite imagery

The application MUST display the attribution required by the configured satellite tile provider.

#### Scenario: Display satellite basemap

- **WHEN** satellite imagery is displayed
- **THEN** the map includes the configured provider attribution
