"use client";

import { useEffect, useRef, useState } from "react";

type Step = readonly [title: string, text: string];

// Linha do tempo que se preenche com a rolagem: cada passo acende quando a linha chega nele.
// Horizontal no desktop, vertical no celular. Com prefers-reduced-motion fica toda acesa.
export function StepsTimeline({ steps }: { steps: readonly Step[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let frame = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      frame = requestAnimationFrame(() => setProgress(1));
      return () => cancelAnimationFrame(frame);
    }
    const update = () => {
      frame = 0;
      const rect = list.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 quando o topo da lista chega a 85% da tela; 1 quando a lista inteira passou de 45%.
      const start = vh * 0.85;
      const end = vh * 0.45 - rect.height;
      const p = (start - rect.top) / (start - end);
      setProgress(Math.min(1, Math.max(0, p)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const last = steps.length - 1;

  return (
    <ol ref={listRef} className="relative mt-8 grid gap-10 md:grid-cols-4 md:gap-8">
      {/* Trilho e preenchimento. No desktop a linha vai do primeiro ao último ponto. */}
      <span
        aria-hidden="true"
        className="absolute bottom-2 left-[7px] top-2 w-px bg-fg/20 md:bottom-auto md:right-[calc(25%-1.5rem-7px)] md:top-[7px] md:h-px md:w-auto"
      >
        <span className="absolute inset-0 origin-top bg-accent md:hidden" style={{ transform: `scaleY(${progress})` }} />
        <span
          className="absolute inset-0 hidden origin-left bg-accent md:block"
          style={{ transform: `scaleX(${progress})` }}
        />
      </span>
      {steps.map(([title, text], index) => {
        const active = progress >= (last === 0 ? 0 : index / last) - 0.001;
        return (
          <li
            key={title}
            data-active={active}
            className="group relative pl-10 transition-opacity duration-300 ease-out data-[active=false]:opacity-40 md:pl-0 md:pt-12"
          >
            <span
              aria-hidden="true"
              className="absolute left-0 top-0 size-[15px] rounded-full border border-fg/60 bg-ink transition-colors duration-300 ease-out group-data-[active=true]:border-accent group-data-[active=true]:bg-accent"
            />
            <p className="text-[clamp(2.5rem,4vw,3.5rem)] font-medium leading-none tracking-[var(--tracking-display)] text-fg-muted tabular-nums transition-colors duration-300 ease-out group-data-[active=true]:text-fg">
              {index + 1}
            </p>
            <p className="mt-4 text-lg font-medium text-fg">{title}</p>
            <p className="mt-2 leading-relaxed text-fg-muted">{text}</p>
          </li>
        );
      })}
    </ol>
  );
}
