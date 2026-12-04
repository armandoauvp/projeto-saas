import { ApplicationForm } from "@/components/application-form";
import { CoinScene } from "@/components/coin-scene";
import { StepsTimeline } from "@/components/steps-timeline";
import { YoutubeFacade } from "@/components/youtube-facade";
import { faq, homeJsonLd } from "@/content/seo";
import { people, site, type Person } from "@/content/site";

const container = "mx-auto w-full max-w-[1200px] px-4 sm:px-8";
// "<" escapado no JSON-LD para nenhum texto conseguir fechar a tag <script>.
const LT_ESCAPED = String.fromCharCode(92) + "u003c";
const h2 = "text-balance text-[clamp(1.75rem,3.4vw,2.75rem)] font-medium leading-[1.1] tracking-[var(--tracking-display)]";

function PrimaryButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="inline-flex min-h-12 items-center rounded-[var(--radius-button)] bg-fg px-6 text-base font-medium text-ink transition-colors duration-150 ease-out hover:bg-paper-2"
    >
      {children}
    </a>
  );
}

function Hero() {
  return (
    <section data-coin-stage="hero" className="relative flex min-h-[100svh] flex-col" aria-labelledby="hero-title">
      <header>
        <nav className={`${container} flex items-center justify-between pt-6`} aria-label="Principal">
          <a href="#" className="inline-flex min-h-11 items-center" aria-label="Merge AUVP, início da página">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/merge-auvp-branca.svg" alt="" width={177} height={40} className="h-10 w-auto sm:h-11" />
          </a>
          <a
            href="#inscricao"
            className="inline-flex min-h-11 items-center rounded-[var(--radius-button)] bg-ink px-5 text-sm font-medium text-fg transition-colors duration-150 ease-out hover:bg-ink-3"
          >
            Inscrever projeto
          </a>
        </nav>
      </header>

      {/* Texto empilhado à esquerda, centrado na altura das moedas (que ficam à direita). */}
      <div className={`${container} flex flex-1 items-end pb-12 pt-[42svh] md:items-center md:py-16`}>
        <div data-hero-copy className="max-w-[640px]">
          <p className="text-base font-medium text-fg">{site.partners}</p>
          {/* Uma frase por bloco: evita "no" ou "A" sobrando no fim da linha. */}
          <h1 id="hero-title" className="mt-4 max-w-[14ch] text-[clamp(2.75rem,6.6vw,5.25rem)] font-medium leading-[1] tracking-[var(--tracking-display)] text-fg">
            <span className="block text-balance">A gente vira sócio do seu SaaS.</span>
            <span className="block text-balance">A maior parte continua sua.</span>
          </h1>
          <p className="mt-6 max-w-[44ch] text-lg leading-relaxed text-fg/85">
            O Augusto Galego e a AUVP entram como sócios minoritários e trabalham junto com você em distribuição,
            conhecimento e rede. É smart money: sem aporte de dinheiro, com o que faz a empresa crescer.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <PrimaryButton href="#inscricao">Inscrever meu projeto</PrimaryButton>
            <a
              href="#como-funciona"
              className="inline-flex min-h-12 items-center rounded-[var(--radius-button)] border border-fg/30 px-6 text-base text-fg transition-colors duration-150 ease-out hover:border-fg"
            >
              Ver como funciona
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Video() {
  if (!site.youtubeVideoId) return null;
  return (
    <section className="bg-ink pt-16" aria-labelledby="video-title">
      <div className={container}>
        <h2 id="video-title" className="sr-only">
          Vídeo do Augusto Galego explicando a proposta
        </h2>
        <YoutubeFacade videoId={site.youtubeVideoId} title="Augusto Galego explica a proposta do Merge AUVP" />
      </div>
    </section>
  );
}

const problems = [
  ["Sozinho", "É difícil construir algo sem suporte e sem a ajuda de gente experiente."],
  ["Burocracia", "Lidar com as questões burocráticas de uma empresa é difícil."],
  ["Rede", "Encontrar gente boa para contratar e parceiros estratégicos é difícil quando você não conhece ninguém."],
  ["Escala", "Mesmo uma startup muito boa trava por falta de distribuição ou de quem ajude a estruturar a empresa."],
] as const;

// Os obstáculos em linhas grandes de largura total: o peso visual fica neles, não no título.
function Problems() {
  return (
    <section className="bg-ink py-24 md:py-32" aria-labelledby="problemas-title">
      <div className={container}>
        <h2 id="problemas-title" className="max-w-[34ch] text-balance text-xl font-medium leading-snug text-fg md:text-2xl">
          O Brasil tem muito dev e muito empreendedor bom.{" "}
          <span className="text-fg-muted">Construir uma empresa aqui continua difícil por quatro motivos.</span>
        </h2>
        <dl className="mt-14 md:mt-20">
          {problems.map(([title, text]) => (
            <div
              key={title}
              className="grid gap-3 border-t border-line py-7 last:border-b md:grid-cols-12 md:items-baseline md:gap-8 md:py-9"
            >
              <dt className="text-[clamp(2.5rem,7vw,5.5rem)] font-medium leading-[0.95] tracking-[var(--tracking-display)] text-fg md:col-span-7">
                {title}
              </dt>
              <dd className="max-w-[40ch] text-lg leading-relaxed text-fg-muted md:col-span-5">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

// Os três pilares do título, cada um com o que entra de fato.
const pillars = [
  {
    title: "Distribuição",
    items: [
      "O alcance do Augusto Galego no YouTube, no Instagram e no LinkedIn.",
      "A AUVP, que impacta milhões de investidores todo mês e tem uma comunidade enorme por trás.",
    ],
  },
  {
    title: "Conhecimento",
    items: [
      "Ajuda para estruturar a empresa e levar o negócio para um patamar maior e mais lucrativo.",
      "Contato direto com founders de sucesso que construíram empresas em nichos diferentes.",
    ],
  },
  {
    title: "Rede",
    items: [
      "Uma rede grande de talentos para encontrar quem vai trabalhar no projeto.",
      "Experiência em contratação dos dois lados: ajudando pessoas a entrar em empresas e empresas a encontrar pessoas.",
    ],
  },
] as const;

function Support() {
  return (
    <section className="border-t border-line bg-ink py-24 md:py-32" aria-labelledby="apoio-title">
      <div className={`${container} grid gap-14 md:grid-cols-12 md:gap-10`}>
        {/* Esquerda: foto do Augusto Galego com a frase dele no roteiro do vídeo. */}
        <figure className="relative overflow-hidden rounded-[var(--radius-panel)] bg-ink-2 md:col-span-6">
          {/* Foto do Augusto Galego gravando: enquadramento puxado para o rosto, à esquerda do microfone. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/team/augusto-galego-gravando.webp"
            alt="Augusto Galego gravando um vídeo no estúdio"
            width={1400}
            height={782}
            className="aspect-[4/5] w-full object-cover object-[52%_center] md:absolute md:inset-0 md:aspect-auto md:h-full"
            loading="lazy"
            decoding="async"
          />
          <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,rgb(14_13_12/0)_0%,rgb(14_13_12/0.88)_38%,#0e0d0c_100%)] p-6 pt-28 md:p-10 md:pt-40">
            <p className="text-sm font-medium text-fg-muted">Distribuição</p>
            <blockquote className="mt-3 text-balance text-[clamp(1.375rem,2.3vw,2rem)] font-medium leading-[1.2] tracking-[var(--tracking-display)] text-fg">
              &ldquo;Eu vou utilizar do meu alcance, assim como eu utilizei pra divulgar empresas parceiras, pra
              divulgar o seu negócio.&rdquo;
            </blockquote>
            <figcaption className="mt-4 text-fg-muted">Augusto Galego, no vídeo de lançamento</figcaption>
          </div>
        </figure>

        <div className="md:col-span-6 md:col-start-7 md:pl-6">
          <h2 id="apoio-title" className={`${h2} max-w-[20ch]`}>
            Você foca no que faz melhor. A gente entra com distribuição, conhecimento e rede.
          </h2>
          <div className="mt-12 space-y-10">
            {pillars.map((pillar) => (
              <div key={pillar.title} className="border-t border-line pt-6">
                <h3 className="text-2xl font-medium tracking-[var(--tracking-display)] text-fg">{pillar.title}</h3>
                <ul className="mt-3 space-y-2">
                  {pillar.items.map((item) => (
                    <li key={item} className="leading-relaxed text-fg-muted">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// Janela para a cena: moeda grande (founder) e moeda pequena (nós).
function Thesis() {
  return (
    <section
      data-coin-stage="thesis"
      className="flex min-h-[115svh] items-end pb-24 pt-[45svh] md:items-center md:py-40"
      aria-labelledby="tese-title"
    >
      <div className={`${container} grid gap-8 md:grid-cols-12`}>
        <div className="md:col-span-6">
          <h2
            id="tese-title"
            className="text-balance text-[clamp(2.25rem,5.2vw,4.25rem)] font-medium leading-[1.02] tracking-[var(--tracking-display)]"
          >
            Você continua dono da maior parte da empresa.
          </h2>
          <div className="mt-8 max-w-[46ch] space-y-5 text-lg leading-relaxed text-fg">
            <p>
              Quando alguém fica com 60% ou 80% de uma startup no começo, a empresa deixa de ser do founder. Ele vira
              funcionário e passa a ficar com a menor parte do lucro.
            </p>
            <p>
              A gente fica com uma parte pequena em troca de trabalhar junto, sem aporte de dinheiro, para o negócio crescer e todo mundo ganhar mais.
            </p>
          </div>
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
          width={640}
          height={640}
          className="mb-6 aspect-square w-full rounded-[var(--radius-panel)] object-cover object-top"
          loading="lazy"
          decoding="async"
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
    <section className="bg-ink py-20 md:py-28" aria-labelledby="quem-title">
      <div className={`${container} grid gap-12 md:grid-cols-12`}>
        <div className="md:col-span-4">
          <h2 id="quem-title" className={h2}>
            Quem está do outro lado
          </h2>
          <p className="mt-5 max-w-[36ch] leading-relaxed text-fg-muted">
            O Augusto Galego e o Alyf Mendonça tocam o projeto, com a AUVP trabalhando junto como empresa.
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

// O requisito principal como frase de destaque, e os passos numa linha do tempo que se preenche com a rolagem.
function HowItWorks() {
  return (
    <section id="como-funciona" className="scroll-mt-8 border-t border-line bg-ink py-24 md:py-36" aria-labelledby="como-title">
      <div className={container}>
        <h2 id="como-title" className="text-sm font-medium text-fg-muted">
          O que a gente procura
        </h2>
        <p className="mt-6 max-w-[24ch] text-balance text-[clamp(2rem,4.6vw,3.75rem)] font-medium leading-[1.05] tracking-[var(--tracking-display)] text-fg">
          Founder trabalhando full-time no projeto, o mais rápido possível.
        </p>
        <div className="mt-8 grid max-w-[880px] gap-5 text-lg leading-relaxed text-fg-muted md:grid-cols-2 md:gap-10">
          <p>Qualquer pessoa pode se inscrever. O apoio rende muito mais quando o founder se dedica só ao projeto.</p>
          <p>
            Em startup early stage, quem mais pesa são os founders. Por isso o formulário pergunta tanto sobre o produto
            quanto sobre você.
          </p>
        </div>

        <h3 className="mt-20 text-xl font-medium md:mt-28">Como funciona</h3>
        <StepsTimeline steps={steps} />
      </div>
    </section>
  );
}

function Apply() {
  return (
    <section id="inscricao" className="scroll-mt-4" aria-labelledby="inscricao-title">
      {/* Janela para a chuva de moedas. Um véu escuro cobre a seção inteira (contraste para o texto
          e o botão) e fica preto na base, emendando com o formulário. */}
      <div data-coin-stage="stack" className="relative isolate min-h-[72svh] pb-[20svh] pt-24 md:pt-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(14_13_12/0.42)_0%,rgb(14_13_12/0.5)_35%,rgb(14_13_12/0.82)_62%,#0e0d0c_88%)]"
        />
        <div className={container}>
          <h2
            id="inscricao-title"
            className="max-w-[16ch] text-balance text-[clamp(2.75rem,7.4vw,6.25rem)] font-medium leading-[0.98] tracking-[var(--tracking-display)] [text-shadow:0_2px_24px_rgb(14_13_12/0.45)]"
          >
            Bora fazer esse merge?
          </h2>
          <div className="mt-8 flex flex-col gap-6 md:mt-10 md:flex-row md:items-center md:gap-10">
            <a
              href="#inscricao-etapas"
              className="inline-flex min-h-14 w-full items-center justify-center rounded-[var(--radius-button)] bg-fg px-8 text-lg font-medium text-ink transition-colors duration-150 ease-out hover:bg-paper-2 sm:w-auto"
            >
              Começar minha inscrição
            </a>
            <p className="max-w-[40ch] text-lg leading-relaxed text-fg [text-shadow:0_1px_12px_rgb(14_13_12/0.75)]">
              Uma sociedade para a sua empresa crescer, com você dono da maior parte. São 3 etapas e qualquer pessoa pode se inscrever.
            </p>
          </div>
        </div>
      </div>
      <div className="bg-ink pb-24 md:pb-32">
        <div className="mx-auto w-full max-w-[760px] px-4 pt-6 sm:px-8 md:pt-8">
          <p className="text-lg leading-relaxed text-fg-muted">
            Os campos com * são obrigatórios. Se ainda não tiver algum número, deixe em branco.
          </p>
          <ApplicationForm />
        </div>
      </div>
    </section>
  );
}

// Perguntas frequentes (textos em src/content/seo.ts, que também alimenta o JSON-LD e o /llms.txt).
// <details> nativo: abre e fecha sem JavaScript e funciona pelo teclado.
function Faq() {
  return (
    <section id="faq" className="scroll-mt-8 border-t border-line bg-ink py-24 md:py-32" aria-labelledby="faq-title">
      <div className={`${container} grid gap-12 md:grid-cols-12`}>
        <div className="md:col-span-4">
          <h2 id="faq-title" className={h2}>
            Perguntas frequentes
          </h2>
          <p className="mt-5 max-w-[34ch] leading-relaxed text-fg-muted">
            O que mais perguntam sobre como a Merge AUVP funciona, em respostas curtas.
          </p>
          <a
            href="#inscricao-etapas"
            className="mt-8 inline-flex min-h-12 items-center whitespace-nowrap rounded-[var(--radius-button)] bg-fg px-6 text-base font-medium text-ink transition-colors duration-150 ease-out hover:bg-paper-2"
          >
            Começar minha inscrição
          </a>
        </div>
        <div className="md:col-span-7 md:col-start-6">
          {faq.map(([question, answer]) => (
            <details key={question} className="group border-t border-line last:border-b">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-medium text-fg transition-colors duration-150 ease-out hover:text-fg/80 [&::-webkit-details-marker]:hidden">
                {question}
                {/* Sinal de mais que vira menos quando a resposta está aberta. */}
                <span aria-hidden="true" className="relative size-4 shrink-0">
                  <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-fg-muted" />
                  <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-fg-muted transition-transform duration-200 ease-out group-open:scale-y-0" />
                </span>
              </summary>
              <p className="max-w-[60ch] pb-6 pr-10 leading-relaxed text-fg-muted">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line bg-ink py-12">
      <div className={`${container} flex flex-col gap-6 text-sm text-fg-muted sm:flex-row sm:items-center sm:justify-between`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/merge-auvp-laranja.svg" alt="Merge AUVP" width={142} height={32} className="h-8 w-auto" />
          <p>
            Um projeto do Augusto Galego com a{" "}
            <a href={site.auvpUrl} className="text-fg underline-offset-4 hover:underline" rel="noopener">
              AUVP
            </a>
            .
          </p>
        </div>
        <nav className="flex gap-6" aria-label="Rodapé">
          {site.galegoChannelUrl ? (
            <a href={site.galegoChannelUrl} className="inline-flex min-h-11 items-center hover:text-fg" rel="noopener">
              Canal do Augusto Galego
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
      {/* Dados estruturados (schema.org) da página: ver src/content/seo.ts e docs/seo-geo.md. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd()).replace(/</g, LT_ESCAPED) }}
      />
      <CoinScene />
      <div className="grain" aria-hidden="true" />
      <main>
        <Hero />
        <Video />
        <Problems />
        <Support />
        <Thesis />
        <People />
        <HowItWorks />
        <Apply />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
