"use client";

import Script from "next/script";
import { useEffect, useId, useRef, useState } from "react";
import { dedicationOptions, stageOptions } from "@/lib/application-schema";
import { getUtms } from "@/lib/utm";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

type Status = "idle" | "sending" | "sent" | "error";
type FieldErrors = Record<string, string>;

// Etapas do formulário e os campos de cada uma (para validar por etapa e voltar à etapa certa
// quando o servidor apontar um erro).
const STEPS = [
  {
    title: "Você",
    fields: ["nome", "email", "whatsapp", "linkedin", "cidade", "sobre_voce", "curriculo_link", "dedicacao", "socios"],
  },
  {
    title: "O projeto",
    fields: ["projeto_nome", "projeto_link", "repo_link", "apresentacao", "apresentacao_link", "estagio"],
  },
  { title: "Números", fields: ["faturamento", "usuarios", "acessos", "custos", "infra", "numeros_extra"] },
  { title: "Envio", fields: ["consentimento"] },
] as const;
const LAST = STEPS.length - 1;

const REQUIRED_MESSAGES: Record<string, string> = {
  nome: "Diga seu nome",
  email: "Informe seu e-mail",
  whatsapp: "Informe um WhatsApp para contato",
  sobre_voce: "Conte um pouco sobre você",
  dedicacao: "Escolha uma opção",
  projeto_nome: "Diga o nome do projeto",
  projeto_link: "Informe o link do projeto ou da landing page",
  apresentacao: "Explique o projeto",
  estagio: "Escolha uma opção",
  consentimento: "Precisamos do seu aceite para guardar a inscrição",
};

const inputClass =
  "mt-2 block w-full rounded-[var(--radius-input)] border border-line bg-ink px-3.5 py-3 text-base text-fg placeholder:text-fg-muted/70 transition-colors duration-150 ease-out hover:border-fg-muted focus:border-fg focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-[invalid=true]:border-danger";

const primaryButton =
  "inline-flex min-h-12 items-center rounded-[var(--radius-button)] bg-fg px-6 text-base font-medium text-ink transition-colors duration-150 ease-out hover:bg-paper-2 disabled:cursor-wait disabled:opacity-70";
const secondaryButton =
  "inline-flex min-h-12 items-center rounded-[var(--radius-button)] border border-fg/30 px-6 text-base text-fg transition-colors duration-150 ease-out hover:border-fg";

function Field({
  name,
  label,
  hint,
  required,
  error,
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  error?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => React.ReactNode;
}) {
  const id = `${useId()}-${name}`;
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="block font-medium text-fg">
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm leading-relaxed text-fg-muted">
          {hint}
        </p>
      ) : null}
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

// Todas as etapas ficam no mesmo <form>; as inativas só ficam escondidas, então os valores continuam lá.
function Step({ index, current, children }: { index: number; current: number; children: React.ReactNode }) {
  return (
    <fieldset data-step={index} hidden={index !== current} className="min-w-0">
      <legend className="sr-only">
        Etapa {index + 1} de {STEPS.length}: {STEPS[index].title}
      </legend>
      <div className="grid gap-7">{children}</div>
    </fieldset>
  );
}

function stepOf(field: string) {
  const index = STEPS.findIndex((s) => (s.fields as readonly string[]).includes(field));
  return index === -1 ? LAST : index;
}

const isUrl = (v: string) => /^https?:\/\/\S+\.\S+/i.test(v);

