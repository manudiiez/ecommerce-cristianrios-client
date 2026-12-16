import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Ofertas flash se reemplazó por la Tienda: cada oferta se copió como
  // producto con slug `tienda-<slug de la oferta>`.
  async redirects() {
    return [
      { source: "/ofertas-flash", destination: "/tienda", permanent: true },
      { source: "/ofertas-flash/:slug", destination: "/producto/tienda-:slug", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
