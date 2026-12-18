import React, { useMemo, useState } from 'react';
import {
  Crosshair,
  Download,
  Film,
  Gamepad2,
  Search,
  ShoppingBag,
  Sparkles,
  Swords,
  Dices,
} from 'lucide-react';
import { CATALOG_ITEMS, CatalogCategory, CatalogItem } from '../data/catalog';

interface CatalogSectionProps {
  onAddToCart: (item: CatalogItem) => void;
  onStartSimulation: (item: CatalogItem) => void;
  onDownloadMovie: (item: CatalogItem) => void;
  downloadedIds: string[];
  hasTotalPass: boolean;
}

const CATEGORY_TABS: { id: CatalogCategory; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'shooter', label: 'Shooters' },
  { id: 'rpg', label: 'RPGs' },
  { id: 'board', label: 'Juegos de Mesa' },
  { id: 'movie', label: 'Películas' },
];

const CategoryArtwork: React.FC<{ item: CatalogItem }> = ({ item }) => {
  if (item.image) {
    return (
      <img
        src={item.image}
        alt={item.title}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    );
  }

  const Icon =
    item.category === 'shooter'
      ? Crosshair
      : item.category === 'rpg'
      ? Swords
      : item.category === 'board'
      ? Dices
      : Film;

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#191C24] via-[#12141A] to-[#0B0C0F] p-5">
      <svg
        aria-hidden="true"
        viewBox="0 0 320 200"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
      >
        <defs>
          <pattern id={`grid-${item.id}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#F59E0B" strokeWidth="0.6" strokeOpacity="0.35" />
          </pattern>
        </defs>
        <rect width="320" height="200" fill={`url(#grid-${item.id})`} />
        <circle cx="160" cy="100" r="64" fill="none" stroke={item.accentColor} strokeOpacity="0.35" strokeWidth="1.5" />
        <circle cx="160" cy="100" r="38" fill={item.accentColor} fillOpacity="0.12" />
      </svg>
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-500/30 bg-[#0B0C0F]/85 shadow-lg">
        <Icon className="h-8 w-8 text-amber-400" aria-hidden="true" />
      </div>
    </div>
  );
};

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  onAddToCart,
  onStartSimulation,
  onDownloadMovie,
  downloadedIds,
  hasTotalPass,
}) => {
  const [activeCategory, setActiveCategory] = useState<CatalogCategory>('all');
  const [query, setQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      const catMatch = activeCategory === 'all' || item.category === activeCategory;
      const queryMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.genreLabel.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [activeCategory, query]);

  return (
    <section
      id="catalogo"
      aria-labelledby="catalogo-heading"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col gap-6 border-b border-zinc-800/90 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wider text-amber-400 uppercase">
            Catálogo Unificado
          </p>
          <h2
            id="catalogo-heading"
            className="mt-2 font-display text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl"
          >
            Shooters, RPGs, Tablero y Cine
          </h2>
          <p className="mt-2 text-sm text-zinc-400 sm:text-base">
            Compra digital u offline, reserva edición física en tu tienda más cercana o prueba gratis las simulaciones y películas seleccionadas.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500"
              aria-hidden="true"
            />
            <label htmlFor="catalog-search" className="sr-only">
              Buscar en el catálogo
            </label>
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar título o género..."
              className="w-full rounded-lg border border-zinc-800 bg-[#121419] py-2 pr-3 pl-9 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none sm:w-56"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filtrar catálogo por categoría"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-zinc-800 bg-[#121419] p-1"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-amber-500 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="mt-10 rounded-xl border border-zinc-800 bg-[#121419]/90 p-10 text-center">
          <Gamepad2 className="mx-auto h-8 w-8 text-zinc-500" aria-hidden="true" />
          <p className="mt-3 text-base font-semibold text-zinc-200">
            No encontramos resultados para «{query}»
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveCategory('all');
            }}
            className="mt-4 rounded-lg border border-zinc-700 px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-amber-500 cursor-pointer"
          >
            Restablecer filtros
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const effectivePrice =
              hasTotalPass && item.price > 0
                ? Number((item.price * 0.8).toFixed(2))
                : item.price;
            const isDownloaded = downloadedIds.includes(item.id);

            return (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-zinc-800/90 bg-[#121419]/95 transition-transform duration-200 hover:-translate-y-0.5 hover:border-zinc-700"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#181B22]">
                  <CategoryArtwork item={item} />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121419] via-transparent to-transparent opacity-70" />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                    <span className="truncate">
                      {item.genreLabel} · {item.platformOrFormat}
                    </span>
                    <span className="font-mono-tabular shrink-0 text-amber-400">
                      ★ {item.rating}
                    </span>
                  </div>

                  <h3 className="mt-2 text-lg font-semibold text-zinc-50">
                    {item.title}
                  </h3>

                  <p className="mt-1.5 line-clamp-2 text-sm text-zinc-400">
                    {item.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-4 text-xs text-zinc-400">
                    <span>{item.durationOrPlayers}</span>
                    {item.badgeText && (
                      <span className="font-medium text-amber-400">{item.badgeText}</span>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="font-mono-tabular">
                      {item.price === 0 ? (
                        <span className="text-lg font-semibold text-emerald-400">
                          Gratis
                        </span>
                      ) : (
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-semibold text-zinc-50">
                            {effectivePrice.toFixed(2).replace('.', ',')} €
                          </span>
                          {(item.originalPrice || hasTotalPass) && (
                            <span className="text-xs text-zinc-500 line-through">
                              {(item.originalPrice ?? item.price)
                                .toFixed(2)
                                .replace('.', ',')}{' '}
                              €
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {item.hasSimulation && (
                        <button
                          type="button"
                          onClick={() => onStartSimulation(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          Sim 15m
                        </button>
                      )}

                      {item.freeDownload ? (
                        <button
                          type="button"
                          onClick={() => onDownloadMovie(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          {isDownloaded ? 'Descargada' : 'Descargar'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAddToCart(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                          {item.price === 0 ? 'Reclamar' : 'Añadir'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
