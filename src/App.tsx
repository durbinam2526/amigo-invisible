import React, { useEffect, useState } from 'react';
import {
  Film,
  Gamepad2,
  MapPin,
  ShoppingBag,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  BASE_PROMO_CODES,
  CATALOG_ITEMS,
  CatalogItem,
  HERO_SHOOTER_IMAGE,
  PromoCodeReward,
} from './data/catalog';
import {
  BoardGameId,
  Difficulty,
  INITIAL_RAFFLE_PROGRESS,
  RaffleProgressMap,
} from './game/boardGames';
import { ScrollMotionBackdrop } from './components/ScrollMotionBackdrop';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { CatalogSection } from './components/CatalogSection';
import { ProximityPromoSection } from './components/ProximityPromoSection';
import { BoardGamesArena } from './components/BoardGamesArena';
import { CinemaSection } from './components/CinemaSection';
import { ShooterSimModal } from './components/ShooterSimModal';
import { CartDrawer, CartEntry } from './components/CartDrawer';

const STORAGE_KEYS = {
  cart: 'kronos_cart_v1',
  promos: 'kronos_promos_v1',
  raffleProgress: 'kronos_raffle_progress_v1',
  raffleTicket: 'kronos_raffle_ticket_v1',
  moviePlan: 'kronos_movie_plan_v1',
  downloads: 'kronos_downloads_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [backdropMode, setBackdropMode] = useState<'auto' | 'shooter' | 'board'>('auto');
  const [cart, setCart] = useState<CartEntry[]>(() =>
    readStorage<CartEntry[]>(STORAGE_KEYS.cart, [])
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [simGame, setSimGame] = useState<CatalogItem | null>(null);
  const [promoCodes, setPromoCodes] = useState<PromoCodeReward[]>(() =>
    readStorage<PromoCodeReward[]>(STORAGE_KEYS.promos, BASE_PROMO_CODES)
  );
  const [raffleProgress, setRaffleProgress] = useState<RaffleProgressMap>(() =>
    readStorage<RaffleProgressMap>(STORAGE_KEYS.raffleProgress, INITIAL_RAFFLE_PROGRESS)
  );
  const [raffleTicket, setRaffleTicket] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.raffleTicket, null)
  );
  const [activePlanId, setActivePlanId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.moviePlan, null)
  );
  const [downloadedMovies, setDownloadedMovies] = useState<
    { id: string; title: string; quality: string; date: string }[]
  >(() => readStorage(STORAGE_KEYS.downloads, []));
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.promos, JSON.stringify(promoCodes));
    } catch {}
  }, [promoCodes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.raffleProgress, JSON.stringify(raffleProgress));
    } catch {}
  }, [raffleProgress]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.raffleTicket, JSON.stringify(raffleTicket));
    } catch {}
  }, [raffleTicket]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.moviePlan, JSON.stringify(activePlanId));
    } catch {}
  }, [activePlanId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.downloads, JSON.stringify(downloadedMovies));
    } catch {}
  }, [downloadedMovies]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleAddToCart = (item: CatalogItem) => {
    setCart((prev) => {
      const existing = prev.find((e) => e.item.id === item.id);
      if (existing) {
        return prev.map((e) =>
          e.item.id === item.id ? { ...e, quantity: e.quantity + 1 } : e
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
    showToast(`${item.title} añadido a tu cesta`);
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((e) => (e.item.id === id ? { ...e, quantity: e.quantity + delta } : e))
        .filter((e) => e.quantity > 0)
    );
  };

  const handleUnlockSimReward = (score: number, platform: 'PC' | 'PS5') => {
    setPromoCodes((prev) => {
      if (prev.some((p) => p.code === 'SIM15-VANGUARD-25')) return prev;
      return [
        {
          code: 'SIM15-VANGUARD-25',
          title: `25% dto. in-game y tienda (${score} pts en ${platform})`,
          discountLabel: '-25%',
          scope: 'Desbloqueado en Simulación 15 min',
          source: 'sim-15m',
        },
        ...prev,
      ];
    });
    showToast('Desbloqueado código SIM15-VANGUARD-25 (-25%)');
  };

  const handleRecordGameResult = (
    gameId: BoardGameId,
    difficulty: Difficulty,
    won: boolean,
    score: number
  ) => {
    setRaffleProgress((prev) => {
      const current = prev[gameId];
      return {
        ...prev,
        [gameId]: {
          hardWon: current.hardWon || (difficulty === 'hard' && won),
          bestHardScore:
            difficulty === 'hard'
              ? Math.max(current.bestHardScore, score)
              : current.bestHardScore,
          bestNormalScore:
            difficulty === 'normal'
              ? Math.max(current.bestNormalScore, score)
              : current.bestNormalScore,
          gamesPlayed: current.gamesPlayed + 1,
        },
      };
    });
  };

  const handleSubmitRaffle = (name: string, _email: string, storeId: string) => {
    const ticket = `PS5-KRN-${Math.floor(100000 + Math.random() * 899999)}`;
    setRaffleTicket(ticket);
    showToast(`Boleto ${ticket} registrado para ${name} (${storeId})`);
  };

  const handleDownloadMovie = (item: CatalogItem, quality = '1080p MP4') => {
    const entry = {
      id: item.id,
      title: item.title,
      quality,
      date: new Date().toISOString().slice(0, 10),
    };
    setDownloadedMovies((prev) => {
      const filtered = prev.filter((d) => d.id !== item.id);
      return [entry, ...filtered];
    });

    // Trigger real browser file download of offline media package manifest
    try {
      const payload = [
        `KRONOS PLAY — PAQUETE DE PELÍCULA OFFLINE`,
        `Título: ${item.title}`,
        `Género: ${item.genreLabel}`,
        `Formato: ${quality}`,
        `Duración: ${item.durationOrPlayers}`,
        `Descripción: ${item.description}`,
        `Estado: Verificado para reproducción sin conexión en PWA`,
      ].join('\n');
      const blob = new Blob([payload], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${item.id}-${quality.replace(/\s+/g, '-').toLowerCase()}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {}

    showToast(`${item.title} (${quality}) descargada y guardada offline`);
  };

  const totalCartItems = cart.reduce((acc, e) => acc + e.quantity, 0);
  const featuredShooter = CATALOG_ITEMS[0];
  const hasTotalPass = activePlanId === 'plan-cine-gaming';

  return (
    <div className="relative min-h-screen pb-20 md:pb-0">
      <ScrollMotionBackdrop forcedScene={backdropMode} paused={!!simGame} />

      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#0B0C0F]/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#inicio"
            className="font-display text-2xl font-bold tracking-tight text-zinc-50 whitespace-nowrap shrink-0"
          >
            Kronos Play
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-300"
          >
            <a
              href="#catalogo"
              className="hover:text-amber-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Catálogo
            </a>
            <a
              href="#proximidad"
              className="hover:text-amber-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Proximidad
            </a>
            <a
              href="#sorteo-ps5"
              className="hover:text-amber-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Sorteo PS5
            </a>
            <a
              href="#cine"
              className="hover:text-amber-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Cine
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Abrir cesta con ${totalCartItems} artículos`}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cesta ({totalCartItems})</span>
            </button>
          </div>
        </div>
      </header>

      <main id="inicio">
        {/* Hero Section */}
        <section className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-xs font-medium tracking-wider text-amber-400 uppercase">
                PWA Gaming · Proximidad · Sorteo PS5 · Cine Offline
              </p>

              <h1
                style={{ textWrap: 'balance' }}
                className="mt-3 font-display text-5xl font-bold tracking-tight text-zinc-50 sm:text-6xl lg:text-7xl"
              >
                Tu arsenal de shooters, RPGs, tablero y cine en una sola app
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-300">
                Estrena gratis <strong className="text-zinc-100">Operación Zero: Vanguard</strong> en la tienda física a 5 minutos de tu casa con comida y códigos de descuento, completa los 3 juegos de mesa online en modo difícil por una PS5 y descarga películas para ver sin conexión.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSimGame(featuredShooter)}
                  className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-zinc-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Simulación 15 min gratis
                </button>

                <a
                  href="#catalogo"
                  className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-[#121419]/90 px-5 py-3 text-sm font-semibold text-zinc-100 hover:border-amber-500 transition-colors whitespace-nowrap shrink-0"
                >
                  Explorar Catálogo
                </a>

                <PWAInstallButton />
              </div>

              {/* Scroll Backdrop Control */}
              <div className="mt-7 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                <span>Escena dinámica de fondo:</span>
                <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#121419]/90 p-1">
                  {(
                    [
                      { id: 'auto', label: 'Al bajar el ratón' },
                      { id: 'shooter', label: 'Acción Shooter' },
                      { id: 'board', label: 'Mesa Táctica' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBackdropMode(opt.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        backdropMode === opt.id
                          ? 'bg-zinc-100 text-zinc-950'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Hero Visual Spotlight */}
            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-xl border border-zinc-800 bg-[#121419]">
                <img
                  src={HERO_SHOOTER_IMAGE}
                  alt="Operación Zero: Vanguard — Shooter táctico gratuito"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0F] via-[#0B0C0F]/30 to-transparent" />
                <div className="absolute right-5 bottom-5 left-5">
                  <p className="text-xs font-medium text-amber-400">
                    Lanzamiento Gratuito · PC y PS5 en Tienda
                  </p>
                  <p className="mt-1 font-display text-3xl font-bold text-zinc-50">
                    Operación Zero: Vanguard
                  </p>
                  <p className="mt-1 text-xs text-zinc-300">
                    Prueba 15 min online o ven a nuestra tienda a 5 min con menú gamer incluido.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Highlight Strip below Hero Split */}
          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-zinc-800/80 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            <a
              href="#catalogo"
              className="rounded-xl border border-zinc-800/90 bg-[#121419]/85 p-4 hover:border-zinc-700 transition-colors"
            >
              <p className="text-xs text-zinc-400">01. Catálogo</p>
              <p className="mt-1 font-semibold text-zinc-100">Shooters, RPGs y Tablero</p>
            </a>
            <a
              href="#proximidad"
              className="rounded-xl border border-zinc-800/90 bg-[#121419]/85 p-4 hover:border-zinc-700 transition-colors"
            >
              <p className="text-xs text-zinc-400">02. Proximidad</p>
              <p className="mt-1 font-semibold text-zinc-100">Tienda a 5 min + Comida</p>
            </a>
            <a
              href="#sorteo-ps5"
              className="rounded-xl border border-zinc-800/90 bg-[#121419]/85 p-4 hover:border-zinc-700 transition-colors"
            >
              <p className="text-xs text-zinc-400">03. Reto Online</p>
              <p className="mt-1 font-semibold text-zinc-100">3 Juegos Difícil = PS5</p>
            </a>
            <a
              href="#cine"
              className="rounded-xl border border-zinc-800/90 bg-[#121419]/85 p-4 hover:border-zinc-700 transition-colors"
            >
              <p className="text-xs text-zinc-400">04. Cine PWA</p>
              <p className="mt-1 font-semibold text-zinc-100">Pases y Descargas Gratis</p>
            </a>
          </div>
        </section>

        <CatalogSection
          onAddToCart={handleAddToCart}
          onStartSimulation={(item) => setSimGame(item)}
          onDownloadMovie={(item) => handleDownloadMovie(item)}
          downloadedIds={downloadedMovies.map((d) => d.id)}
          hasTotalPass={hasTotalPass}
        />

        <ProximityPromoSection
          promoCodes={promoCodes}
          onStartSimulation={(item) => setSimGame(item)}
          onClaimFreeShooter={handleAddToCart}
        />

        <BoardGamesArena
          progress={raffleProgress}
          onRecordGameResult={handleRecordGameResult}
          raffleTicket={raffleTicket}
          onSubmitRaffle={handleSubmitRaffle}
        />

        <CinemaSection
          activePlanId={activePlanId}
          onSelectPlan={(planId) => {
            setActivePlanId(planId);
            showToast(
              planId
                ? 'Suscripción de cine activada en tu cuenta'
                : 'Suscripción cancelada'
            );
          }}
          downloadedMovies={downloadedMovies}
          onDownloadMovie={handleDownloadMovie}
        />
      </main>

      <footer className="border-t border-zinc-800/90 bg-[#0B0C0F]/95 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-display text-xl font-bold text-zinc-100">Kronos Play</p>
            <p className="mt-1 text-xs text-zinc-500">
              Videojuegos, juegos de mesa, promociones locales y cine descargable · PWA instalable.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-zinc-400">
            <a href="#catalogo" className="hover:text-zinc-200">
              Catálogo
            </a>
            <a href="#proximidad" className="hover:text-zinc-200">
              Tiendas
            </a>
            <a href="#sorteo-ps5" className="hover:text-zinc-200">
              Bases Sorteo PS5
            </a>
            <PWAInstallButton variant="subtle" />
          </div>
        </div>
      </footer>

      {/* Mobile Thumb-Zone Navigation Bar (56px height; total sticky <= 13.3% on 844px) */}
      <nav
        aria-label="Navegación móvil"
        className="fixed right-0 bottom-0 left-0 z-40 grid h-14 grid-cols-4 border-t border-zinc-800 bg-[#0B0C0F]/95 backdrop-blur-md md:hidden"
      >
        <a
          href="#catalogo"
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-zinc-300 hover:text-amber-400"
        >
          <Gamepad2 className="h-4 w-4" aria-hidden="true" />
          <span>Catálogo</span>
        </a>
        <a
          href="#proximidad"
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-zinc-300 hover:text-amber-400"
        >
          <MapPin className="h-4 w-4" aria-hidden="true" />
          <span>Cerca</span>
        </a>
        <a
          href="#sorteo-ps5"
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-zinc-300 hover:text-amber-400"
        >
          <Trophy className="h-4 w-4" aria-hidden="true" />
          <span>Sorteo PS5</span>
        </a>
        <a
          href="#cine"
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-zinc-300 hover:text-amber-400"
        >
          <Film className="h-4 w-4" aria-hidden="true" />
          <span>Cine</span>
        </a>
      </nav>

      <OfflineIndicator />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-18 z-50 rounded-lg border border-amber-500/40 bg-[#14161B] px-4 py-2.5 text-xs font-medium text-zinc-100 shadow-xl md:bottom-5"
        >
          {toastMessage}
        </div>
      )}

      <ShooterSimModal
        game={simGame}
        onClose={() => setSimGame(null)}
        onUnlockReward={handleUnlockSimReward}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={(id) => setCart((prev) => prev.filter((e) => e.item.id !== id))}
        onClearCart={() => setCart([])}
        promoCodes={promoCodes}
        hasTotalPass={hasTotalPass}
      />
    </div>
  );
}
