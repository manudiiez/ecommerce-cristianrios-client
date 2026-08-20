import type { WorldId } from "@/lib/api";

export const SITE_URL = "https://distribuidorahanna.com";

export const WORLD_SEO_TITLE: Partial<Record<WorldId, string>> = {
  religioso: "Figuras Religiosas de Yeso",
  holistico: "Regalería Holística y Figuras de Yeso",
};

export const WORLD_SEO_COPY: Partial<Record<WorldId, string>> = {
  religioso:
    "Trabajamos figuras religiosas en yeso — vírgenes, santos, cruces y ángeles — listas para el hogar, la parroquia o como regalo.",
  holistico:
    "Sumamos budas, elefantes y hornillos de yeso, regalería holística pensada para espacios de meditación y bienestar.",
};
