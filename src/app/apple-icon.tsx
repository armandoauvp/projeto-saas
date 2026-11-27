import { ImageResponse } from "next/og";

// Ícone da tela inicial do iOS: o "m" da marca (2º arco em laranja), sem cantos (o iOS arredonda sozinho).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0e0d0c" }}>
        <svg width="180" height="180" viewBox="0 0 64 64">
          <g transform="translate(32 33.5) scale(0.62) translate(-38.5 -73.75)" fill="none" strokeWidth="13">
            <path d="M6.5,100 V70 a16,16 0 0,1 32,0 V100" stroke="#f3f1ec" />
            <path d="M38.5,70 a16,16 0 0,1 32,0 V100" stroke="#ff7a1a" />
          </g>
        </svg>
      </div>
    ),
    size,
  );
}
