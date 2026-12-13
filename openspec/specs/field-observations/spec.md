# Field observations

## Requirements

### Requirement: Record a qualitative observation at an independent point

The application MUST allow a user to save an agricultural observation with one category, one qualitative severity, a timestamp, and geographic coordinates.

#### Scenario: Save an observation

- **WHEN** the user has acquired a geographic position, selected an observation category and severity, and presses save
- **THEN** the application stores one independent observation record locally
- **AND** the record includes a unique ID, save timestamp, X longitude, Y latitude, GPS accuracy, position timestamp, category, and severity

### Requirement: Support the initial observation categories

The application MUST provide mite, pest, disease, water stress, drought, moisture, harvested, and other.

#### Scenario: Choose a category

- **WHEN** the user opens the category selector
- **THEN** all initial categories are available

### Requirement: Support qualitative severity

The application MUST provide low, medium, and high severity values.

#### Scenario: Choose severity

- **WHEN** the user selects severity
- **THEN** exactly one severity is associated with the observation

### Requirement: Persist observations offline

The application MUST persist saved observations locally and make them available after application restart without requiring network access.

#### Scenario: Reopen offline

- **WHEN** the application is reopened without network access
- **THEN** previously saved observations remain available
