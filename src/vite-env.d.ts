/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Número de WhatsApp en formato internacional, solo dígitos (ej. 34600111222). */
  readonly VITE_WHATSAPP_PHONE?: string
  /** URL pública definitiva, sin barra final (ej. https://celere.studio). */
  readonly VITE_SITE_URL?: string
  /** Email de contacto que se muestra en la web. */
  readonly VITE_CONTACT_EMAIL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
