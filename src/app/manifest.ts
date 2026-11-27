import type { MetadataRoute } from "next";
import { seo } from "@/content/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: seo.siteName,
    short_name: "Alavanca",
    description: seo.description,
    lang: seo.language,
    start_url: "/",
    display: "browser",
    background_color: seo.themeColor,
    theme_color: seo.themeColor,
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
