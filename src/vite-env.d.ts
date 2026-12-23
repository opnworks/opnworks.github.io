/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the shared ideas backend. Defaults to http://localhost:8787. */
  readonly VITE_IDEAS_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
