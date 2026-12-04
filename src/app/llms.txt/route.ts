import { faq, pageUrl, programFacts, seo } from "@/content/seo";
import { people } from "@/content/site";

// /llms.txt: resumo factual da iniciativa para assistentes de IA (GEO), no formato proposto em
// llmstxt.org. Gerado a partir de src/content/seo.ts, então acompanha as mudanças da página.
export function GET() {
  const lines = [
    `# ${seo.siteName}`,
    "",
    `> ${programFacts.oQueE} ${programFacts.tese}`,
    "",
    "## O que a Merge AUVP traz (smart money, sem aporte de dinheiro)",
    ...programFacts.oQueEntra.map((item) => `- ${item}`),
    "",
    "## Quem está por trás",
    ...people.map((p) => `- ${p.name}: ${p.role.join(", ")}.`),
    "- AUVP: trabalha no projeto como empresa.",
    "",
    "## Para quem é",
    ...programFacts.requisitos.map((item) => `- ${item}`),
    "",
    "## Como funciona",
    ...programFacts.passos.map(([name, text], i) => `${i + 1}. ${name}: ${text}`),
    "",
    "## Perguntas frequentes",
    ...faq.flatMap(([question, answer]) => [`- ${question} ${answer}`]),
    "",
    "## Como se inscrever",
    `- ${programFacts.comoSeInscrever}`,
    `- [Página e formulário de inscrição](${pageUrl("/#inscricao")})`,
    `- [Política de privacidade](${pageUrl("/privacidade")})`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
