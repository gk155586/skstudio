import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SK Photo Studio Pune",
    short_name: "SK Studio",
    description:
      "Pune's premier photography studio for cinematic weddings, maternity portraits, newborn & baby shoots, and luxury handcrafted photo frames.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0b0c",
    theme_color: "#d1b06c",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
