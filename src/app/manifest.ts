import type { MetadataRoute } from "next";
import { api, DEFAULT_STORE, safeCall } from "@/lib/api";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const store = await safeCall(() => api.store.get(), DEFAULT_STORE, "store.get (manifest)");

  return {
    name: store.tagline ? `${store.name} · ${store.tagline}` : store.name,
    short_name: store.name,
    description: "Figuras religiosas en yeso y regalería holística.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf3e7",
    theme_color: "#faf3e7",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
