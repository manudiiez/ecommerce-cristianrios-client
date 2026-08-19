import type { FinishId, GalleryImage, Media, ProductImage } from "@/lib/api";

export function coverImage(images?: GalleryImage[] | null): Media | undefined {
  return images?.find((i) => i.cover)?.image;
}

export interface ImageMatchCriteria {
  finishId?: FinishId;
  sizeId?: string;
  priority?: "finish" | "size";
}

export function productImage(
  images: ProductImage[] | undefined,
  { finishId, sizeId, priority = "finish" }: ImageMatchCriteria = {},
): Media | undefined {
  if (!images?.length) return undefined;

  const byFinish = finishId ? images.find((i) => i.finish === finishId) : undefined;
  const bySize = sizeId ? images.find((i) => i.size === sizeId) : undefined;
  const [first, second] = priority === "size" ? [bySize, byFinish] : [byFinish, bySize];

  return (first ?? second)?.image ?? coverImage(images);
}

export function productImageIndex(images: ProductImage[] | undefined, criteria?: ImageMatchCriteria): number {
  const media = productImage(images, criteria);
  if (!media || !images) return 0;
  const idx = images.findIndex((i) => i.image.id === media.id);
  return idx >= 0 ? idx : 0;
}

export type MediaVariant = "thumbnail" | "original";

export function mediaUrl(media: Media | undefined | null, variant: MediaVariant = "thumbnail"): string | undefined {
  if (!media) return undefined;
  if (variant === "original") return media.url;
  return media.sizes[variant]?.url ?? media.url;
}
