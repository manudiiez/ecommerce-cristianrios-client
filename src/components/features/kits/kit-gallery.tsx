"use client";

import Image from "next/image";
import { useState } from "react";
import type { GalleryImage, WorldId } from "@/lib/api";
import { Ico } from "@/components/ui/icon";
import { Lightbox } from "@/components/ui/lightbox";
import { Placeholder } from "@/components/ui/placeholder";
import { useSwipe } from "@/hooks/use-swipe";
import { mediaUrl } from "@/lib/images";
import { cn } from "@/lib/utils";

const navBtnClass =
  "absolute top-1/2 z-[2] flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-ink shadow-[var(--shadow-brand)] transition duration-150 hover:bg-white";

export function KitGallery({ world, images, name }: { world: WorldId; images: GalleryImage[]; name?: string }) {
  const [index, setIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const count = images.length;

  const goToIndex = (i: number) => setIndex(((i % count) + count) % count);
  const swipe = useSwipe({
    onSwipeLeft: () => goToIndex(index + 1),
    onSwipeRight: () => goToIndex(index - 1),
    disabled: count <= 1,
  });

  const fallbackAlt = name ? `${name} — kit de figuras de yeso` : "Kit";

  if (count === 0) {
    return <Placeholder world={world} label={fallbackAlt} variant="original" style={{ aspectRatio: "1 / 1" }} />;
  }

  const media = images[index].image;
  const src = mediaUrl(media, "original") ?? media.url;

  return (
    <>
      <div
        className="relative aspect-square cursor-pointer overflow-hidden rounded-lg bg-paper-2"
        style={swipe.style}
        {...swipe.handlers}
        onClick={() => {
          if (!swipe.wasDragging()) setLightboxIndex(index);
        }}
        role="button"
        aria-label="Ampliar imagen"
      >
        <Image src={src} alt={media.alt || fallbackAlt} fill sizes="(max-width: 880px) 100vw, 55vw" className="object-contain" />
        <div className="pointer-events-none absolute right-3 bottom-3 z-[2] flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm">
          <Ico.expand style={{ fontSize: 15 }} />
        </div>
        {count > 1 && (
          <>
            <button
              type="button"
              className={cn(navBtnClass, "left-3")}
              onClick={(e) => {
                e.stopPropagation();
                goToIndex(index - 1);
              }}
              aria-label="Imagen anterior"
            >
              <Ico.arrow style={{ fontSize: 18, transform: "rotate(180deg)" }} />
            </button>
            <button
              type="button"
              className={cn(navBtnClass, "right-3")}
              onClick={(e) => {
                e.stopPropagation();
                goToIndex(index + 1);
              }}
              aria-label="Imagen siguiente"
            >
              <Ico.arrow style={{ fontSize: 18 }} />
            </button>
          </>
        )}
      </div>
      {count > 1 && (
        <div className="mt-3 flex justify-center gap-2">
          {images.map((img, i) => (
            <button
              key={img.image.id}
              type="button"
              className={cn("h-[9px] w-[9px] cursor-pointer rounded-full border-0 p-0", i === index ? "bg-ink" : "bg-line")}
              onClick={() => goToIndex(i)}
              aria-label={`Ver imagen ${i + 1}`}
            />
          ))}
        </div>
      )}
      {lightboxIndex !== null && (
        <Lightbox
          images={images.map((i) => i.image)}
          index={lightboxIndex}
          onIndexChange={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </>
  );
}
