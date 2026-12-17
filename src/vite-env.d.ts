/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DEMO_GPS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
