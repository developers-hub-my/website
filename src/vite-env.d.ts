/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_COMPANY_PROFILE_URL: string;
  readonly VITE_GATHERHUB_ORG_URL: string;
  readonly VITE_GA_MEASUREMENT_ID: string;
  readonly VITE_META_PIXEL_ID: string;
  readonly CAL_LINK?: string;
  readonly CRM_BOOKING_API?: string;
  readonly CONSULTATION_BANK_NAME?: string;
  readonly CONSULTATION_BANK_ACCOUNT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
