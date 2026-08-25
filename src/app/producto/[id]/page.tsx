import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crumb } from "@/components/features/catalog/crumb";
import { ProductDetailView } from "@/components/features/product/product-detail-view";
import { JsonLd } from "@/components/seo/json-ld";
import { api, DEFAULT_STORE, safeCall } from "@/lib/api";
import type { PriceQuote } from "@/lib/api";
import { coverImage, mediaUrl } from "@/lib/images";
import { SITE_URL } from "@/lib/seo";

interface ProductPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ size?: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await safeCall(() => api.products.getById(id), null, "products.getById (metadata)");
  if (!product) return {};

  const image = mediaUrl(coverImage(product.images), "original");
  const description = product.blurb || `${product.name} — figuras en yeso. Consultá disponibilidad y precio por WhatsApp.`;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/producto/${id}` },
    openGraph: { title: product.name, description, images: image ? [image] : undefined },
    twitter: { title: product.name, description, images: image ? [image] : undefined },
  };
}

export default async function ProductPage({ params, searchParams }: ProductPageProps) {
  const { id } = await params;
  const { size } = await searchParams;

  const product = await api.products.getById(id);
  if (!product) notFound();

  const [category, worlds, categories, allSizes, finishes, worldSizes, related, store] = await Promise.all([
    product.cat ? api.catalog.getCategoryById(product.cat) : Promise.resolve(null),
    api.catalog.getWorlds(),
    api.catalog.getCategories(),
    api.catalog.getAllSizes(),
    api.catalog.getFinishes(),
    api.catalog.getSizesForWorld(product.world),
    safeCall(() => api.products.getRelated(product), [], "products.getRelated (producto)"),
    safeCall(() => api.store.get(), DEFAULT_STORE, "store.get (producto)"),
  ]);
  const w = worlds.find((x) => x.id === product.world)!;
  const productSizes = worldSizes.filter((s) => product.availableSizes.includes(s.id));
  const initialSizeId = size && product.availableSizes.includes(size) ? size : product.availableSizes[0];

  const priceEntries = await Promise.all(
    productSizes.flatMap((s) =>
      product.finishes.map(async (finishId) => {
        const fallback: PriceQuote = { price: s.price + (finishId === "pintada" ? s.paintedAdd : 0) };
        const quote = await safeCall(
          () => api.pricing.quote({ productSlug: product.id, sizeSlug: s.id, finishSlug: finishId }),
          fallback,
          `pricing.quote (${s.id}|${finishId})`,
        );
        return [`${s.id}|${finishId}`, quote] as const;
      }),
    ),
  );
  const priceMap: Record<string, PriceQuote> = Object.fromEntries(priceEntries);
  const prices = Object.values(priceMap).map((q) => q.price);
  const productImage = mediaUrl(coverImage(product.images), "original");
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.blurb || `${product.name} — figuras en yeso.`,
    ...(productImage ? { image: [productImage] } : {}),
    url: `${SITE_URL}/producto/${product.id}`,
    ...(prices.length > 0
      ? {
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "ARS",
            lowPrice: Math.min(...prices),
            highPrice: Math.max(...prices),
            availability: "https://schema.org/InStock",
          },
        }
      : {}),
  };

  return (
    <main className="animate-fade-in" id="main">
      <JsonLd data={productJsonLd} />
      <Crumb
        trail={[
          { label: "Inicio", href: "/" },
          { label: w.name, href: `/${product.world}` },
          ...(category ? [{ label: category.name, href: `/categoria/${category.id}` }] : []),
          { label: product.name },
        ]}
      />
      <ProductDetailView
        product={product}
        category={category}
        productSizes={productSizes}
        allSizes={allSizes}
        finishes={finishes}
        initialSizeId={initialSizeId}
        related={related}
        categories={categories}
        priceMap={priceMap}
        store={store}
      />
    </main>
  );
}
