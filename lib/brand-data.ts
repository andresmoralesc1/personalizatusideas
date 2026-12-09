import type { TenantMeta } from "@/components/tenant-layout";
import type { ProductItem } from "@/components/client-interactions";

export const BRAND_META: TenantMeta = {
  title: "Personaliza tus Ideas",
  description:
    "Taller gráfico en Santiago de Cali: camisetas algodón peinado 190g en DTF, tazas de cerámica 11 oz y medias estampadas con tu mascota.",
  avatarUrl: "/media/studio/stamp-cali-taller.jpg",
  whatsappPhone: "+573168024666",
  email: "personalizatusideas@gatocolectivo.com",
  ciudad: "San Nicolás & Granada, Cali",
  subdomain: "personalizatusideas",
  customDomain: "personalizatusideas.local",
  briefAnswers: {
    instagram: "@personalizatusideas",
    redes: {
      instagram: "@personalizatusideas",
    },
    horarios: "Lunes a sábado · 9:00 a. m. – 6:30 p. m.",
    metodosPago: ["Nequi", "Daviplata", "Bancolombia", "Efectivo en Cali"],
  },
};

export const BRAND_PRODUCTS: ProductItem[] = [
  {
    id: "personalizatusideas-1",
    title: "Camiseta 100% Algodón Peinado 190g (DTF)",
    priceCents: 5000000,
    slug: "camiseta-personalizada-100-algodon-peinado-190g",
    description:
      "Algodón peinado colombiano de 190g con estampación DTF de alta definición, colores sólidos y tacto suave que no se cuartea.",
    category: "Textil DTF",
    photos: [
      {
        url: "/media/studio/producto-camiseta-dtf.jpg",
      },
    ],
  },
  {
    id: "personalizatusideas-2",
    title: "Taza en Cerámica Horneada 11 oz",
    priceCents: 1700000,
    slug: "taza-personalizada-en-ceramica-horneada-11-oz",
    description:
      "Pocillo clase AAA en cerámica blanca horneada por sublimación a 200 °C. Apta para microondas, bebidas calientes y lavado diario.",
    category: "Cerámica",
    photos: [
      {
        url: "/media/studio/producto-taza-ceramica.jpg",
      },
    ],
  },
  {
    id: "personalizatusideas-3",
    title: "Medias Tobilleras con Tu Mascota o Diseño",
    priceCents: 600000,
    slug: "medias-tobilleras-con-estampado-de-tu-mascota-o-diseno",
    description:
      "Medias suaves estampadas a todo color con el rostro de tu perro, gato o ilustración favorita. Talla única elástica muy cómoda.",
    category: "Mascotas & Regalos",
    photos: [
      {
        url: "/media/studio/producto-medias-mascota.jpg",
      },
    ],
  },
];

export type CatalogCategory = "Todas" | "Textil DTF" | "Cerámica" | "Mascotas & Regalos";

export interface CatalogItemDetail extends ProductItem {
  categoryTag: Exclude<CatalogCategory, "Todas">;
  code: string;
  material: string;
  technique: string;
  turnaround: string;
  care: string;
  formatId: WorkshopFormatId;
}

export type WorkshopFormatId = "camiseta" | "taza" | "medias";

export interface WorkshopFormat {
  id: WorkshopFormatId;
  code: string;
  name: string;
  shortName: string;
  categoryTag: Exclude<CatalogCategory, "Todas">;
  summary: string;
  basePriceCOP: number;
  unitLabel: string;
  material: string;
  technique: string;
  resistance: string;
  minOrder: string;
  turnaround: string;
  tones: string[];
  image: string;
  accentChip: string;
  accentDot: string;
}

