"use client";

import Script from "next/script";
import { useId, useRef, useState } from "react";
import { dedicationOptions, stageOptions } from "@/lib/application-schema";
import { getUtms } from "@/lib/utm";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

type Status = "idle" | "sending" | "sent" | "error";
type FieldErrors = Record<string, string>;

const inputClass =
  "mt-2 block w-full rounded-[var(--radius-input)] border border-line bg-ink px-3.5 py-3 text-base text-fg placeholder:text-fg-muted/70 transition-colors duration-150 ease-out hover:border-fg-muted focus:border-fg focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-[invalid=true]:border-danger";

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

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-10">
      <legend className="float-left mb-8 w-full text-xl font-medium">{title}</legend>
      <div className="clear-both grid gap-7">{children}</div>
    </fieldset>
  );
}

export function ApplicationForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
        requestAnimationFrame(() => document.getElementById("inscricao-ok")?.focus());
        return;
      }
      setStatus("error");
      setMessage(data.error ?? "Não conseguimos enviar. Tente de novo.");
      setErrors(data.fieldErrors ?? {});
      const firstInvalid = data.fieldErrors ? Object.keys(data.fieldErrors)[0] : null;
      if (firstInvalid) {
        requestAnimationFrame(() =>
          form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus(),
        );
      }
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
    <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-12 grid gap-12">
      {TURNSTILE_SITE_KEY ? (
        <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
      ) : null}

      <Group title="Você">
        <Field name="nome" label="Nome" required error={errors.nome}>
          {(p) => <input {...p} name="nome" autoComplete="name" required className={inputClass} />}
        </Field>
        <div className="grid gap-7 sm:grid-cols-2">
          <Field name="email" label="E-mail" required error={errors.email}>
            {(p) => <input {...p} name="email" type="email" autoComplete="email" required className={inputClass} />}
          </Field>
          <Field name="whatsapp" label="WhatsApp" required error={errors.whatsapp}>
            {(p) => (
              <input {...p} name="whatsapp" type="tel" autoComplete="tel" inputMode="tel" placeholder="(11) 90000-0000" required className={inputClass} />
            )}
          </Field>
        </div>
        <div className="grid gap-7 sm:grid-cols-2">
          <Field name="linkedin" label="LinkedIn" error={errors.linkedin}>
            {(p) => <input {...p} name="linkedin" type="url" inputMode="url" placeholder="https://linkedin.com/in/..." className={inputClass} />}
          </Field>
          <Field name="cidade" label="Cidade e estado" error={errors.cidade}>
            {(p) => <input {...p} name="cidade" autoComplete="address-level2" className={inputClass} />}
          </Field>
        </div>
        <Field
          name="sobre_voce"
          label="Quem é você"
          hint="Seu currículo em texto ou um resumo da sua trajetória: o que já construiu, onde trabalhou, o que sabe fazer bem."
          required
          error={errors.sobre_voce}
        >
          {(p) => <textarea {...p} name="sobre_voce" rows={6} required className={inputClass} />}
        </Field>
        <Field name="curriculo_link" label="Link do currículo" hint="Drive, Notion ou site pessoal. Opcional se você já escreveu acima." error={errors.curriculo_link}>
          {(p) => <input {...p} name="curriculo_link" type="url" inputMode="url" placeholder="https://" className={inputClass} />}
        </Field>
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
        <Field name="socios" label="Sócios" hint="Se tiver: quem são, o que cada um faz e quanto tempo dedica." error={errors.socios}>
          {(p) => <textarea {...p} name="socios" rows={3} className={inputClass} />}
        </Field>
      </Group>

      <Group title="O projeto">
        <Field name="projeto_nome" label="Nome do projeto ou empresa" required error={errors.projeto_nome}>
          {(p) => <input {...p} name="projeto_nome" required className={inputClass} />}
        </Field>
        <div className="grid gap-7 sm:grid-cols-2">
          <Field name="projeto_link" label="Link do projeto ou landing page" required error={errors.projeto_link}>
            {(p) => <input {...p} name="projeto_link" type="url" inputMode="url" placeholder="https://" required className={inputClass} />}
          </Field>
          <Field name="repo_link" label="Repositório" hint="Opcional." error={errors.repo_link}>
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
          {(p) => <textarea {...p} name="apresentacao" rows={7} required className={inputClass} />}
        </Field>
        <Field name="apresentacao_link" label="Link da apresentação" hint="Pitch deck, vídeo ou documento. Opcional." error={errors.apresentacao_link}>
          {(p) => <input {...p} name="apresentacao_link" type="url" inputMode="url" placeholder="https://" className={inputClass} />}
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
      </Group>

      <Group title="Números">
        <p className="-mt-4 leading-relaxed text-fg-muted">
          Tudo opcional. Pode usar faixas ou valores aproximados.
        </p>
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
        </div>
        <Field name="infra" label="Stack e infraestrutura" hint="Linguagens, frameworks, onde está hospedado." error={errors.infra}>
          {(p) => <textarea {...p} name="infra" rows={3} className={inputClass} />}
        </Field>
        <Field name="numeros_extra" label="Outros números ou contexto" error={errors.numeros_extra}>
          {(p) => <textarea {...p} name="numeros_extra" rows={3} className={inputClass} />}
        </Field>
      </Group>

      {/* Campo escondido para pegar bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Site
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-6 border-t border-line pt-10">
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

        {status === "error" && message ? (
          <p role="alert" className="rounded-[var(--radius-input)] border border-danger/60 px-4 py-3 text-danger">
            {message}
          </p>
        ) : null}

        <div>
          <button
            type="submit"
            disabled={sending}
            className="inline-flex min-h-12 items-center rounded-[var(--radius-button)] bg-accent px-6 text-base font-medium text-ink transition-colors duration-150 ease-out hover:bg-accent-hover disabled:cursor-wait disabled:opacity-70"
          >
            {sending ? "Enviando inscrição..." : "Enviar inscrição"}
          </button>
        </div>
      </div>
    </form>
  );
}
