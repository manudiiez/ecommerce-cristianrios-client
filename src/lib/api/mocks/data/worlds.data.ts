import type { World } from "../../types";

export const worldsData: World[] = [
  {
    id: "religioso",
    name: "Religioso",
    kicker: "Devoción en yeso",
    blurb:
      "Figuras e imágenes sagradas en yeso. Cada pieza puede pedirse en distintos tamaños y terminación: sin pintar, lista para tu taller, o pintada a mano.",
    accent: "clay",
    order: 1,
  },
  {
    id: "holistico",
    name: "Regalería Holística",
    kicker: "Aromas, energía y equilibrio",
    blurb:
      "Budas, elefantes, fuentes y hornillos para acompañar tus rituales. Y una selección de aromáticos que atendemos personalmente por WhatsApp.",
    accent: "rose",
    order: 2,
  },
  {
    id: "india",
    name: "Mundo India",
    kicker: "Traído de la India",
    blurb:
      "Traemos piezas importadas de la India: aromáticos de Sagrada Madre e Iluminarte, textiles, bijou y objetos propios de allá. Hay muchísimos productos —más de los que podemos mostrar acá— así que el catálogo completo te lo pasamos al día por WhatsApp.",
    accent: "spice",
    order: 3,
  },
];
