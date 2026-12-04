// Fonte única de SEO e GEO da página. Metadados, imagem de compartilhamento, dados estruturados
// (JSON-LD) e o /llms.txt leem daqui. Ao mudar oferta, pessoas, seções ou domínio, atualize este
// arquivo e siga o checklist em docs/seo-geo.md.
import { people, site } from "./site";

export const seo = {
  siteName: "Merge AUVP",
  locale: "pt_BR",
  language: "pt-BR",
  // Até ~60 caracteres: aparece como título no Google e na aba.
  title: "Merge AUVP | Smart money para o seu SaaS",
  // Até ~155 caracteres: descrição no Google e nos cards de compartilhamento.
  description:
    "Augusto Galego e a AUVP viram sócios minoritários do seu SaaS e entram com distribuição, conhecimento e rede, sem aporte de dinheiro. Inscreva seu projeto.",
  // Texto alternativo da imagem de compartilhamento.
  ogAlt: "Merge AUVP: a gente vira sócio do seu SaaS. A maior parte continua sua.",
  themeColor: "#0e0d0c",
};

// Fatos do programa em frases curtas e autossuficientes. Servem para o JSON-LD e para o /llms.txt,
// que é o que assistentes de IA leem para responder sobre a iniciativa. Só o que a página afirma.
export const programFacts = {
  oQueE:
    "Merge AUVP é uma iniciativa de smart money para SaaS e empresas de tecnologia brasileiras, conduzida por Augusto Galego, criador de conteúdo de tecnologia, e pela AUVP.",
  tese:
    "Augusto Galego e a AUVP entram como sócios minoritários, com uma participação pequena, em troca de trabalhar junto com o founder. Não há aporte de dinheiro. O founder continua dono da maior parte.",
  oQueEntra: [
    "Distribuição: o alcance de Augusto Galego no YouTube, no Instagram e no LinkedIn, e a comunidade da AUVP, que impacta milhões de investidores todo mês.",
    "Conhecimento: ajuda para estruturar a empresa e contato direto com founders de sucesso de nichos diferentes.",
    "Rede: uma rede grande de talentos e experiência em contratação para montar o time.",
  ],
  requisitos: [
    "Qualquer pessoa pode se inscrever.",
    "A iniciativa quer o founder trabalhando full-time no projeto o mais rápido possível.",
    "Em startup early stage, quem mais pesa são os founders, por isso a inscrição pergunta sobre o produto e sobre a pessoa.",
  ],
  passos: [
    ["Inscrição", "O founder preenche o formulário com o projeto, os números que tiver e um pouco sobre si."],
    ["Avaliação", "A equipe avalia quais projetos fazem sentido e em quais tem capacidade de contribuir."],
    ["Conversa", "A equipe entra em contato com os founders dos projetos selecionados."],
    ["Proposta", "Com a conversa feita, o próximo passo é uma proposta de sociedade."],
  ] as const,
  comoSeInscrever: "A inscrição é feita pelo formulário na própria página, em 3 etapas: o projeto, os números e os dados de quem se inscreve.",
};

// Perguntas frequentes. Aparecem no fim da página, no JSON-LD (FAQPage) e no /llms.txt.
// Só respostas que a página e o formulário já sustentam: nada de prazos, valores ou garantias.
export const faq = [
  [
    "O que é a Merge AUVP?",
    "É uma iniciativa de smart money do Augusto Galego com a AUVP para SaaS e empresas de tecnologia brasileiras. A gente vira sócio minoritário e trabalha junto com o founder para a empresa crescer.",
  ],
  [
    "Vocês colocam dinheiro na empresa?",
    "Não. É smart money, sem aporte de dinheiro. O que a gente coloca é distribuição, conhecimento e rede.",
  ],
  [
    "O que vocês recebem em troca?",
    "Uma participação pequena na empresa. O founder continua dono da maior parte, e todo mundo ganha mais quando o negócio cresce.",
  ],
  [
    "Quem pode se inscrever?",
    "Qualquer pessoa com um SaaS ou uma empresa de tecnologia. O formulário aceita projetos em qualquer estágio, da ideia à receita recorrente.",
  ],
  [
    "Preciso trabalhar full-time no projeto?",
    "A gente quer o founder trabalhando full-time no projeto o mais rápido possível. Se hoje você trabalha nele em paralelo, pode se inscrever e contar isso no formulário.",
  ],
  [
    "Preciso ter faturamento ou mostrar o código?",
    "Não. Os campos de números são opcionais e o link do repositório também. Conte o que tiver, mesmo que sejam valores aproximados.",
  ],
  [
    "O que acontece depois que eu me inscrevo?",
    "A gente avalia quais projetos fazem sentido e em quais tem capacidade de contribuir. Com os founders dos projetos selecionados, a gente entra em contato e segue para uma proposta de sociedade.",
  ],
  [
    "O que vocês fazem com os meus dados?",
    "Usamos para avaliar o seu projeto e entrar em contato sobre ele, conforme a política de privacidade.",
  ],
] as const;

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
        name: "Como se inscrever no Merge AUVP",
        description: programFacts.comoSeInscrever,
        inLanguage: seo.language,
        step: programFacts.passos.map(([name, text], i) => ({
          "@type": "HowToStep",
          position: i + 1,
          name,
          text,
        })),
      },
      {
        "@type": "FAQPage",
        "@id": pageUrl("/#faq"),
        inLanguage: seo.language,
        mainEntity: faq.map(([question, answer]) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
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
