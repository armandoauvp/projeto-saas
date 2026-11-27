import { ImageResponse } from "next/og";

// Ícone da tela inicial do iOS: o mesmo símbolo do icon.svg, sem cantos (o iOS arredonda sozinho).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0e0d0c" }}>
        <svg width="180" height="180" viewBox="0 0 64 64">
          <g transform="translate(32 34) scale(0.52) translate(-34 -63)">
            <path d="M8,100 L34,58 L60,100 Z" fill="#ff7a1a" />
            <g transform="rotate(-22 34 52)">
              <rect x="-18" y="45.5" width="104" height="13" fill="#ffffff" />
            </g>
          </g>
        </svg>
      </div>
    ),
    size,
  );
}
