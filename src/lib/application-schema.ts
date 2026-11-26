import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);
const required = (max: number, message: string) => text(max).min(1, message);
const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\/\S+\.\S+/i.test(v), "Use um link completo, começando com https://");

export const dedicationOptions = [
  "Já trabalho full-time no projeto",
  "Trabalho em paralelo e quero ir para full-time",
  "Ainda não sei",
] as const;

export const stageOptions = [
  "Ideia ou protótipo",
  "MVP no ar",
  "Primeiros clientes pagantes",
  "Receita recorrente crescendo",
] as const;

export const applicationSchema = z.object({
  // Você
  nome: required(120, "Diga seu nome"),
  email: z.string().trim().max(200).email("Confira o e-mail"),
  whatsapp: required(40, "Informe um WhatsApp para contato"),
  linkedin: optionalUrl,
  cidade: text(120),
  sobre_voce: required(5000, "Conte um pouco sobre você"),
  curriculo_link: optionalUrl,
  dedicacao: z.enum(dedicationOptions, { message: "Escolha uma opção" }),
  socios: text(3000),

  // Projeto
  projeto_nome: required(160, "Diga o nome do projeto"),
  projeto_link: optionalUrl.refine((v) => v !== "", "Informe o link do projeto ou da landing page"),
  repo_link: optionalUrl,
  apresentacao_link: optionalUrl,
  apresentacao: required(8000, "Explique o projeto"),
  estagio: z.enum(stageOptions, { message: "Escolha uma opção" }),

  // Números (opcionais)
  faturamento: text(200),
  usuarios: text(200),
  acessos: text(200),
  custos: text(500),
  infra: text(2000),
  numeros_extra: text(4000),

  consentimento: z.literal(true, { message: "Precisamos do seu aceite para guardar a inscrição" }),

  // Controle
  utm: z.record(z.string().max(60), z.string().max(300)).default({}),
  pagina: text(500).default(""),
  referrer: text(500).default(""),
  website: text(200).default(""), // honeypot
  turnstileToken: text(4000).default(""),
});

export type Application = z.infer<typeof applicationSchema>;
