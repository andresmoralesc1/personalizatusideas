import { PersonalizaTusIdeasBespokeHome } from "@/components/brand-home";
import { BRAND_META, BRAND_PRODUCTS } from "@/lib/brand-data";
import { loadLiveCatalog } from "@/lib/gato-catalog";

export const revalidate = 60;

export default async function HomePage() {
  const { meta, products } = await loadLiveCatalog({
    subdomain: "personalizatusideas",
    fallbackMeta: BRAND_META,
    fallbackProducts: BRAND_PRODUCTS,
    priceMultiplier: 100,
  });
  return <PersonalizaTusIdeasBespokeHome meta={meta} products={products} />;
}
