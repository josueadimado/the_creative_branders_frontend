/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_WHATSAPP_NUMBER?: string;
  readonly VITE_SITE_URL?: string;
  readonly VITE_GA_ID?: string;
  /** Kept for a later marketing tracker. Nothing loads these yet. */
  readonly VITE_META_PIXEL_ID?: string;
  readonly VITE_LINKEDIN_PARTNER_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "*.md?raw" {
  const content: string;
  export default content;
}

interface Window {
  /** False until this page's own title is in the document and the content API has answered. */
  prerenderReady?: boolean;
  /** True once the content API has answered, or the starter file has been chosen because it could not. */
  contentDeskReady?: boolean;
  /** Set by the prerender script so UI that should stay off the saved HTML can skip opening. */
  __TCB_PRERENDER__?: boolean;
}
