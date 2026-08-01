import type { Store } from "./types";

/** Usado cuando falla el fetch a Payload — datos reales de contacto (ver CLAUDE.md)
 * para que el sitio siga siendo útil aunque el backend esté caído. */
export const DEFAULT_STORE: Store = {
  name: "Distribuidora Hanna",
  tagline: 'Yesos y Aromas',
  whatsapp: "5492614723894",
  whatsappDisplay: "+54 9 261 472 3894",
  email: "cristian2017rios@gmail.com",
  instagram: "distribuidora.hanna1",
  minOrderTotal: 30000,
};
