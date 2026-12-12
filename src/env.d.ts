/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_CLOUD_URL: string;
  readonly PUBLIC_CLOUD_API_KEY: string;
  readonly PUBLIC_TWITCH_MOCK?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}