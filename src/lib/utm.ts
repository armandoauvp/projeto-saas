// Guarda as UTMs da visita no sessionStorage e devolve para formulário e links.
const STORAGE_KEY = "alavanca:utm";

export type UtmParams = Record<string, string>;

function readFromUrl(search: string): UtmParams {
  const params = new URLSearchParams(search);
  const utms: UtmParams = {};
  params.forEach((value, key) => {
    if (key.toLowerCase().startsWith("utm_") && value) utms[key] = value;
  });
  return utms;
}

// UTMs novas na URL substituem o conjunto guardado inteiro.
export function captureUtms(): UtmParams {
  if (typeof window === "undefined") return {};
  const fromUrl = readFromUrl(window.location.search);
  try {
    if (Object.keys(fromUrl).length > 0) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(fromUrl));
      return fromUrl;
    }
    const stored = sessionStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as UtmParams) : {};
  } catch {
    return fromUrl;
  }
}

export function getUtms(): UtmParams {
  return captureUtms();
}

// Acrescenta UTMs a um link interno sem sobrescrever parâmetros que ele já tenha.
export function withUtms(href: string, utms: UtmParams): string | null {
  if (!href || Object.keys(utms).length === 0) return null;
  if (href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return null;

  let url: URL;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return null;
  }
  // Só links deste site; nada de levar UTM para outros domínios.
  if (url.origin !== window.location.origin) return null;
  // Âncora na mesma página: a URL atual já carrega as UTMs.
  if (url.pathname === window.location.pathname && url.hash && !url.search) return null;

  let changed = false;
  for (const [key, value] of Object.entries(utms)) {
    if (!url.searchParams.has(key)) {
      url.searchParams.set(key, value);
      changed = true;
    }
  }
  if (!changed) return null;
  return url.pathname + url.search + url.hash;
}
