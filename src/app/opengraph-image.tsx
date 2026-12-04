import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { seo } from "@/content/seo";

// Imagem de compartilhamento (WhatsApp, LinkedIn, X, Slack...). Mesmo degradê da página e a logo oficial
// (lida de public/brand, então acompanha a marca).
export const alt = seo.ogAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const svg = await readFile(join(process.cwd(), "public/brand/merge-auvp-branca.svg"));
  const logo = `data:image/svg+xml;base64,${svg.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          color: "#f3f1ec",
          background: "linear-gradient(180deg, #d9692a 0%, #c4561d 22%, #7e2a10 52%, #2a0f07 78%, #0e0d0c 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt="" width={265} height={60} />
          <div style={{ display: "flex", fontSize: 24, opacity: 0.85 }}>com Augusto Galego</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 600, lineHeight: 1.02, letterSpacing: -2, maxWidth: 900 }}>
            A gente vira sócio do seu SaaS. A maior parte continua sua.
          </div>
          <div style={{ display: "flex", fontSize: 28, opacity: 0.85 }}>
            Smart money: distribuição, conhecimento e rede. Inscreva seu projeto.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
