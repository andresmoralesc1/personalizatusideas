import type { TenantMeta } from "@/components/tenant-layout";
import type { ProductItem } from "@/components/client-interactions";

export const BRAND_META: TenantMeta = {
  "title": "Personaliza tus Ideas",
  "description": "Camisetas algodón 190g, tazas 11 oz y medias estampadas con tu mascota",
  "avatarUrl": "/media/vendors/personaliza/avatar.webp",
  "whatsappPhone": "+573168024666",
  "email": "personalizatusideas@gatocolectivo.com",
  "ciudad": "San Nicolás & Granada, Cali",
  "subdomain": "personalizatusideas",
  "customDomain": "personalizatusideas.local",
  "briefAnswers": {
    "instagram": "@personalizatusideas"
  }
};

export const BRAND_PRODUCTS: ProductItem[] = [
  {
    "id": "personalizatusideas-1",
    "title": "Camiseta Personalizada 100% Algodón Peinado (190g)",
    "priceCents": 5000000,
    "slug": "camiseta-personalizada-100-algodon-peinado-190g",
    "description": "Camiseta Personalizada 100% Algodón Peinado (190g) — $50.000 COP",
    "category": "Estampación Textil DTF & Mugs",
    "photos": [
      {
        "url": "/media/vendors/personaliza/camisa-personalizada.webp"
      }
    ]
  },
  {
    "id": "personalizatusideas-2",
    "title": "Taza Personalizada en Cerámica Horneada (11 oz)",
    "priceCents": 1700000,
    "slug": "taza-personalizada-en-ceramica-horneada-11-oz",
    "description": "Taza Personalizada en Cerámica Horneada (11 oz) — $17.000 COP",
    "category": "Estampación Textil DTF & Mugs",
    "photos": [
      {
        "url": "/media/vendors/personaliza/medias-personalizadas.webp"
      }
    ]
  },
  {
    "id": "personalizatusideas-3",
    "title": "Medias Tobilleras con Estampado de Tu Mascota o Diseño",
    "priceCents": 600000,
    "slug": "medias-tobilleras-con-estampado-de-tu-mascota-o-diseno",
    "description": "Medias Tobilleras con Estampado de Tu Mascota o Diseño — $6.000 COP",
    "category": "Estampación Textil DTF & Mugs",
    "photos": [
      {
        "url": "/media/vendors/personaliza/taza-personalizada.webp"
      }
    ]
  }
];