export const WORKSHOP_FORMATS: WorkshopFormat[] = [
  {
    id: "camiseta",
    code: "F-01",
    name: "Camisetas Algodón 190g",
    shortName: "Camiseta 190g DTF",
    categoryTag: "Textil DTF",
    summary:
      "Prenda unisex de confección nacional en algodón peinado 190g. Ideal para retratos de mascotas, tipografía, emprendimientos y eventos.",
    basePriceCOP: 50000,
    unitLabel: "unidad",
    material: "100% algodón peinado 190g",
    technique: "Estampación DTF Full Color",
    resistance: "+50 lavadas sin cuartearse",
    minOrder: "Desde 1 unidad",
    turnaround: "24 – 48 horas en Cali",
    tones: ["Crudo natural", "Blanco puro", "Negro carbón", "Arena cálida"],
    image: "/media/studio/producto-camiseta-dtf.jpg",
    accentChip: "bg-nb-tag-freelance",
    accentDot: "bg-nb-dot-freelance",
  },
  {
    id: "taza",
    code: "F-02",
    name: "Tazas Cerámica 11 oz",
    shortName: "Taza Cerámica 11 oz",
    categoryTag: "Cerámica",
    summary:
      "Cerámica esmaltada calidad AAA horneada a alta temperatura. Color brillante de borde a borde para regalos, café diario y kits de marca.",
    basePriceCOP: 17000,
    unitLabel: "unidad",
    material: "Cerámica horneada clase AAA (325 ml)",
    technique: "Sublimación HD 200 °C",
    resistance: "Microondas y lavado diario",
    minOrder: "Desde 1 unidad",
    turnaround: "Mismo día o 24h en Cali",
    tones: ["Blanco clásico", "Asa e interior negro", "Asa e interior ocre", "Mágica termosensible"],
    image: "/media/studio/producto-taza-ceramica.jpg",
    accentChip: "bg-nb-tag-startup",
    accentDot: "bg-nb-dot-startup",
  },
  {
    id: "medias",
    code: "F-03",
    name: "Medias & Kits Mascota",
    shortName: "Medias Mascota",
    categoryTag: "Mascotas & Regalos",
    summary:
      "Recortamos la foto de tu perro o gato a mano y armamos el patrón completo sobre medias suaves o combos de regalo con tarjeta.",
    basePriceCOP: 6000,
    unitLabel: "par",
    material: "Tejido suave respirable poliéster-algodón",
    technique: "Sublimación total 360°",
    resistance: "Color firme que no destiñe",
    minOrder: "Desde 1 par",
    turnaround: "24 horas en Cali",
    tones: ["Fondo crema", "Fondo arena", "Fondo gris niebla", "Fondo terracota"],
    image: "/media/studio/producto-medias-mascota.jpg",
    accentChip: "bg-nb-tag-studio",
    accentDot: "bg-nb-dot-studio",
  },
];

export const STUDIO_CATALOG_EXTRAS: CatalogItemDetail[] = [
  {
    id: "personalizatusideas-4",
    code: "REF. 04",
    title: "Camiseta Oversize 220g (Doble Estampado)",
    priceCents: 6400000,
    slug: "camiseta-oversize-220g-doble-estampado",
    description:
      "Silueta amplia con cuello acanalado grueso en algodón 220g. Incluye arte en pecho y espalda completa con prueba digital previa.",
    category: "Textil DTF",
    categoryTag: "Textil DTF",
    material: "Algodón grueso 220g cuello rib",
    technique: "DTF frente + espalda (hasta 30 × 40 cm)",
    turnaround: "24 – 48 horas en Cali",
    care: "Lavar al revés con agua fría y no planchar sobre el arte.",
    formatId: "camiseta",
    photos: [{ url: "/media/studio/producto-camiseta-dtf.jpg" }],
  },
  {
    id: "personalizatusideas-5",
    code: "REF. 05",
    title: "Taza Mágica Termosensible 11 oz",
    priceCents: 2400000,
    slug: "taza-magica-termosensible-11-oz",
    description:
      "Acabado negro mate que revela tu fotografía, mensaje o ilustración al servir café o aromática caliente. Incluye caja kraft.",
    category: "Cerámica",
    categoryTag: "Cerámica",
    material: "Cerámica reactiva al calor 11 oz",
    technique: "Sublimación térmica oculta",
    turnaround: "24 horas en Cali",
    care: "Lavar a mano con esponja suave para cuidar el recubrimiento.",
    formatId: "taza",
    photos: [{ url: "/media/studio/producto-taza-ceramica.jpg" }],
  },
  {
    id: "personalizatusideas-6",
    code: "REF. 06",
    title: "Combo Regalo Mascota (Taza + 2 Pares de Medias)",
    priceCents: 2700000,
    slug: "combo-regalo-mascota-taza-medias",
    description:
      "Armamos el retrato de tu mascota en una taza de 11 oz y dos pares de medias estampadas, empacado en caja de papel kraft lista para regalar.",
    category: "Mascotas & Regalos",
    categoryTag: "Mascotas & Regalos",
    material: "Cerámica 11 oz + 2 pares de medias suaves",
    technique: "Recorte manual + sublimación HD",
    turnaround: "24 – 48 horas en Cali",
    care: "Incluye empaque kraft con sello del taller y tarjeta en blanco.",
    formatId: "medias",
    photos: [{ url: "/media/studio/taller-montaje-mesa.jpg" }],
  },
];

