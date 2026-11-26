"use client";

import { useEffect } from "react";
import { captureUtms, withUtms } from "@/lib/utm";

// Acrescenta as UTMs no link na hora da interação, para não mexer no HTML antes da hidratação.
// pointerdown cobre clique normal, do meio e botão direito ("copiar link"); focusin cobre teclado.
function decorate(event: Event) {
  const anchor = (event.target as Element | null)?.closest?.("a[href]");
  if (!(anchor instanceof HTMLAnchorElement) || anchor.dataset.noUtm !== undefined) return;
  const next = withUtms(anchor.getAttribute("href") ?? "", captureUtms());
  if (next) anchor.setAttribute("href", next);
}

export function UtmPropagator() {
  useEffect(() => {
    captureUtms();
    const events = ["pointerdown", "focusin", "click"] as const;
    events.forEach((name) => document.addEventListener(name, decorate, true));
    return () => events.forEach((name) => document.removeEventListener(name, decorate, true));
  }, []);
  return null;
}
