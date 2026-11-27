<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Alavanca AUVP: regras do projeto

### SEO e GEO (obrigatório em mudanças grandes)

Toda mudança de nome ou marca, oferta, pessoas, seções, páginas, domínio ou formulário precisa passar pelo checklist de [`docs/seo-geo.md`](docs/seo-geo.md) antes do merge.

- **Textos de SEO e fatos do programa:** fonte única em `src/content/seo.ts`. Não espalhe títulos ou descrições pelo código.
- **Pessoas:** ficam em `src/content/site.ts`.
- **JSON-LD e `/llms.txt`:** só descrevem o que está visível na página. Nada de números, prazos ou promessas inventados.
- **Nomes:** sempre completos. "Augusto Galego", nunca só "Galego".
