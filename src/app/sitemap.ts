import type { MetadataRoute } from "next";
import { pageUrl } from "@/content/seo";

// Uma entrada por página pública. Página nova: adicione aqui (ver docs/seo-geo.md).
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: pageUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: pageUrl("/privacidade"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
