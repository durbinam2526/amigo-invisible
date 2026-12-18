import React, { useState } from 'react';
import { Check, Download, Film, Play, X } from 'lucide-react';
import {
  CATALOG_ITEMS,
  CatalogItem,
  CINEMA_NOIR_IMAGE,
  MOVIE_PLANS,
  SUBSCRIBER_MOVIE,
} from '../data/catalog';

interface CinemaSectionProps {
  activePlanId: string | null;
  onSelectPlan: (planId: string | null) => void;
  downloadedMovies: { id: string; title: string; quality: string; date: string }[];
  onDownloadMovie: (item: CatalogItem, quality: string) => void;
}

export const CinemaSection: React.FC<CinemaSectionProps> = ({
  activePlanId,
  onSelectPlan,
  downloadedMovies,
  onDownloadMovie,
}) => {
  const [selectedQuality, setSelectedQuality] = useState<'1080p MP4' | '4K HDR'>('1080p MP4');
  const [previewMovie, setPreviewMovie] = useState<CatalogItem | null>(null);

  const movies = [...CATALOG_ITEMS.filter((item) => item.category === 'movie'), SUBSCRIBER_MOVIE];

  return (
    <section
      id="cine"
      aria-labelledby="cine-heading"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="border-b border-zinc-800/90 pb-8">
        <p className="text-xs font-medium tracking-wider text-amber-400 uppercase">
          Cine bajo demanda y offline
        </p>
        <h2
          id="cine-heading"
          className="mt-2 font-display text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl"
        >
          Suscripciones de cine y descargas gratuitas
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-zinc-400 sm:text-base">
          Activa un pase mensual para disfrutar estrenos 4K y descuentos en juegos, o descarga gratis las películas abiertas directamente para verlas sin conexión.
        </p>
      </div>

      {/* Subscription Tiers */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {MOVIE_PLANS.map((plan) => {
          const isActive = activePlanId === plan.id;
          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-xl border p-6 transition-colors ${
                isActive
                  ? 'border-emerald-500/60 bg-emerald-950/20'
                  : plan.highlighted
                  ? 'border-amber-500/50 bg-[#14171F]'
                  : 'border-zinc-800 bg-[#121419]/95'
              }`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-zinc-50">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-zinc-400">{plan.resolution}</p>
                  </div>
                  <div className="text-right font-mono-tabular">
                    <span className="text-2xl font-bold text-amber-400">
                      {plan.monthlyPrice.toFixed(2).replace('.', ',')} €
                    </span>
                    <span className="text-xs text-zinc-400"> / mes</span>
                  </div>
                </div>

                <ul className="mt-5 space-y-2.5 text-sm text-zinc-300">
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-zinc-800/80 pt-4">
                <span className="text-xs text-zinc-400">
                  {isActive ? 'Suscripción activa en tu cuenta' : 'Cancelación en 1 clic'}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectPlan(isActive ? null : plan.id)}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'border border-zinc-700 text-zinc-200 hover:border-rose-500 hover:text-rose-300'
                      : 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                  }`}
                >
                  {isActive ? 'Cancelar pase' : 'Activar suscripción'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Free Downloadable Movies + Subscriber Films */}
      <div className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="font-display text-2xl font-bold text-zinc-100">
            Películas para descargar o reproducir
          </h3>
          <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#121419] p-1">
            {(['1080p MP4', '4K HDR'] as const).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setSelectedQuality(q)}
                className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                  selectedQuality === q
                    ? 'bg-zinc-100 text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {movies.map((movie) => {
            const isFreeOrUnlocked = movie.freeDownload || !!activePlanId;
            const downloaded = downloadedMovies.some((d) => d.id === movie.id);

            return (
              <article
                key={movie.id}
                className="flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#121419]/95"
              >
                <div className="relative aspect-[3/4] max-h-64 w-full overflow-hidden bg-[#181B22]">
                  <img
                    src={movie.image ?? CINEMA_NOIR_IMAGE}
                    alt={movie.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121419] via-transparent to-transparent" />
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span>{movie.genreLabel}</span>
                      <span className="font-mono-tabular">
                        {movie.freeDownload ? `${movie.fileSize ?? '2.1 GB'} · Gratis` : 'Suscripción'}
                      </span>
                    </div>
                    <h4 className="mt-1.5 text-lg font-semibold text-zinc-50">
                      {movie.title}
                    </h4>
                    <p className="mt-1 text-xs text-zinc-400">{movie.durationOrPlayers}</p>
                    <p className="mt-2 line-clamp-2 text-sm text-zinc-300">
                      {movie.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewMovie(movie)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 py-2 text-xs font-semibold text-zinc-100 hover:border-amber-500 cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      Ver avance
                    </button>

                    {isFreeOrUnlocked ? (
                      <button
                        type="button"
                        onClick={() => onDownloadMovie(movie, selectedQuality)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-amber-500 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        {downloaded ? 'Guardada' : 'Descargar gratis'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectPlan('plan-cine-base')}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                      >
                        <Film className="h-3.5 w-3.5" aria-hidden="true" />
                        Requiere Cine Pass
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Downloaded Offline Library */}
        {downloadedMovies.length > 0 && (
          <div className="mt-6 rounded-xl border border-zinc-800 bg-[#0B0C0F] p-4">
            <p className="text-xs font-semibold text-zinc-200">
              Descargas guardadas en la PWA ({downloadedMovies.length})
            </p>
            <ul className="mt-2 flex flex-wrap gap-4 text-xs text-zinc-400">
              {downloadedMovies.map((d) => (
                <li key={d.id} className="font-mono-tabular">
                  {d.title} · {d.quality} · Lista offline
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Movie Preview Player Modal */}
      {previewMovie && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="movie-preview-title"
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-zinc-800 bg-[#121419]">
            <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3">
              <h4 id="movie-preview-title" className="font-display text-2xl font-bold text-zinc-50">
                {previewMovie.title}
              </h4>
              <button
                type="button"
                onClick={() => setPreviewMovie(null)}
                aria-label="Cerrar reproductor"
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="relative aspect-video bg-black">
              <img
                src={previewMovie.image ?? CINEMA_NOIR_IMAGE}
                alt={previewMovie.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover opacity-55"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 p-6 text-center">
                <p className="text-xs font-medium text-amber-400">
                  Previsualización {selectedQuality} · {previewMovie.durationOrPlayers}
                </p>
                <p className="mt-2 max-w-md text-sm text-zinc-200">
                  {previewMovie.description}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onDownloadMovie(previewMovie, selectedQuality);
                    setPreviewMovie(null);
                  }}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-amber-400 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  Descargar paquete offline ({selectedQuality})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
