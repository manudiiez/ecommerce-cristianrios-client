import Link from "next/link";
import type { Category, Finish, FinishId, Product, Size, World, WorldId } from "@/lib/api";
import { Ico } from "@/components/ui/icon";
import { ProductCard } from "@/components/features/catalog/product-card";
import { FeaturedCarousel } from "@/components/features/home/featured-carousel";
import { EmptyState } from "@/components/ui/empty-state";
import { worldAccent } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 4;

interface FeaturedRowProps {
  world: WorldId;
  title: string;
  kicker: string;
  products: Product[];
  worlds: World[];
  categories: Category[];
  allSizes: Record<string, Size>;
  finishes: Record<FinishId, Finish>;
}

export function FeaturedRow({
  world,
  title,
  kicker,
  products,
  worlds,
  categories,
  allSizes,
  finishes,
}: FeaturedRowProps) {
  const w = worlds.find((x) => x.id === world)!;

  return (
    <section className={"section world-band " + world}>
      <div className="wrap">
        <div className="sec-head">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface py-1.5 px-[13px] text-xs font-bold tracking-[0.04em] uppercase">
              <span className={cn("h-[9px] w-[9px] rounded-full", worldAccent(world) === "clay" ? "bg-clay" : "bg-rose")}></span>
              {w.name}
            </span>
            <span className="kicker" style={{ display: "block", marginTop: 10 }}>
              {kicker}
            </span>
            <h2>{title}</h2>
          </div>
          <Link href={`/${world}`} className="link">
            Ver todo {w.name} <Ico.arrow />
          </Link>
        </div>
        {products.length === 0 ? (
          <EmptyState message="Pronto vamos a sumar destacados de este mundo." />
        ) : products.length > PAGE_SIZE ? (
          <FeaturedCarousel world={world} products={products} categories={categories} allSizes={allSizes} finishes={finishes} />
        ) : (
          <div className="grid grid-4">
            {products.map((p) => {
              const cat = categories.find((c) => c.id === p.cat);
              return (
                <ProductCard
                  key={p.id}
                  product={p}
                  categoryName={cat?.name ?? ""}
                  allSizes={allSizes}
                  finishes={finishes}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
