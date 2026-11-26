import { applicationSchema } from "@/lib/application-schema";
import { appendApplication, isSheetsConfigured } from "@/lib/sheets";

async function verifyTurnstile(token: string, ip: string | null) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // sem chave configurada, a verificação fica desligada
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Não conseguimos ler o envio. Tente de novo." }, { status: 400 });
  }

  const parsed = applicationSchema.safeParse(json);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return Response.json(
      { ok: false, error: "Alguns campos precisam de ajuste.", fieldErrors },
      { status: 422 },
    );
  }

  const data = parsed.data;

  // Bot preencheu o campo escondido: responde ok e descarta.
  if (data.website) return Response.json({ ok: true });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  if (!(await verifyTurnstile(data.turnstileToken, ip))) {
    return Response.json(
      { ok: false, error: "A verificação anti-spam falhou. Recarregue a página e envie de novo." },
      { status: 400 },
    );
  }

  if (!isSheetsConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[inscricao] Google Sheets não configurado; inscrição recebida em dev:", data.projeto_nome);
      return Response.json({ ok: true });
    }
    console.error("[inscricao] Variáveis do Google Sheets ausentes em produção");
    return Response.json(
      { ok: false, error: "Não conseguimos salvar sua inscrição agora. Seus dados continuam no formulário; tente de novo em alguns minutos." },
      { status: 500 },
    );
  }

  try {
    await appendApplication(data);
  } catch (error) {
    console.error("[inscricao] Falha ao gravar no Sheets", error);
    return Response.json(
      { ok: false, error: "Não conseguimos salvar sua inscrição agora. Seus dados continuam no formulário; tente de novo em alguns minutos." },
      { status: 502 },
    );
  }

  return Response.json({ ok: true });
}
