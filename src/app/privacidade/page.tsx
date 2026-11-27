import type { Metadata } from "next";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: "Como a Alavanca AUVP trata os dados enviados no formulário de inscrição, conforme a LGPD.",
  alternates: { canonical: "/privacidade" },
};

// Texto base. Revisar com o jurídico da AUVP antes de publicar.
export default function Privacidade() {
  const contact = site.privacyEmail ? (
    <a href={`mailto:${site.privacyEmail}`} className="underline underline-offset-4">
      {site.privacyEmail}
    </a>
  ) : (
    "os canais oficiais da AUVP"
  );

  return (
    <main className="mx-auto max-w-[680px] px-4 py-20 sm:px-8">
      {/* <a> de propósito: o UtmPropagator ajusta o href no clique, e o <Link> navegaria pelo href original. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="inline-flex min-h-11 items-center text-fg-muted hover:text-fg">
        Voltar para a Alavanca AUVP
      </a>
      <h1 className="mt-8 text-4xl font-medium tracking-[var(--tracking-display)]">Política de privacidade</h1>
      <div className="mt-10 space-y-6 text-lg leading-relaxed text-fg-muted [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-medium [&_h2]:text-fg">
        <p>
          Esta página explica como tratamos os dados enviados no formulário de inscrição da Alavanca AUVP, projeto do
          Augusto Galego com a AUVP.
        </p>
        <h2>Quais dados coletamos</h2>
        <p>
          Os dados que você preenche no formulário: nome, contato, informações profissionais, informações e números
          do projeto e links enviados. Também registramos a página de origem e os parâmetros de campanha (UTMs) da
          visita.
        </p>
        <h2>Para que usamos</h2>
        <p>
          Para avaliar o seu projeto, entrar em contato sobre ele e entender quais canais trazem as inscrições. Não
          vendemos seus dados.
        </p>
        <h2>Com quem compartilhamos</h2>
        <p>
          Com as pessoas envolvidas na avaliação dos projetos e com os serviços que usamos para guardar as inscrições
          (Google Workspace) e hospedar o site (Vercel).
        </p>
        <h2>Por quanto tempo guardamos</h2>
        <p>Pelo tempo necessário para avaliar as inscrições e cumprir obrigações legais.</p>
        <h2>Seus direitos</h2>
        <p>
          Pela LGPD, você pode pedir acesso, correção ou exclusão dos seus dados a qualquer momento. Fale com a
          gente por {contact}.
        </p>
      </div>
    </main>
  );
}
