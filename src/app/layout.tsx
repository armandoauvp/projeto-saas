import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import { UtmPropagator } from "@/components/utm-propagator";
import { seo } from "@/content/seo";
import { site } from "@/content/site";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

// Textos vêm de src/content/seo.ts. Ícones, imagem de compartilhamento, manifesto, robots e
// sitemap são arquivos de convenção em src/app (icon.svg, apple-icon.tsx, opengraph-image.tsx...).
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: seo.title, template: `%s | ${seo.siteName}` },
  description: seo.description,
  applicationName: seo.siteName,
  authors: [{ name: "AUVP", url: site.auvpUrl }],
  creator: "AUVP",
  publisher: "AUVP",
  category: "business",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    title: seo.title,
    description: seo.description,
    url: "/",
    type: "website",
    locale: seo.locale,
    siteName: seo.siteName,
  },
  twitter: {
    card: "summary_large_image",
    title: seo.title,
    description: seo.description,
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: seo.themeColor,
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={seo.language} className={`${dmSans.variable} antialiased`}>
      <body className="min-h-screen text-pretty">
        {children}
        <UtmPropagator />
      </body>
    </html>
  );
}
