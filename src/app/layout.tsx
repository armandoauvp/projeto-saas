import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import { UtmPropagator } from "@/components/utm-propagator";
import { site } from "@/content/site";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const description =
  "O Galego e a AUVP investem em SaaS e empresas de tecnologia brasileiras: participação pequena, valuation justo, e o founder com a maior parte. Inscreva seu projeto.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "Alavanca AUVP | Galego e AUVP investem no seu SaaS",
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Alavanca AUVP | Galego e AUVP investem no seu SaaS",
    description,
    type: "website",
    locale: "pt_BR",
    siteName: "Alavanca AUVP",
  },
};

export const viewport: Viewport = {
  themeColor: "#0e0d0c",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${dmSans.variable} antialiased`}>
      <body className="min-h-screen text-pretty">
        {children}
        <UtmPropagator />
      </body>
    </html>
  );
}
