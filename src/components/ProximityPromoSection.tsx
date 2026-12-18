import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  MapPin,
  Navigation,
  Sparkles,
  Ticket,
  Utensils,
} from 'lucide-react';
import {
  calculateStoreProximity,
  CATALOG_ITEMS,
  CatalogItem,
  PROMO_LOUNGE_IMAGE,
  PromoCodeReward,
  STORE_FOOD_MENU,
  STORE_LOCATIONS,
} from '../data/catalog';

interface ProximityPromoSectionProps {
  promoCodes: PromoCodeReward[];
  onStartSimulation: (item: CatalogItem) => void;
  onClaimFreeShooter: (item: CatalogItem) => void;
}

const PRESET_COORDS: Record<string, { label: string; lat: number; lng: number }> = {
  'madrid-5m': {
    label: 'A 5 min de Madrid Callao',
    lat: 40.4172,
    lng: -3.7035,
  },
  'barcelona-5m': {
    label: 'A 5 min de Barcelona Eixample',
    lat: 41.3872,
    lng: 2.1592,
  },
  'valencia-5m': {
    label: 'A 5 min de Valencia Ruzafa',
    lat: 39.4591,
    lng: -0.3712,
  },
};

export const ProximityPromoSection: React.FC<ProximityPromoSectionProps> = ({
  promoCodes,
  onStartSimulation,
  onClaimFreeShooter,
}) => {
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: PRESET_COORDS['madrid-5m'].lat,
    lng: PRESET_COORDS['madrid-5m'].lng,
  });
  const [activePreset, setActivePreset] = useState<string>('madrid-5m');
  const [geoStatus, setGeoStatus] = useState<string>('');
  const [selectedPlatform, setSelectedPlatform] = useState<'PC' | 'PS5'>('PS5');
  const [reservationCode, setReservationCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const proximityList = useMemo(
    () => calculateStoreProximity(coords.lat, coords.lng, STORE_LOCATIONS),
    [coords]
  );

  const nearest = proximityList[0];
  const featuredShooter = CATALOG_ITEMS[0];

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocalización no disponible en este navegador.');
      return;
    }
    setGeoStatus('Calculando distancia a tu tienda más cercana...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setActivePreset('gps');
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoStatus('Ubicación actualizada con GPS.');
      },
      () => {
        setGeoStatus('Permiso de ubicación denegado. Usa un barrio de ejemplo.');
      },
      { timeout: 6000 }
    );
  };

  const handleReserveStation = () => {
    const token = `KRN-${selectedPlatform}-${Math.floor(1000 + Math.random() * 8999)}`;
    setReservationCode(token);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  return (
    <section
      id="proximidad"
      aria-labelledby="proximidad-heading"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Left: Proximity Locator & Featured Free Shooter Offer */}
        <div className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-[#121419]/95 p-6 sm:p-8 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium tracking-wider text-amber-400 uppercase">
                Promociones Gratuitas y Proximidad
              </p>
              <button
                type="button"
                onClick={handleDetectLocation}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-amber-400 transition-colors cursor-pointer"
              >
                <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                Detectar mi ubicación
              </button>
            </div>

            <h2
              id="proximidad-heading"
              className="mt-2 font-display text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl"
            >
              Tienda a {nearest.walkingMinutes} min de tu casa
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
              Tenemos <strong className="text-zinc-100">{nearest.store.name}</strong> a solo{' '}
              <span className="font-mono-tabular text-amber-400">
                {nearest.distanceMeters} m ({nearest.walkingMinutes} min caminando)
              </span>{' '}
              en {nearest.store.address}. Acabamos de estrenar{' '}
              <strong className="text-zinc-100">{featuredShooter.title}</strong> gratis: puedes probarlo en PC o PS5 en tienda, comprarlo o reclamarlo online con simulación de 15 min, y llevarte códigos in-game y comida gratis.
            </p>

            {/* Zone Quick Switcher */}
            <div className="mt-5 flex flex-wrap gap-2">
              {Object.entries(PRESET_COORDS).map(([key, preset]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setActivePreset(key);
                    setCoords({ lat: preset.lat, lng: preset.lng });
                    setGeoStatus('');
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    activePreset === key
                      ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                      : 'border-zinc-800 bg-[#0B0C0F] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {geoStatus && (
              <p className="mt-2 text-xs text-zinc-400">{geoStatus}</p>
            )}
          </div>

          {/* Action Cluster: Try 15m Simulation / Claim Online / Reserve In-Store PC or PS5 */}
          <div className="mt-8 border-t border-zinc-800 pt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-xs text-zinc-300">
                <MapPin className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
                <span>
                  {nearest.store.stationsCount} puestos PC/PS5 libres · Horario {nearest.store.openHours}
                </span>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#0B0C0F] p-1">
                {(['PC', 'PS5'] as const).map((plat) => (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => setSelectedPlatform(plat)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold cursor-pointer ${
                      selectedPlatform === plat
                        ? 'bg-zinc-100 text-zinc-950'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    {plat}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onStartSimulation(featuredShooter)}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-400 transition-colors cursor-pointer"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Simulación Online 15 min
              </button>

              <button
                type="button"
                onClick={handleReserveStation}
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-zinc-100 hover:border-amber-500 transition-colors cursor-pointer"
              >
                Probar {selectedPlatform} en tienda gratis
              </button>

              <button
                type="button"
                onClick={() => onClaimFreeShooter(featuredShooter)}
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 px-4 py-2.5 text-sm font-medium text-zinc-300 hover:border-zinc-600 hover:text-zinc-100 transition-colors cursor-pointer"
              >
                Añadir copia online (0 €)
              </button>
            </div>

            {reservationCode && (
              <div
                role="status"
                className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-3.5 text-xs text-emerald-200"
              >
                Puesto <strong>{selectedPlatform}</strong> reservado en{' '}
                <strong>{nearest.store.name}</strong>. Muestra el pase{' '}
                <span className="font-mono-tabular font-semibold text-emerald-300">
                  {reservationCode}
                </span>{' '}
                en barra para recibir tu código de descuento y menú gratuito.
              </div>
            )}
          </div>
        </div>

        {/* Right: Lounge Visual + Promo Codes + In-Store Gamer Food */}
        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-zinc-800 bg-[#121419]">
            <img
              src={PROMO_LOUNGE_IMAGE}
              alt="Zona de juego local con puestos PC, PS5 y barra de comida"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0F] via-[#0B0C0F]/35 to-transparent" />
            <div className="absolute right-4 bottom-4 left-4">
              <p className="text-xs font-medium text-amber-400">
                Comodidad del Jugador · {nearest.store.city}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-zinc-100">
                {nearest.store.foodHighlight}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-[#121419]/95 p-5">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
                <Ticket className="h-4 w-4 text-amber-400" aria-hidden="true" />
                Códigos de descuento y tienda
              </h3>
              <span className="font-mono-tabular text-xs text-zinc-400">
                {promoCodes.length} activos
              </span>
            </div>

            <ul className="mt-3 divide-y divide-zinc-800/80">
              {promoCodes.map((promo) => (
                <li
                  key={promo.code}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-mono-tabular font-semibold text-amber-300">
                      {promo.code}
                    </p>
                    <p className="truncate text-zinc-400">{promo.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(promo.code)}
                    aria-label={`Copiar código ${promo.code}`}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-700 px-2.5 py-1 text-xs text-zinc-200 hover:border-amber-500 shrink-0 cursor-pointer"
                  >
                    {copiedCode === promo.code ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copiar
                      </>
                    )}
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-4 border-t border-zinc-800 pt-4">
              <h4 className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
                <Utensils className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                Carta de comida en tu puesto PC / PS5
              </h4>
              <ul className="mt-2.5 space-y-2 text-xs text-zinc-400">
                {STORE_FOOD_MENU.map((food) => (
                  <li key={food.id} className="flex items-baseline justify-between gap-2">
                    <span className="text-zinc-200">{food.name}</span>
                    <span className="font-mono-tabular text-emerald-400 shrink-0">
                      {food.priceInStore}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
