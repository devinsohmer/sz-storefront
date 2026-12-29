/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FOURTHWALL_TOKEN?: string;
  readonly VITE_FOURTHWALL_CHECKOUT_DOMAIN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
