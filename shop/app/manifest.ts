import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Yashodanandan Poshak Bhandar",
    short_name: "Yashoda Poshak",
    description: "Dresses from Yashodanandan Poshak Bhandar, Delhi — order on WhatsApp.",
    start_url: "/",
    display: "standalone",
    background_color: "#FBF7F4",
    theme_color: "#5B1F3A",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
