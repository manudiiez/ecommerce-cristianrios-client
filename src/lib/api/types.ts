export interface Store {
  name: string;
  tagline: string | null;
  whatsapp: string;
  whatsappDisplay: string | null;
  email: string;
  instagram: string | null;
  minOrderTotal: number;
}

/** Mundos con productos en la tabla `products`. "tienda" son productos que no
 * son figuras: sin tamaño ni acabado, con precio propio y variaciones opcionales. */
export type WorldId = "religioso" | "holistico" | "tienda";

/** World.id admite además "india": un mundo sin productos, solo consultable
 * por WhatsApp (ver WhatsAppItem). */
export type WorldSlug = WorldId | "india";

export interface World {
  id: WorldSlug;
  name: string;
  kicker: string;
  blurb: string;
  accent: "clay" | "rose" | "spice";
  order: number;
}

export interface Category {
  id: string;
  world: WorldSlug;
  name: string;
  count: number;
  note?: string;
}

/** En Holístico el tamaño solo agrupa y ordena: su precio puede venir null y
 * no se usa para mostrar precio (ver Product.price / Product.paintedPrice). */
export interface Size {
  id: string;
  label: string;
  price: number | null;
  paintedAdd: number;
}

export type FinishId = "crudo" | "pintada";

export interface Finish {
  id: FinishId;
  label: string;
  sub: string;
  add: number;
  swatch: string;
}

export interface ProductDiscount {
  pct: number;
  label: string;
  scope: "all" | `finish:${FinishId}`;
  sizeScope: "all" | "specific";
  sizes?: string[];
}

export interface MediaSize {
  url: string;
  width: number;
  height: number;
}

export interface Media {
  id: number;
  alt: string;
  url: string;
  sizes: {
    thumbnail: MediaSize;
  };
}

export interface GalleryImage {
  image: Media;
  cover: boolean;
}

export interface ProductImage extends GalleryImage {
  finish?: FinishId;
  size?: string;
}

/** Variación de un producto de la Tienda. price null = usa el precio general. */
export interface ProductVariant {
  id: string;
  label: string;
  price: number | null;
}

export interface Product {
  id: string;
  cat?: string;
  world: WorldId;
  name: string;
  internalCode?: string;
  availableSizes: string[];
  finishes: FinishId[];
  /** Precio propio (solo Holístico): sin pintar y pintada. null = no se vende
   * con ese acabado. En Religioso vienen siempre null (el precio sale del tamaño). */
  price: number | null;
  paintedPrice: number | null;
  /** Solo Tienda: nombre del tipo de variación (ej. "Forma") y sus opciones. */
  variantGroup: string | null;
  variants: ProductVariant[];
  blurb: string;
  tag?: string;
  discount?: ProductDiscount;
  featured?: boolean;
  featuredOrder?: number;
  images: ProductImage[];
}

export interface KitItem {
  name: string;
  qty: number;
  productId?: string;
  sizeId?: string;
  finishId?: FinishId;
}

export interface Kit {
  id: string;
  world: WorldId;
  name: string;
  blurb: string;
  items: KitItem[];
  price: number;
  regular?: number;
  note?: string;
  tag?: string;
  images: GalleryImage[];
}

export interface PriceResult {
  price: number;
  was: number | null;
  saveLabel?: string;
  hasDiscount: boolean;
}

export interface PriceQuote {
  price: number;
  was?: number;
}

export interface OrderEnvio {
  pais?: string;
  provincia?: string;
  departamento?: string;
  direccion?: string;
  direccionExtra?: string;
  codigoPostal?: string;
}

/** nombre, tel y email son requeridos por el backend (se validan en el form antes de enviar). */
export interface OrderForm {
  nombre?: string;
  tel?: string;
  email?: string;
  notas?: string;
  envio?: OrderEnvio;
}

export interface CartLine {
  key: string;
  id: string;
  name: string;
  world: WorldId;
  cat?: string;
  /** Solo presentes para productos (type: "product"): slugs reales, no labels. */
  sizeId?: string;
  finishId?: FinishId;
  /** Solo productos de la Tienda con variaciones. */
  variantId?: string;
  /** Texto de la variación para mostrar, ej. "Forma: Tijera". */
  variantLabel?: string;
  sizeLabel: string;
  finishLabel: string;
  price: number;
  qty: number;
  isKit?: boolean;
  imageUrl?: string;
  imageAlt?: string;
}

export interface Order {
  id: number;
  nombre: string;
  count: number;
  lines: number;
  total: number;
}

export interface ProductFilters {
  cat?: string;
  world?: WorldId;
}

export interface WhatsAppItem {
  id: string;
  name: string;
  blurb: string;
  price?: number | null;
  waMessage: string;
  image: Media | null;
}
