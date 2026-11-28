/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the SMARD proxy, defaults to `/smard`. */
  readonly VITE_SMARD_BASE?: string;
  /** Set to `sample` to always use built-in sample data. */
  readonly VITE_DATA_MODE?: 'live' | 'sample';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
