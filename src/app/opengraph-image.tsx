import { ImageResponse } from "next/og";
import { seo } from "@/content/seo";
import { site } from "@/content/site";

// Imagem de compartilhamento (WhatsApp, LinkedIn, X, Slack...). Mesmo degradê e símbolo da página.
export const alt = seo.ogAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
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
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="72" height="56" viewBox="-18 26 104 76">
            <path d="M8,100 L34,58 L60,100 Z" fill="#0e0d0c" />
            <g transform="rotate(-22 34 52)">
              <rect x="-18" y="45.5" width="104" height="13" fill="#f3f1ec" />
            </g>
          </svg>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 600, letterSpacing: -1 }}>alavanca</div>
          <div style={{ display: "flex", fontSize: 22, opacity: 0.85, marginLeft: 8 }}>{site.partners}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 600, lineHeight: 1.02, letterSpacing: -2, maxWidth: 900 }}>
            A gente investe no seu SaaS. A maior parte continua sua.
          </div>
          <div style={{ display: "flex", fontSize: 28, opacity: 0.85 }}>
            Participação pequena, valuation justo. Inscreva seu projeto.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
