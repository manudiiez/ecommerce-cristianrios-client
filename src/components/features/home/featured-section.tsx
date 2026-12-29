import Link from "next/link";
import type { Category, Finish, FinishId, Product, Size, WorldId } from "@/lib/api";
import { ProductCard } from "@/components/features/catalog/product-card";
import { FeaturedCarousel } from "@/components/features/home/featured-carousel";

interface FeaturedSectionProps {
  world: WorldId;
  title: string;
  linkLabel: string;
  /** Vacío = ese mundo no tiene ningún destacado: la sección no se muestra. */
  products: Product[];
  categories: Category[];
  allSizes: Record<string, Size>;
  finishes: Record<FinishId, Finish>;
}

export function FeaturedSection({
  world,
  title,
  linkLabel,
  products,
  categories,
  allSizes,
  finishes,
}: FeaturedSectionProps) {
  if (products.length === 0) return null;

  return (
    <section className="wrap pt-12 sm:pt-16">
      <FeaturedCarousel
        title={title}
        link={
          <Link
            href={`/${world}`}
            className="inline-flex min-h-12 items-center text-lg font-semibold underline underline-offset-[5px]"
          >
            {linkLabel}
          </Link>
        }
      >
        {products.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            categoryName={categories.find((c) => c.id === p.cat)?.name ?? ""}
            allSizes={allSizes}
            finishes={finishes}
          />
        ))}
      </FeaturedCarousel>
    </section>
  );
}
