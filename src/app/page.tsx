import { ApplicationForm } from "@/components/application-form";
import { Lever3D } from "@/components/lever-3d";
import { YoutubeFacade } from "@/components/youtube-facade";
import { people, site, type Person } from "@/content/site";

const container = "mx-auto w-full max-w-[1200px] px-4 sm:px-8";

function AuvpMark({ className = "" }: { className?: string }) {
  if (site.auvpLogoWhite) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={site.auvpLogoWhite} alt="AUVP" className={`h-5 w-auto ${className}`} />;
  }
  return <span className={`font-semibold tracking-normal ${className}`}>AUVP</span>;
}

function PrimaryButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="inline-flex min-h-12 items-center rounded-[var(--radius-button)] bg-accent px-6 text-base font-medium text-ink transition-colors duration-150 ease-out hover:bg-accent-hover active:bg-accent"
    >
      {children}
    </a>
  );
}

function Hero() {
  return (
    <header className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[linear-gradient(180deg,#dcdad5_0%,#c9c6c0_24%,#6a6762_52%,#1b1a18_74%,#0e0d0c_88%)]">
      <nav className={`${container} flex items-center justify-between pt-6 text-ink`} aria-label="Principal">
        <a href="#" className="text-lg font-semibold">
          {site.name}
        </a>
        <span className="text-sm text-ink-muted">{site.partners}</span>
      </nav>

      <Lever3D className="pointer-events-none absolute inset-x-0 top-[7%] -z-10 mx-auto h-[30svh] max-w-[900px] md:top-[4%] md:h-[56svh]" />

      <div className={`${container} mt-auto pb-12 pt-[34svh] md:pb-20 md:pt-[52svh]`}>
        <h1 className="max-w-[15ch] text-[clamp(2.5rem,6.4vw,4.5rem)] font-medium leading-[1.02] tracking-[var(--tracking-display)] text-fg">
          A gente investe no seu SaaS. A maior parte continua sua.
        </h1>
        <div className="mt-8 grid gap-8 md:grid-cols-12 md:items-end">
          <p className="max-w-[52ch] text-lg leading-relaxed text-fg-muted md:col-span-7">
            O Galego e a AUVP compram uma participação pequena da sua empresa, num valuation justo, e
            entram com dinheiro, distribuição e gente para ela crescer.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 md:col-span-5 md:justify-end">
            <PrimaryButton href="#inscricao">Inscrever meu projeto</PrimaryButton>
            <a
              href="#como-funciona"
              className="inline-flex min-h-11 items-center text-base text-fg underline decoration-line underline-offset-4 transition-colors duration-150 ease-out hover:decoration-fg"
            >
              Ver como funciona
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

function Video() {
  if (!site.youtubeVideoId) return null;
  return (
    <section className={`${container} pb-24`} aria-labelledby="video-title">
      <h2 id="video-title" className="sr-only">
        Vídeo do Galego explicando a proposta
      </h2>
      <YoutubeFacade videoId={site.youtubeVideoId} title="Galego explica a proposta da Alavanca" />
    </section>
  );
}

const problems = [
  ["Construir sozinho", "É difícil construir algo sem suporte e sem a ajuda de gente experiente."],
  ["Burocracia", "Lidar com as questões burocráticas de uma empresa é difícil."],
  ["Juros altos", "Com a taxa de juros do Brasil, conseguir investimento fica bem mais difícil."],
  ["Escalar", "Mesmo uma startup muito boa trava por falta de caixa, de distribuição ou de parceiros estratégicos."],
] as const;

function Problems() {
  return (
    <section className="border-t border-line py-24 md:py-32" aria-labelledby="problemas-title">
      <div className={`${container} grid gap-12 md:grid-cols-12`}>
        <h2
          id="problemas-title"
          className="text-[clamp(1.75rem,3.4vw,2.75rem)] font-medium leading-[1.1] tracking-[var(--tracking-display)] md:col-span-5"
        >
          O Brasil tem muito dev e muito empreendedor bom. Construir uma empresa aqui continua difícil.
        </h2>
        <dl className="md:col-span-6 md:col-start-7">
          {problems.map(([title, text]) => (
            <div key={title} className="grid gap-1 border-t border-line py-6 first:border-t-0 first:pt-0 sm:grid-cols-[10rem_1fr] sm:gap-6">
              <dt className="font-medium text-fg">{title}</dt>
              <dd className="leading-relaxed text-fg-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

const support = [
  ["Dinheiro", "Investimento para você trabalhar full-time no projeto o quanto antes."],
  ["Gente", "Uma rede grande de talentos para encontrar quem vai trabalhar no projeto. A gente já ajudou pessoas a entrar em empresas e empresas a encontrar pessoas."],
  ["Founders", "Contato direto com founders de sucesso que construíram empresas em nichos diferentes."],
  ["AUVP", "A AUVP impacta milhões de investidores todo mês e tem uma comunidade enorme por trás."],
] as const;

function Support() {
  return (
    <section className="border-t border-line pb-28 pt-20 md:pb-40 md:pt-28" aria-labelledby="apoio-title">
      <div className={container}>
        <h2
          id="apoio-title"
          className="max-w-[22ch] text-[clamp(1.75rem,3.4vw,2.75rem)] font-medium leading-[1.1] tracking-[var(--tracking-display)]"
        >
          Você foca no que faz melhor. A gente entra com dinheiro, conhecimento e acesso.
        </h2>

        <div className="mt-16 grid gap-12 md:grid-cols-12">
          <div className="rounded-[var(--radius-panel)] bg-ink-2 p-8 md:col-span-7 md:self-start md:p-12">
            <h3 className="text-[clamp(1.5rem,2.6vw,2.25rem)] font-medium leading-[1.15] tracking-[var(--tracking-display)]">
              O Galego vai divulgar o seu negócio.
            </h3>
            <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-fg-muted">
              Muito produto bom não chega no cliente. No YouTube, no Instagram e no LinkedIn, o Galego já
              alcançou milhões de pessoas e ajudou marcas parceiras a crescer e faturar. Ele vai usar esse mesmo
              alcance para divulgar a sua empresa.
            </p>
          </div>
          <dl className="md:col-span-5">
            {support.map(([title, text]) => (
              <div key={title} className="border-t border-line py-5 first:border-t-0 first:pt-0">
                <dt className="font-medium text-fg">{title}</dt>
                <dd className="mt-1 leading-relaxed text-fg-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Thesis() {
  return (
    <section className="bg-paper py-24 text-ink md:py-36" aria-labelledby="tese-title">
      <div className={`${container} grid gap-10 md:grid-cols-12`}>
        <h2
          id="tese-title"
          className="text-[clamp(2.25rem,5.2vw,4rem)] font-medium leading-[1.02] tracking-[var(--tracking-display)] md:col-span-7"
        >
          Você continua dono da maior parte da empresa.
        </h2>
        <div className="space-y-5 text-lg leading-relaxed text-ink-muted md:col-span-5 md:pt-3">
          <p>
            Quando alguém compra 60% ou 80% de uma startup no começo, a empresa deixa de ser do founder. Ele vira
            funcionário e passa a ficar com a menor parte do lucro.
          </p>
          <p className="text-ink">
            A gente compra uma parte pequena, num valuation justo, e alavanca o negócio para todo mundo ganhar mais.
          </p>
        </div>
      </div>
    </section>
  );
}

function PersonBlock({ person }: { person: Person }) {
  return (
    <figure className="border-t border-line pt-6">
      {/* Sem foto, a pessoa aparece só com nome e cargo (sem bloco vazio no lugar). */}
      {person.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={person.photo}
          alt={`Foto de ${person.name}`}
          className="mb-6 aspect-[4/5] w-full rounded-[var(--radius-panel)] object-cover"
          loading="lazy"
        />
      ) : null}
      <figcaption>
        <p className="text-2xl font-medium tracking-[var(--tracking-display)]">{person.name}</p>
        {person.role.map((line) => (
          <p key={line} className="mt-1 text-fg-muted">
            {line}
          </p>
        ))}
      </figcaption>
    </figure>
  );
}

function People() {
  return (
    <section className="py-20 md:py-28" aria-labelledby="quem-title">
      <div className={`${container} grid gap-12 md:grid-cols-12`}>
        <div className="md:col-span-4">
          <h2
            id="quem-title"
            className="text-[clamp(1.75rem,3.4vw,2.75rem)] font-medium leading-[1.1] tracking-[var(--tracking-display)]"
          >
            Quem está do outro lado
          </h2>
          <p className="mt-5 max-w-[36ch] leading-relaxed text-fg-muted">
            O Galego e o Alyf tocam o projeto, com a AUVP trabalhando junto como empresa.
          </p>
        </div>
        <div className="grid gap-10 sm:grid-cols-2 md:col-span-8">
          {people.map((person) => (
            <PersonBlock key={person.name} person={person} />
          ))}
        </div>
      </div>
    </section>
  );
}

const steps = [
  ["Você se inscreve", "Preenche o formulário com o projeto, os números que tiver e um pouco sobre você."],
  ["A gente avalia", "Olhamos quais projetos fazem sentido e em quais a gente tem capacidade de contribuir."],
  ["Conversa", "Entramos em contato com os founders dos projetos selecionados."],
  ["Proposta", "Com a conversa feita, seguimos para uma proposta de sociedade."],
] as const;

function HowItWorks() {
  return (
    <section id="como-funciona" className="scroll-mt-8 border-t border-line py-24 md:py-32" aria-labelledby="como-title">
      <div className={`${container} grid gap-14 md:grid-cols-12`}>
        <div className="md:col-span-5">
          <h2
            id="como-title"
            className="text-[clamp(1.75rem,3.4vw,2.75rem)] font-medium leading-[1.1] tracking-[var(--tracking-display)]"
          >
            O que a gente procura
          </h2>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-fg-muted">
            <p>
              Qualquer pessoa pode se inscrever. Do nosso lado, a gente quer o founder trabalhando full-time no
              projeto o mais rápido possível, e o investimento existe também para isso.
            </p>
            <p>
              Investir em startup early stage é investir nos founders. Por isso o formulário pergunta tanto sobre
              você quanto sobre o produto.
            </p>
          </div>
        </div>
        <div className="md:col-span-6 md:col-start-7">
        <h3 className="mb-6 text-xl font-medium">Como funciona</h3>
        <ol>
          {steps.map(([title, text], index) => (
            <li key={title} className="grid grid-cols-[2.5rem_1fr] border-t border-line py-6 first:border-t-0 first:pt-0">
              <span className="font-medium tabular-nums text-fg-muted">{index + 1}</span>
              <div>
                <p className="font-medium text-fg">{title}</p>
                <p className="mt-1 leading-relaxed text-fg-muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        </div>
      </div>
    </section>
  );
}

function Apply() {
  return (
    <section id="inscricao" className="scroll-mt-8 border-t border-line bg-ink-2 py-24 md:py-32" aria-labelledby="inscricao-title">
      <div className="mx-auto w-full max-w-[760px] px-4 sm:px-8">
        <h2
          id="inscricao-title"
          className="text-[clamp(2rem,4.4vw,3.25rem)] font-medium leading-[1.05] tracking-[var(--tracking-display)]"
        >
          Bora firmar uma sociedade e alavancar a sua empresa juntos?
        </h2>
        <p className="mt-5 text-lg leading-relaxed text-fg-muted">
          Os campos com * são obrigatórios. Se ainda não tiver algum número, deixe em branco.
        </p>
        <ApplicationForm />
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line py-12">
      <div className={`${container} flex flex-col gap-6 text-sm text-fg-muted sm:flex-row sm:items-center sm:justify-between`}>
        <p className="flex items-center gap-2">
          <span className="font-semibold text-fg">{site.name}</span> é um projeto do Galego com a
          <a href={site.auvpUrl} className="inline-flex min-h-11 items-center text-fg hover:underline" rel="noopener">
            <AuvpMark />
          </a>
        </p>
        <nav className="flex gap-6" aria-label="Rodapé">
          {site.galegoChannelUrl ? (
            <a href={site.galegoChannelUrl} className="inline-flex min-h-11 items-center hover:text-fg" rel="noopener">
              Canal do Galego
            </a>
          ) : null}
          <a href="/privacidade" className="inline-flex min-h-11 items-center hover:text-fg">
            Política de privacidade
          </a>
        </nav>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <main>
        <Video />
        <Problems />
        <Support />
        <Thesis />
        <People />
        <HowItWorks />
        <Apply />
      </main>
      <Footer />
    </>
  );
}
