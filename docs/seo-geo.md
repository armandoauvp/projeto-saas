# SEO e GEO da Alavanca AUVP

Diretriz para manter a página encontrável no Google (SEO) e bem descrita por assistentes de IA como ChatGPT, Claude, Gemini e Perplexity (GEO). Vale para pessoas e para IAs que editarem este projeto.

**Regra:** toda mudança grande no projeto passa por este checklist antes do merge. Contam como grande: nome ou marca, oferta e tese do investimento, pessoas envolvidas, seções da página, páginas novas, domínio e formulário.

## Onde cada coisa mora

| O quê | Arquivo | Observação |
| --- | --- | --- |
| Título, descrição, idioma, cor do tema | `src/content/seo.ts` (`seo`) | Fonte única. O layout, o manifesto e a imagem de compartilhamento leem daqui. |
| Fatos do programa (o que é, tese, o que entra, requisitos, passos) | `src/content/seo.ts` (`programFacts`) | Alimentam o JSON-LD e o `/llms.txt`. Só o que a página afirma. |
| Dados estruturados (schema.org) | `src/content/seo.ts` (`homeJsonLd`), renderizado em `src/app/page.tsx` | Organization, WebSite, WebPage, Person e HowTo. |
| Pessoas | `src/content/site.ts` (`people`) | Nome, cargo e foto. Entram nos cards, no JSON-LD e no `/llms.txt`. |
| Metadados globais (Open Graph, Twitter, robots) | `src/app/layout.tsx` | Usa `seo`. Páginas internas definem só `title` (o modelo vira "Título \| Alavanca AUVP"), `description` e `alternates.canonical`. |
| Imagem de compartilhamento 1200×630 | `src/app/opengraph-image.tsx` | Gerada no build. Tem título e chamada próprios; mantenha alinhados com o hero. |
| Favicon e ícones | `src/app/icon.svg`, `src/app/favicon.ico`, `src/app/apple-icon.tsx` | O `.ico` (16/32/48 px) é gerado a partir do `apple-icon`; ver "Regerar o favicon.ico". |
| Manifesto | `src/app/manifest.ts` | |
| robots.txt | `src/app/robots.ts` | Libera tudo, menos `/api/`. |
| sitemap.xml | `src/app/sitemap.ts` | Uma entrada por página pública. |
| Resumo para IAs | `src/app/llms.txt/route.ts` | Gerado de `seo.ts` e `site.ts`. |
| Domínio | `NEXT_PUBLIC_SITE_URL` (Vercel) | Base do canonical, das URLs absolutas, do sitemap e do JSON-LD. |

## Checklist por tipo de mudança

**Nome, marca ou oferta mudou**
- [ ] `seo.title` (até ~60 caracteres) e `seo.description` (até ~155) refletem a oferta nova.
- [ ] `programFacts` reescrito com frases curtas, factuais e autossuficientes, sem números ou promessas que a página não faz.
- [ ] Hero, imagem de compartilhamento (`opengraph-image.tsx`) e `seo.ogAlt` dizem a mesma coisa.
- [ ] Logo, `icon.svg`, `apple-icon.tsx` e `favicon.ico` atualizados se a marca mudou.

**Pessoas mudaram**
- [ ] `people` em `site.ts` (nome completo, cargo exato, foto em `public/team/`).
- [ ] Sempre o nome completo: "Augusto Galego", nunca só "Galego".
- [ ] Texto que cita as pessoas na página e em `programFacts` revisado.

**Seção nova ou removida**
- [ ] Um único `h1` na página; seções com `h2` e `aria-labelledby`; subtítulos com `h3`.
- [ ] Imagem de conteúdo com `alt` descritivo, e decorativa com `alt=""`. Sempre com `width` e `height`.
- [ ] Se a seção traz fatos do programa (requisitos, passos, benefícios), espelhe em `programFacts`.
- [ ] JSON-LD só descreve o que está visível. Não crie FAQ, avaliação ou preço que a página não mostra.

**Página nova**
- [ ] `metadata` com `title`, `description` e `alternates.canonical`.
- [ ] Entrada em `src/app/sitemap.ts`.
- [ ] Link no `/llms.txt` se for relevante para quem pergunta sobre a iniciativa.
- [ ] Página que não deve aparecer no Google: `robots: { index: false }` na metadata da página.

**Domínio mudou**
- [ ] `NEXT_PUBLIC_SITE_URL` na Vercel e no `.env.example`.
- [ ] Conferir `/robots.txt`, `/sitemap.xml`, `/llms.txt` e o canonical no HTML.
- [ ] Reenviar o sitemap no Google Search Console.

## GEO: como escrever para assistentes de IA

- **Frases que se sustentam sozinhas.** "Alavanca AUVP é uma iniciativa de investimento em SaaS..." em vez de "aqui a gente...". Assistentes citam trechos soltos.
- **Nomes completos e entidades claras.** Pessoa, empresa e programa sempre pelo nome.
- **Fatos no texto visível.** O que só existe em imagem, vídeo ou animação não é lido.
- **Nada inventado.** Números, prazos, valores e garantias só entram se forem oficiais e estiverem na página.
- **`/llms.txt` em dia.** Ele é gerado, mas os fatos vêm de `programFacts`; revise depois de cada mudança de oferta.

## Verificação antes de publicar

1. `npm run build` passa.
2. No HTML de `/` aparecem: `<title>`, `meta description`, `link rel="canonical"`, `og:image`, `twitter:card`, `link rel="icon"` e o `<script type="application/ld+json">`.
3. `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/manifest.webmanifest`, `/opengraph-image` e `/icon.svg` respondem 200.
4. JSON-LD válido no [Rich Results Test](https://search.google.com/test/rich-results) ou no [Schema Markup Validator](https://validator.schema.org/).
5. Prévia de compartilhamento conferida (por exemplo, colando o link no WhatsApp ou no LinkedIn Post Inspector).

## Regerar o favicon.ico

O `.ico` não é gerado automaticamente. Com o servidor de dev rodando:

1. Baixe `http://localhost:3000/apple-icon` (PNG 180 px).
2. Gere 16, 32 e 48 px com `ffmpeg -i apple.png -vf scale=32:32:flags=lanczos i32.png` (idem para 16 e 48).
3. Empacote os três PNGs num ICO. Cada entrada do diretório aponta para o PNG inteiro, formato aceito desde o Windows Vista.
