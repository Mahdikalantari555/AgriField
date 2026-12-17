# Offline Android operation

## Requirements

### Requirement: Run without network permission

The Android application MUST NOT request Android Internet permission or depend on a remote service for core functionality.

#### Scenario: Launch with network disabled
- **WHEN** the user launches the installed Android app with Wi-Fi and mobile data disabled
- **THEN** the application renders its home screen and locally stored observations

#### Scenario: Inspect and adjust a coordinate
- **WHEN** the user opens coordinate adjustment
- **THEN** the app displays a locally rendered coordinate grid without requesting remote map tiles

### Requirement: Persist observations locally
The Android application MUST store observations on-device and make them available after restart without network access.

#### Scenario: Reopen offline
- **WHEN** the app is restarted with network access disabled
- **THEN** previously saved observations remain available

### Requirement: Export records locally
The Android application MUST generate the XLSX export on-device without a network service.

#### Scenario: Export offline
- **WHEN** the user exports observations while offline
- **THEN** the workbook is written to device storage and can be passed to the Android share sheet
