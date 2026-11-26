import "server-only";
import { JWT } from "google-auth-library";
import type { Application } from "./application-schema";

const KNOWN_UTMS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;

// Ordem das colunas na planilha. A primeira linha da aba deve ter estes títulos.
export const SHEET_HEADERS = [
  "data_hora",
  "nome",
  "email",
  "whatsapp",
  "linkedin",
  "cidade",
  "sobre_voce",
  "curriculo_link",
  "dedicacao",
  "socios",
  "projeto_nome",
  "projeto_link",
  "repo_link",
  "apresentacao_link",
  "apresentacao",
  "estagio",
  "faturamento",
  "usuarios",
  "acessos",
  "custos",
  "infra",
  "numeros_extra",
  ...KNOWN_UTMS,
  "outras_utms",
  "pagina",
  "referrer",
] as const;

export function isSheetsConfigured() {
  return Boolean(
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY && process.env.GOOGLE_SHEET_ID,
  );
}

function toRow(data: Application): string[] {
  const otherUtms = Object.fromEntries(
    Object.entries(data.utm).filter(([key]) => !(KNOWN_UTMS as readonly string[]).includes(key)),
  );
  const values: Record<string, string> = {
    ...Object.fromEntries(Object.entries(data).map(([k, v]) => [k, typeof v === "string" ? v : ""])),
    ...Object.fromEntries(KNOWN_UTMS.map((key) => [key, data.utm[key] ?? ""])),
    data_hora: new Date().toISOString(),
    outras_utms: Object.keys(otherUtms).length ? JSON.stringify(otherUtms) : "",
  };
  return SHEET_HEADERS.map((header) => values[header] ?? "");
}

export async function appendApplication(data: Application) {
  const client = new JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    // A Vercel guarda a chave com "\n" literais.
    key: process.env.GOOGLE_PRIVATE_KEY!.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  const { token } = await client.getAccessToken();
  const tab = process.env.GOOGLE_SHEET_TAB || "Inscrições";
  const range = encodeURIComponent(`'${tab}'!A1`);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${process.env.GOOGLE_SHEET_ID}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;

  // RAW grava tudo como texto, então "=FORMULA" enviada no formulário não executa.
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ values: [toRow(data)] }),
  });
  if (!response.ok) {
    throw new Error(`Sheets respondeu ${response.status}: ${await response.text()}`);
  }
}
