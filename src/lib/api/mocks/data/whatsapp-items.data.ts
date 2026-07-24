import type { WhatsAppItem } from "../../types";

export const whatsappItemsData: Omit<WhatsAppItem, "image">[] = [
  { id: "sahumerio-sandalo", cat: "sahumerios", world: "holistico", name: "Sándalo", blurb: "Caja x20 varillas de Sándalo.", price: 3500, waMessage: "¡Hola! Me interesa: Sándalo (Sahumerios). ¿Tenés stock?" },
  { id: "sahumerio-palo-santo", cat: "sahumerios", world: "holistico", name: "Palo Santo", blurb: "Caja x20 varillas de Palo Santo.", price: 3800, waMessage: "¡Hola! Me interesa: Palo Santo (Sahumerios). ¿Tenés stock?" },
  { id: "sahumerio-lavanda", cat: "sahumerios", world: "holistico", name: "Lavanda", blurb: "Caja x20 varillas de Lavanda.", waMessage: "¡Hola! Me interesa: Lavanda (Sahumerios). ¿Tenés stock?" },
  { id: "sahumerio-vainilla", cat: "sahumerios", world: "holistico", name: "Vainilla", blurb: "Caja x20 varillas de Vainilla.", waMessage: "¡Hola! Me interesa: Vainilla (Sahumerios). ¿Tenés stock?" },
  { id: "sahumerio-mirra", cat: "sahumerios", world: "holistico", name: "Mirra", blurb: "Caja x20 varillas de Mirra.", price: 4200, waMessage: "¡Hola! Me interesa: Mirra (Sahumerios). ¿Tenés stock?" },
  { id: "sahumerio-coco", cat: "sahumerios", world: "holistico", name: "Coco", blurb: "Caja x20 varillas de Coco.", waMessage: "¡Hola! Me interesa: Coco (Sahumerios). ¿Tenés stock?" },
  { id: "sahumerio-canela", cat: "sahumerios", world: "holistico", name: "Canela", blurb: "Caja x20 varillas de Canela.", waMessage: "¡Hola! Me interesa: Canela (Sahumerios). ¿Tenés stock?" },
  { id: "sahumerio-ruda", cat: "sahumerios", world: "holistico", name: "Ruda", blurb: "Caja x20 varillas de Ruda.", waMessage: "¡Hola! Me interesa: Ruda (Sahumerios). ¿Tenés stock?" },

  { id: "vela-soja-natural", cat: "velas", world: "holistico", name: "Soja natural", blurb: "Vela de soja natural, sin aroma.", price: 5200, waMessage: "¡Hola! Me interesa: Soja natural (Velas). ¿Tenés stock?" },
  { id: "vela-aromatica", cat: "velas", world: "holistico", name: "Aromática", blurb: "Vela de soja aromática, aroma a elección.", waMessage: "¡Hola! Me interesa: Aromática (Velas). ¿Tenés stock?" },
  { id: "vela-ritual-7-dias", cat: "velas", world: "holistico", name: "Ritual 7 días", blurb: "Vela ritual de larga duración, 7 días.", waMessage: "¡Hola! Me interesa: Ritual 7 días (Velas). ¿Tenés stock?" },
  { id: "vela-decorativa", cat: "velas", world: "holistico", name: "Decorativa", blurb: "Vela decorativa, distintas formas y colores.", waMessage: "¡Hola! Me interesa: Decorativa (Velas). ¿Tenés stock?" },
  { id: "vela-citronela", cat: "velas", world: "holistico", name: "Citronela", blurb: "Vela de soja aromática, aroma citronela.", waMessage: "¡Hola! Me interesa: Citronela (Velas). ¿Tenés stock?" },
  { id: "vela-cumpleanos", cat: "velas", world: "holistico", name: "Cumpleaños", blurb: "Set de velas de cumpleaños.", waMessage: "¡Hola! Me interesa: Cumpleaños (Velas). ¿Tenés stock?" },

  { id: "incienso-nag-champa", cat: "inciensos", world: "holistico", name: "Nag Champa", blurb: "Caja x15 varillas Nag Champa.", waMessage: "¡Hola! Me interesa: Nag Champa (Inciensos). ¿Tenés stock?" },
  { id: "incienso-sandalo", cat: "inciensos", world: "holistico", name: "Sándalo", blurb: "Caja x15 varillas de Sándalo.", waMessage: "¡Hola! Me interesa: Sándalo (Inciensos). ¿Tenés stock?" },
  { id: "incienso-rosa", cat: "inciensos", world: "holistico", name: "Rosa", blurb: "Caja x15 varillas de Rosa.", waMessage: "¡Hola! Me interesa: Rosa (Inciensos). ¿Tenés stock?" },
  { id: "incienso-cono", cat: "inciensos", world: "holistico", name: "Incienso en cono", blurb: "Set de conos de incienso surtidos.", waMessage: "¡Hola! Me interesa: Incienso en cono (Inciensos). ¿Tenés stock?" },
  { id: "incienso-importado", cat: "inciensos", world: "holistico", name: "Importado", blurb: "Selección de inciensos importados.", waMessage: "¡Hola! Me interesa: Importado (Inciensos). ¿Tenés stock?" },
  { id: "incienso-herbal", cat: "inciensos", world: "holistico", name: "Sahumo herbal", blurb: "Mezcla herbal para sahumar.", waMessage: "¡Hola! Me interesa: Sahumo herbal (Inciensos). ¿Tenés stock?" },

  { id: "india-pashmina", cat: "india-pashminas-telas", world: "india", name: "Pashminas y telas", blurb: "Chales y telas estampadas. Diseños y colores que van rotando por temporada.", price: 8500, waMessage: "¡Hola! Me interesa: Pashminas y telas (Mundo India). ¿Tenés stock?" },
  { id: "india-bijou", cat: "india-bijouteria", world: "india", name: "Bijouterie artesanal", blurb: "Anillos, pulseras y aros en bronce y piedras naturales.", waMessage: "¡Hola! Me interesa: Bijouterie artesanal (Mundo India). ¿Tenés stock?" },
  { id: "india-tapiz", cat: "india-tapices-mandala", world: "india", name: "Tapices mandala", blurb: "Tapices y mantas de pared en algodón, estampados a mano.", price: 12000, waMessage: "¡Hola! Me interesa: Tapices mandala (Mundo India). ¿Tenés stock?" },
  { id: "india-cuencos", cat: "india-cuencos-tibetanos", world: "india", name: "Cuencos tibetanos", blurb: "Cuencos de metal para sonido, meditación y relajación.", waMessage: "¡Hola! Me interesa: Cuencos tibetanos (Mundo India). ¿Tenés stock?" },
  { id: "india-aceites", cat: "india-aceites-esenciales", world: "india", name: "Aceites esenciales", blurb: "Esencias naturales importadas, en fragancias variadas.", waMessage: "¡Hola! Me interesa: Aceites esenciales (Mundo India). ¿Tenés stock?" },
  { id: "india-te", cat: "india-set-te-chai", world: "india", name: "Set de té chai", blurb: "Mezcla de especias y té negro, al estilo masala chai.", waMessage: "¡Hola! Me interesa: Set de té chai (Mundo India). ¿Tenés stock?" },
];
