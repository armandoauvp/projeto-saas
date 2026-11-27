import type { MetadataRoute } from "next";
import { pageUrl } from "@/content/seo";

// Buscadores e assistentes de IA podem ler a página; a API do formulário fica de fora.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }],
    sitemap: pageUrl("/sitemap.xml"),
  };
}
