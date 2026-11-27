# Alavanca AUVP (Augusto Galego × AUVP)

Landing page de captação de SaaS e empresas de tecnologia para investimento. Next.js 16 (App Router) + Tailwind 4, deploy na Vercel.

## Rodar local

```bash
npm install
cp .env.example .env.local   # opcional em dev
npm run dev
```

Sem as variáveis do Google Sheets, o formulário funciona em dev e só registra a inscrição no console do servidor. Em produção, sem elas, o envio retorna erro.

## O que editar sem mexer em layout

`src/content/site.ts`:

- `youtubeVideoId`: ID do vídeo do Augusto Galego. Vazio esconde a seção do vídeo.
- `galegoChannelUrl`: link do canal (aparece no rodapé).
- `privacyEmail`: e-mail para pedidos LGPD.
- `people[].photo`: fotos em `/public/team/`. Sem foto, a pessoa aparece só com nome e cargo.

## SEO e GEO

Títulos, descrições e fatos do programa ficam em `src/content/seo.ts`. O checklist do que atualizar quando o projeto mudar está em [`docs/seo-geo.md`](docs/seo-geo.md).

## Google Sheets

1. Crie uma conta de serviço no Google Cloud com a API do Google Sheets ativada e gere uma chave JSON.
2. Crie a planilha, renomeie a aba para `Inscrições` (ou ajuste `GOOGLE_SHEET_TAB`) e compartilhe a planilha com o e-mail da conta de serviço como editor.
3. Na primeira linha da aba, coloque os cabeçalhos na ordem de `SHEET_HEADERS` em `src/lib/sheets.ts`.
4. Configure `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` e `GOOGLE_SHEET_ID` na Vercel.

Os valores são gravados com `valueInputOption=RAW`, então texto começando com `=` não vira fórmula.

## Anti-spam

Campo escondido (honeypot) sempre ativo. Para ligar o Cloudflare Turnstile, configure `NEXT_PUBLIC_TURNSTILE_SITE_KEY` e `TURNSTILE_SECRET_KEY`.

## UTMs

`src/lib/utm.ts` e `src/components/utm-propagator.tsx`:

- Parâmetros `utm_*` da URL ficam no `sessionStorage` durante a visita. UTMs novas na URL substituem as guardadas.
- Links internos recebem as UTMs na hora do clique, sem sobrescrever parâmetros que o link já tenha. Links externos e o canonical não mudam.
- Cada inscrição grava as UTMs em colunas próprias na planilha.

## Deploy

Importe o repositório na Vercel (framework Next.js detectado automaticamente) e configure as variáveis de `.env.example`.
