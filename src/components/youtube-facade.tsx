"use client";

import { useState } from "react";

// Carrega o player do YouTube só quando a pessoa clica.
export function YoutubeFacade({ videoId, title }: { videoId: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <iframe
        className="aspect-video w-full rounded-[var(--radius-panel)]"
        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group relative block aspect-video w-full overflow-hidden rounded-[var(--radius-panel)] bg-ink-3 text-left"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        loading="lazy"
      />
      <span className="absolute bottom-5 left-5 inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-button)] bg-fg px-4 text-sm font-medium text-ink transition-colors duration-150 ease-out group-hover:bg-paper-2">
        <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true">
          <path d="M0 0l12 7-12 7z" fill="currentColor" />
        </svg>
        Assistir o vídeo
      </span>
      <span className="sr-only">{title}</span>
    </button>
  );
}
