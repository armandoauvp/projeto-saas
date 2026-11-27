// Fonte única de SEO e GEO da página. Metadados, imagem de compartilhamento, dados estruturados
// (JSON-LD) e o /llms.txt leem daqui. Ao mudar oferta, pessoas, seções ou domínio, atualize este
// arquivo e siga o checklist em docs/seo-geo.md.
import { people, site } from "./site";

export const seo = {
  siteName: "Alavanca AUVP",
  locale: "pt_BR",
  language: "pt-BR",
  // Até ~60 caracteres: aparece como título no Google e na aba.
  title: "Alavanca AUVP | Augusto Galego e AUVP investem no seu SaaS",
  // Até ~155 caracteres: descrição no Google e nos cards de compartilhamento.
  description:
    "Augusto Galego e a AUVP investem em SaaS e empresas de tecnologia: participação pequena, valuation justo e o founder com a maior parte. Inscreva seu projeto.",
  // Texto alternativo da imagem de compartilhamento.
  ogAlt: "Alavanca AUVP: a gente investe no seu SaaS. A maior parte continua sua.",
  themeColor: "#0e0d0c",
};

// Fatos do programa em frases curtas e autossuficientes. Servem para o JSON-LD e para o /llms.txt,
// que é o que assistentes de IA leem para responder sobre a iniciativa. Só o que a página afirma.
export const programFacts = {
  oQueE:
    "Alavanca AUVP é uma iniciativa de investimento em SaaS e empresas de tecnologia brasileiras, conduzida por Augusto Galego, criador de conteúdo de tecnologia, e pela AUVP.",
  tese:
    "O investimento compra uma participação pequena da empresa, num valuation justo. O founder continua dono da maior parte.",
  oQueEntra: [
    "Dinheiro: investimento para o founder trabalhar full-time no projeto o quanto antes.",
    "Conhecimento: contato direto com founders de sucesso e uma rede de talentos com experiência em contratação.",
    "Acesso: o alcance de Augusto Galego no YouTube, no Instagram e no LinkedIn, e a comunidade da AUVP, que impacta milhões de investidores todo mês.",
  ],
  requisitos: [
    "Qualquer pessoa pode se inscrever.",
    "A iniciativa quer o founder trabalhando full-time no projeto o mais rápido possível.",
    "Investir em startup early stage é investir nos founders, por isso a inscrição pergunta sobre a pessoa e sobre o produto.",
  ],
  passos: [
    ["Inscrição", "O founder preenche o formulário com o projeto, os números que tiver e um pouco sobre si."],
    ["Avaliação", "A equipe avalia quais projetos fazem sentido e em quais tem capacidade de contribuir."],
    ["Conversa", "A equipe entra em contato com os founders dos projetos selecionados."],
    ["Proposta", "Com a conversa feita, o próximo passo é uma proposta de sociedade."],
  ] as const,
  comoSeInscrever: "A inscrição é feita pelo formulário na própria página, em 4 etapas: você, o projeto, os números e o envio.",
};

export const pageUrl = (path = "/") => new URL(path, site.url).toString();

// JSON-LD da página inicial. Espelha só o que está visível na página.
export function homeJsonLd() {
  const orgId = pageUrl("/#auvp");
  const siteId = pageUrl("/#website");
  const pageId = pageUrl("/#webpage");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: "AUVP",
        url: site.auvpUrl,
      },
      {
        "@type": "WebSite",
        "@id": siteId,
        name: seo.siteName,
        url: pageUrl("/"),
        inLanguage: seo.language,
        publisher: { "@id": orgId },
      },
      {
        "@type": "WebPage",
        "@id": pageId,
        url: pageUrl("/"),
        name: seo.title,
        description: seo.description,
        inLanguage: seo.language,
        isPartOf: { "@id": siteId },
        primaryImageOfPage: pageUrl("/opengraph-image"),
        about: programFacts.oQueE,
        mentions: people.map((p) => ({ "@id": pageUrl(`/#${slug(p.name)}`) })),
      },
      ...people.map((p) => ({
        "@type": "Person",
        "@id": pageUrl(`/#${slug(p.name)}`),
        name: p.name,
        jobTitle: p.role.join(", "),
        ...(p.name === "Alyf Mendonça" ? { worksFor: { "@id": orgId } } : {}),
        ...(p.photo ? { image: pageUrl(p.photo) } : {}),
      })),
      {
        "@type": "HowTo",
        "@id": pageUrl("/#como-funciona"),
        name: "Como se inscrever na Alavanca AUVP",
        description: programFacts.comoSeInscrever,
        inLanguage: seo.language,
        step: programFacts.passos.map(([name, text], i) => ({
          "@type": "HowToStep",
          position: i + 1,
          name,
          text,
        })),
      },
    ],
  };
}

function slug(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