export const BASE_PRODUCT_SPECS: Record<
  string,
  Pick<CatalogItemDetail, "code" | "categoryTag" | "material" | "technique" | "turnaround" | "care" | "formatId">
> = {
  "personalizatusideas-1": {
    code: "REF. 01",
    categoryTag: "Textil DTF",
    material: "100% algodón peinado colombiano 190g",
    technique: "DTF de alta definición a color completo",
    turnaround: "24 – 48 horas en Cali",
    care: "Lavar al revés en ciclo suave; planchar por el reverso.",
    formatId: "camiseta",
  },
  "personalizatusideas-2": {
    code: "REF. 02",
    categoryTag: "Cerámica",
    material: "Cerámica horneada clase AAA · 11 oz",
    technique: "Sublimación envolvente de alta temperatura",
    turnaround: "Mismo día o 24 horas en Cali",
    care: "Apta para microondas y uso diario con jabón suave.",
    formatId: "taza",
  },
  "personalizatusideas-3": {
    code: "REF. 03",
    categoryTag: "Mascotas & Regalos",
    material: "Tejido elástico respirable talla única (35–43)",
    technique: "Recorte limpio de foto + sublimación 360°",
    turnaround: "24 horas en Cali",
    care: "Lavar con agua fría; secado natural a la sombra.",
    formatId: "medias",
  },
};

export interface VolumeTier {
  qty: number;
  label: string;
  discountPct: number;
  note: string;
}

export const VOLUME_TIERS: VolumeTier[] = [
  { qty: 1, label: "1 ud.", discountPct: 0, note: "Precio unitario de taller" },
  { qty: 6, label: "6 uds.", discountPct: 8, note: "8% dcto · Regalos o equipo" },
  { qty: 12, label: "12 uds.", discountPct: 15, note: "15% dcto · Emprendimientos" },
  { qty: 24, label: "24 uds.", discountPct: 20, note: "20% dcto · Eventos y marcas" },
  { qty: 50, label: "50 uds.", discountPct: 25, note: "25% dcto · Producción mayorista" },
];

export const WORKSHOP_STEPS = [
  {
    number: "01",
    title: "Envías tu foto, logo o idea",
    detail:
      "Por WhatsApp nos pasas la imagen de tu mascota, una frase, un dibujo o el archivo de tu marca. No necesitas saber diseñar.",
  },
  {
    number: "02",
    title: "Preparamos el montaje digital gratis",
    detail:
      "Antes de imprimir o cobrar el saldo, te mostramos cómo quedará ubicado y proporcionado tu arte sobre la prenda o taza real.",
  },
  {
    number: "03",
    title: "Estampamos en nuestro taller de Cali",
    detail:
      "Con tu visto bueno pasamos a prensa DTF o sublimación horneada en San Nicolás y Granada, revisando color y acabado pieza por pieza.",
  },
  {
    number: "04",
    title: "Domicilio en Cali o envío a toda Colombia",
    detail:
      "Entregamos por mensajería en Santiago de Cali entre 24 y 48 horas, o despachamos con guía por Inter Rapidísimo y Servientrega.",
  },
];
