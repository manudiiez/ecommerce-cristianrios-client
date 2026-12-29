import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const DIACRITICS_RE = new RegExp(`[${String.fromCharCode(0x300)}-${String.fromCharCode(0x36f)}]`, "g");

/** Para comparar textos en búsquedas: sin acentos, mayúsculas ni espacios en los bordes. */
export function normalizeText(s: string) {
  return s.normalize("NFD").replace(DIACRITICS_RE, "").toLowerCase().trim();
}

/** Permite cortar línea después de cada coma sin espacio, para nombres cargados
 * como "SOÑADORAS,CARRUSEL,JOYERO". */
export function breakAfterCommas(text: string) {
  return text.replace(/,(?=\S)/g, ",\u200B");
}

export function ars(n: number) {
  return "$" + n.toLocaleString("es-AR", { maximumFractionDigits: 0 });
}

export function waLink(phone: string, text: string) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function mailLink(email: string, subject: string, body: string) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
