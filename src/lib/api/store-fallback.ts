import type { Store } from "./types";

/** Usado cuando falla el fetch a Payload — datos reales de contacto (ver CLAUDE.md)
 * para que el sitio siga siendo útil aunque el backend esté caído. */
export const DEFAULT_STORE: Store = {
  name: "Hanna · Yesos y Aromas",
  tagline: null,
  whatsapp: "5492610000000",
  whatsappDisplay: null,
  email: "hola@hannayesos.com.ar",
  instagram: "@hanna.yesosyaromas",
  minOrderTotal: 0,
};
