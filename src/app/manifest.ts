import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kushi.family", short_name: "Kushi", description: "A happy family, one day at a time",
    start_url: "/", scope: "/", display: "standalone", orientation: "portrait", background_color: "#D9EEE3", theme_color: "#1F7A78",
    icons: [
      { src: "/icons/192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
