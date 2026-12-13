/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DEMO_GPS?: string;
  readonly VITE_SATELLITE_TILE_URL?: string;
  readonly VITE_SATELLITE_ATTRIBUTION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