export function ApplicationForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [summary, setSummary] = useState<[string, string][]>([]);

  // Foco e rolagem pendentes são aplicados depois do render (efeito abaixo), sem depender de quadros de animação.
  const pendingFocus = useRef<string | null>(null);
  const pendingStepScroll = useRef(false);
  const focusField = (name: string) => {
    pendingFocus.current = name;
  };

  useEffect(() => {
    if (status === "sent") {
      document.getElementById("inscricao-ok")?.focus();
      return;
    }
    if (pendingStepScroll.current) {
      pendingStepScroll.current = false;
      const top = document.getElementById("inscricao-etapas");
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      top?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
      if (!pendingFocus.current) top?.focus({ preventScroll: true });
    }
    if (pendingFocus.current) {
      formRef.current?.querySelector<HTMLElement>(`[name="${pendingFocus.current}"]`)?.focus();
      pendingFocus.current = null;
    }
  }, [step, errors, status]);

  const goTo = (next: number) => {
    setStep(next);
    setErrors({});
    if (next === LAST && formRef.current) {
      const fd = new FormData(formRef.current);
      const get = (k: string) => String(fd.get(k) ?? "").trim();
      setSummary(
        (
          [
            ["Nome", get("nome")],
            ["E-mail", get("email")],
            ["WhatsApp", get("whatsapp")],
            ["Projeto", get("projeto_nome")],
            ["Link", get("projeto_link")],
            ["Estágio", get("estagio")],
          ] as [string, string][]
        ).filter(([, v]) => v),
      );
    }
    // Leva a pessoa para o topo do formulário e anuncia a etapa nova.
    pendingStepScroll.current = true;
  };

  // Validação da etapa atual no navegador, com as mesmas regras do servidor para os obrigatórios e links.
  const validateStep = (index: number) => {
    const form = formRef.current;
    if (!form) return true;
    const fd = new FormData(form);
    const found: FieldErrors = {};
    for (const name of STEPS[index].fields) {
      const el = form.querySelector<HTMLInputElement>(`[name="${name}"]`);
      if (!el) continue;
      const value = String(fd.get(name) ?? "").trim();
      if (el.type === "checkbox") {
        if (el.required && !el.checked) found[name] = REQUIRED_MESSAGES[name];
        continue;
      }
      if (el.required && !value) found[name] = REQUIRED_MESSAGES[name] ?? "Campo obrigatório";
      else if (value && el.type === "email" && !/^\S+@\S+\.\S+$/.test(value)) found[name] = "Confira o e-mail";
      else if (value && el.type === "url" && !isUrl(value)) found[name] = "Use um link completo, começando com https://";
    }
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) focusField(first);
    return !first;
  };

  const next = () => {
    if (validateStep(step)) goTo(step + 1);
  };

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Enter num campo antes da última etapa avança em vez de enviar.
    if (step < LAST) {
      next();
      return;
    }
    if (!validateStep(LAST)) return;

    const form = event.currentTarget;
    const fd = new FormData(form);
    const payload: Record<string, unknown> = {};
    fd.forEach((value, key) => {
      if (typeof value === "string") payload[key] = value;
    });
    payload.consentimento = fd.get("consentimento") === "on";
    payload.turnstileToken = (fd.get("cf-turnstile-response") as string | null) ?? "";
    payload.utm = getUtms();
    payload.pagina = window.location.pathname;
    payload.referrer = document.referrer.slice(0, 500);

    setStatus("sending");
    setErrors({});
    setMessage("");

    try {
      const res = await fetch("/api/inscricao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok: boolean; error?: string; fieldErrors?: FieldErrors };
      if (data.ok) {
        setStatus("sent");
        form.reset();
        setStep(0);
        return;
      }
      setStatus("error");
      setMessage(data.error ?? "Não conseguimos enviar. Tente de novo.");
      const fieldErrors = data.fieldErrors ?? {};
      const firstInvalid = Object.keys(fieldErrors)[0];
      if (firstInvalid) {
        // Volta para a etapa do primeiro campo com problema.
        setStep(stepOf(firstInvalid));
        focusField(firstInvalid);
      }
      setErrors(fieldErrors);
      // Token do Turnstile vale para um envio só.
      (window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset();
    } catch {
      setStatus("error");
      setMessage("Sem conexão com o servidor. Seus dados continuam aqui; confira a internet e envie de novo.");
    }
  }

  if (status === "sent") {
    return (
      <div
        id="inscricao-ok"
        tabIndex={-1}
        role="status"
        className="mt-12 rounded-[var(--radius-panel)] border border-line bg-ink p-8 focus:outline-none"
      >
        <p className="text-2xl font-medium">Inscrição recebida.</p>
        <p className="mt-3 leading-relaxed text-fg-muted">
          A gente vai avaliar quais projetos fazem sentido e onde consegue contribuir. Se o seu seguir para a
          próxima etapa, entramos em contato pelo e-mail ou WhatsApp que você informou.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 inline-flex min-h-11 items-center text-fg underline decoration-line underline-offset-4 hover:decoration-fg"
        >
          Inscrever outro projeto
        </button>
      </div>
    );
  }

  const sending = status === "sending";

  return (
    <div className="mt-12">
      {/* Progresso: etapas já feitas podem ser reabertas com um clique. */}
      <div id="inscricao-etapas" tabIndex={-1} className="scroll-mt-6 focus:outline-none">
        <p className="sr-only" aria-live="polite">
          Etapa {step + 1} de {STEPS.length}: {STEPS[step].title}
        </p>
        <ol className="grid grid-cols-4 gap-2">
          {STEPS.map((s, i) => {
            const state = i < step ? "done" : i === step ? "current" : "todo";
            return (
              <li key={s.title}>
                <button
                  type="button"
                  disabled={i >= step}
                  onClick={() => goTo(i)}
                  aria-current={state === "current" ? "step" : undefined}
                  className="group flex w-full flex-col items-start gap-2 text-left disabled:cursor-default"
                >
                  <span
                    aria-hidden="true"
                    className={`h-1 w-full rounded-full transition-colors duration-200 ease-out ${
                      state === "todo" ? "bg-fg/15" : "bg-accent"
                    }`}
                  />
                  <span
                    className={`text-sm transition-colors duration-150 ease-out ${
                      state === "current"
                        ? "font-medium text-fg"
                        : state === "done"
                          ? "text-fg-muted group-hover:text-fg"
                          : "text-fg-muted/60"
                    }`}
                  >
                    <span className="tabular-nums">{i + 1}.</span> {s.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-10">
        {TURNSTILE_SITE_KEY ? (
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
        ) : null}

        <Step index={0} current={step}>
          <div className="grid gap-7 sm:grid-cols-2">
            <Field name="nome" label="Nome" required error={errors.nome}>
              {(p) => <input {...p} name="nome" autoComplete="name" required className={inputClass} />}
            </Field>
            <Field name="email" label="E-mail" required error={errors.email}>
              {(p) => <input {...p} name="email" type="email" autoComplete="email" required className={inputClass} />}
            </Field>
            <Field name="whatsapp" label="WhatsApp" required error={errors.whatsapp}>
              {(p) => (
                <input {...p} name="whatsapp" type="tel" autoComplete="tel" inputMode="tel" placeholder="(11) 90000-0000" required className={inputClass} />
              )}
            </Field>
            <Field name="cidade" label="Cidade e estado" error={errors.cidade}>
              {(p) => <input {...p} name="cidade" autoComplete="address-level2" className={inputClass} />}
            </Field>
            <Field name="linkedin" label="LinkedIn" error={errors.linkedin}>
              {(p) => <input {...p} name="linkedin" type="url" inputMode="url" placeholder="https://linkedin.com/in/..." className={inputClass} />}
            </Field>
            <Field name="curriculo_link" label="Link do currículo" error={errors.curriculo_link}>
              {(p) => <input {...p} name="curriculo_link" type="url" inputMode="url" placeholder="https://" className={inputClass} />}
            </Field>
          </div>
          <Field
            name="sobre_voce"
            label="Quem é você"
            hint="Seu currículo em texto ou um resumo da sua trajetória: o que já construiu, onde trabalhou, o que sabe fazer bem."
            required
            error={errors.sobre_voce}
          >
            {(p) => <textarea {...p} name="sobre_voce" rows={5} required className={inputClass} />}
          </Field>
          <div className="grid gap-7 sm:grid-cols-2">
            <Field name="dedicacao" label="Quanto tempo você dedica ao projeto hoje?" required error={errors.dedicacao}>
              {(p) => (
                <select {...p} name="dedicacao" required defaultValue="" className={inputClass}>
                  <option value="" disabled>
                    Escolha uma opção
                  </option>
                  {dedicationOptions.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              )}
            </Field>
            <Field name="socios" label="Sócios" error={errors.socios}>
              {(p) => <input {...p} name="socios" placeholder="Quem são e quanto tempo cada um dedica" className={inputClass} />}
            </Field>
          </div>
        </Step>

        <Step index={1} current={step}>
          <div className="grid gap-7 sm:grid-cols-2">
            <Field name="projeto_nome" label="Nome do projeto ou empresa" required error={errors.projeto_nome}>
              {(p) => <input {...p} name="projeto_nome" required className={inputClass} />}
            </Field>
            <Field name="estagio" label="Em que estágio está?" required error={errors.estagio}>
              {(p) => (
                <select {...p} name="estagio" required defaultValue="" className={inputClass}>
                  <option value="" disabled>
                    Escolha uma opção
                  </option>
                  {stageOptions.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              )}
            </Field>
            <Field name="projeto_link" label="Link do projeto ou landing page" required error={errors.projeto_link}>
              {(p) => <input {...p} name="projeto_link" type="url" inputMode="url" placeholder="https://" required className={inputClass} />}
            </Field>
            <Field name="repo_link" label="Repositório (opcional)" error={errors.repo_link}>
              {(p) => <input {...p} name="repo_link" type="url" inputMode="url" placeholder="https://github.com/..." className={inputClass} />}
            </Field>
          </div>
          <Field
            name="apresentacao"
            label="Explique o projeto"
            hint="Que problema resolve, para quem, como funciona e como ganha dinheiro."
            required
            error={errors.apresentacao}
          >
            {(p) => <textarea {...p} name="apresentacao" rows={6} required className={inputClass} />}
          </Field>
          <Field name="apresentacao_link" label="Link da apresentação (opcional)" hint="Pitch deck, vídeo ou documento." error={errors.apresentacao_link}>
            {(p) => <input {...p} name="apresentacao_link" type="url" inputMode="url" placeholder="https://" className={inputClass} />}
          </Field>
        </Step>

        <Step index={2} current={step}>
          <p className="leading-relaxed text-fg-muted">Tudo opcional. Pode usar faixas ou valores aproximados.</p>
          <div className="grid gap-7 sm:grid-cols-2">
            <Field name="faturamento" label="Faturamento mensal" error={errors.faturamento}>
              {(p) => <input {...p} name="faturamento" placeholder="ex.: R$ 8 mil/mês" className={inputClass} />}
            </Field>
            <Field name="usuarios" label="Usuários ou clientes" error={errors.usuarios}>
              {(p) => <input {...p} name="usuarios" placeholder="ex.: 340 ativos, 45 pagantes" className={inputClass} />}
            </Field>
            <Field name="acessos" label="Acessos por mês nas páginas" error={errors.acessos}>
              {(p) => <input {...p} name="acessos" placeholder="ex.: 12 mil" className={inputClass} />}
            </Field>
            <Field name="custos" label="Custos mensais" error={errors.custos}>
              {(p) => <input {...p} name="custos" placeholder="ex.: R$ 1.200 de infra + ferramentas" className={inputClass} />}
            </Field>
            <Field name="infra" label="Stack e infraestrutura" hint="Linguagens, frameworks, onde está hospedado." error={errors.infra}>
              {(p) => <textarea {...p} name="infra" rows={3} className={inputClass} />}
            </Field>
            <Field name="numeros_extra" label="Outros números ou contexto" hint="O que mais ajuda a entender o momento do projeto." error={errors.numeros_extra}>
              {(p) => <textarea {...p} name="numeros_extra" rows={3} className={inputClass} />}
            </Field>
          </div>
        </Step>

        <Step index={3} current={step}>
          {summary.length ? (
            <dl className="grid gap-x-8 gap-y-4 rounded-[var(--radius-panel)] border border-line p-6 sm:grid-cols-2">
              {summary.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-sm text-fg-muted">{label}</dt>
                  <dd className="mt-0.5 truncate text-fg">{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          <div>
            <label className="flex min-h-11 cursor-pointer items-start gap-3 leading-relaxed">
              <input
                type="checkbox"
                name="consentimento"
                required
                aria-invalid={Boolean(errors.consentimento)}
                className="mt-1 size-5 shrink-0 accent-[var(--color-accent)]"
              />
              <span>
                Autorizo o uso destes dados para avaliar meu projeto, conforme a{" "}
                <a href="/privacidade" target="_blank" className="underline underline-offset-4">
                  política de privacidade
                </a>
                . *
              </span>
            </label>
            {errors.consentimento ? <p className="mt-2 text-sm text-danger">{errors.consentimento}</p> : null}
          </div>
          {TURNSTILE_SITE_KEY ? (
            <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} data-theme="dark" data-language="pt-br" />
          ) : null}
        </Step>

        {/* Campo escondido para pegar bots. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Site
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {status === "error" && message ? (
          <p role="alert" className="mt-8 rounded-[var(--radius-input)] border border-danger/60 px-4 py-3 text-danger">
            {message}
          </p>
        ) : null}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
          {step > 0 ? (
            <button type="button" onClick={() => goTo(step - 1)} className={secondaryButton}>
              Voltar
            </button>
          ) : (
            <span />
          )}
          {step < LAST ? (
            <button type="button" onClick={next} className={primaryButton}>
              Continuar: {STEPS[step + 1].title}
            </button>
          ) : (
            <button type="submit" disabled={sending} className={primaryButton}>
              {sending ? "Enviando inscrição..." : "Enviar inscrição"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
