export type CatalogCategory = 'all' | 'shooter' | 'rpg' | 'board' | 'movie';

export interface CatalogItem {
  id: string;
  title: string;
  category: Exclude<CatalogCategory, 'all'>;
  genreLabel: string;
  platformOrFormat: string;
  price: number; // 0 = Gratis
  originalPrice?: number;
  rating: string;
  description: string;
  image?: string;
  accentColor: string;
  badgeText?: string;
  hasSimulation?: boolean;
  freeDownload?: boolean;
  fileSize?: string;
  durationOrPlayers: string;
}

export interface StoreLocation {
  id: string;
  name: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  stationsCount: number;
  featuredGameId: string;
  foodHighlight: string;
  openHours: string;
}

export interface MovieSubscriptionPlan {
  id: string;
  name: string;
  monthlyPrice: number;
  resolution: string;
  perks: string[];
  highlighted?: boolean;
}

export interface PromoCodeReward {
  code: string;
  title: string;
  discountLabel: string;
  scope: string;
  source: 'local-store' | 'sim-15m' | 'raffle';
}

export const HERO_SHOOTER_IMAGE = '/src/assets/images/hero_tactical_shooter_1797594692347.jpg';
export const BACKDROP_BOARD_IMAGE = '/src/assets/images/backdrop_board_games_1797594692074.jpg';
export const CATALOG_RPG_IMAGE = '/src/assets/images/catalog_rpg_fantasy_1797594694183.jpg';
export const CATALOG_SHOOTER_IMAGE = '/src/assets/images/catalog_shooter_sci_1797594693140.jpg';
export const PROMO_LOUNGE_IMAGE = '/src/assets/images/promo_local_lounge_1797594696277.jpg';
export const CINEMA_NOIR_IMAGE = '/src/assets/images/cinema_noir_poster_1797594697109.jpg';

export const CATALOG_ITEMS: CatalogItem[] = [
  {
    id: 'shooter-zero-vanguard',
    title: 'Operación Zero: Vanguard',
    category: 'shooter',
    genreLabel: 'Shooter Táctico',
    platformOrFormat: 'PC · PS5',
    price: 0,
    rating: '9.4',
    description:
      'Nuevo shooter táctico gratuito de extracción nocturna. Pruébalo gratis en PC o PS5 en tu tienda cercana o juega la simulación de 15 minutos aquí.',
    image: HERO_SHOOTER_IMAGE,
    accentColor: '#F59E0B',
    badgeText: 'Gratis · Demo 15m',
    hasSimulation: true,
    durationOrPlayers: '5v5 / Extracción',
  },
  {
    id: 'shooter-ceniza-protocol',
    title: 'Protocolo Ceniza',
    category: 'shooter',
    genreLabel: 'Shooter Militar',
    platformOrFormat: 'PC · PS5 · Xbox',
    price: 39.99,
    originalPrice: 59.99,
    rating: '9.1',
    description:
      'Combate urbano en zonas industriales devastadas con balística realista, patrullas cooperativas y progresión cruzada.',
    image: CATALOG_SHOOTER_IMAGE,
    accentColor: '#EA580C',
    badgeText: 'Dto. Tienda -20%',
    hasSimulation: true,
    durationOrPlayers: 'Campaña + Multijugador',
  },
  {
    id: 'shooter-sector-omega',
    title: 'Sector Omega: Asalto',
    category: 'shooter',
    genreLabel: 'FPS Competitivo',
    platformOrFormat: 'PC · PS5',
    price: 24.99,
    rating: '8.8',
    description:
      'Partidas rápidas de demolición táctica en mapas cerrados con arsenal modular y servidores dedicados de baja latencia.',
    accentColor: '#D97706',
    durationOrPlayers: '6v6 Competitivo',
  },
  {
    id: 'rpg-obsidian-chronicles',
    title: 'Crónicas de Obsidiana',
    category: 'rpg',
    genreLabel: 'RPG de Acción',
    platformOrFormat: 'PC · PS5',
    price: 49.99,
    originalPrice: 64.99,
    rating: '9.6',
    description:
      'Explora una ciudadela basáltica envuelta en niebla, forja pactos con facciones antiguas y domina combate cuerpo a cuerpo táctico.',
    image: CATALOG_RPG_IMAGE,
    accentColor: '#B45309',
    badgeText: 'Edición Colección',
    durationOrPlayers: '75h Historia',
  },
  {
    id: 'rpg-bastion-echoes',
    title: 'Ecos del Bastión',
    category: 'rpg',
    genreLabel: 'RPG Táctico',
    platformOrFormat: 'PC · Switch · PS5',
    price: 34.99,
    rating: '9.0',
    description:
      'Escuadrones por turnos en cuadrícula, árbol de clases ramificado y decisiones morales que transforman cada provincia.',
    accentColor: '#92400E',
    durationOrPlayers: '50h Campaña',
  },
  {
    id: 'board-ebony-conclave',
    title: 'Cónclave de Ébano',
    category: 'board',
    genreLabel: 'Estrategia en Tablero',
    platformOrFormat: 'Caja Física · Online',
    price: 42.0,
    rating: '9.3',
    description:
      'Piezas talladas de madera y metal sobre tablero modular de control territorial. Incluye acceso al torneo clasificatorio en tienda.',
    image: BACKDROP_BOARD_IMAGE,
    accentColor: '#D97706',
    badgeText: 'Torneo Local',
    durationOrPlayers: '2–4 Jugadores · 45 min',
  },
  {
    id: 'board-siege-dominion',
    title: 'Dominio del Asedio',
    category: 'board',
    genreLabel: 'Cartas y Dados',
    platformOrFormat: 'Caja Física',
    price: 29.99,
    rating: '8.9',
    description:
      'Construcción de mazos asimétrica con dados poliédricos de latón y mapas reversibles para duelos rápidos de sobremesa.',
    accentColor: '#78716C',
    durationOrPlayers: '2 Jugadores · 30 min',
  },
  {
    id: 'movie-horizonte-gris',
    title: 'Horizonte Gris',
    category: 'movie',
    genreLabel: 'Thriller Neo-Noir',
    platformOrFormat: 'MP4 1080p · 4K HDR',
    price: 0,
    rating: '8.7',
    description:
      'En una metrópolis bajo lluvia perpetua, un inspector intercepta una transmisión cifrada que reescribe los últimos diez años.',
    image: CINEMA_NOIR_IMAGE,
    accentColor: '#F59E0B',
    badgeText: 'Descarga Gratis',
    freeDownload: true,
    fileSize: '2.4 GB',
    durationOrPlayers: '118 min · VOSE / ES',
  },
  {
    id: 'movie-sector-9',
    title: 'Última Señal: Sector 9',
    category: 'movie',
    genreLabel: 'Ciencia Ficción Táctica',
    platformOrFormat: 'MP4 1080p · Offline',
    price: 0,
    rating: '8.5',
    description:
      'Un equipo de reconocimiento queda incomunicado tras un fallo orbital y debe cruzar una zona industrial en cuarentena antes del alba.',
    accentColor: '#52525B',
    badgeText: 'Descarga Gratis',
    freeDownload: true,
    fileSize: '1.9 GB',
    durationOrPlayers: '104 min · ES / EN',
  },
];

export const SUBSCRIBER_MOVIE: CatalogItem = {
  id: 'movie-velo-carmesi',
  title: 'Crónica del Velo',
  category: 'movie',
  genreLabel: 'Fantasía Oscura',
  platformOrFormat: 'Streaming 4K · Suscripción',
  price: 4.99,
  rating: '9.2',
  description:
    'Adaptación cinematográfica ambientada en las guerras de la Ciudadela de Obsidiana. Incluida gratis en Kronos Cine Pass.',
  image: CATALOG_RPG_IMAGE,
  accentColor: '#A16207',
  durationOrPlayers: '136 min · 4K Dolby',
};

export const STORE_LOCATIONS: StoreLocation[] = [
  {
    id: 'madrid-centro',
    name: 'Kronos Arena Callao',
    address: 'C/ Gran Vía 48, Bajo B',
    city: 'Madrid',
    lat: 40.4203,
    lng: -3.7058,
    stationsCount: 14,
    featuredGameId: 'shooter-zero-vanguard',
    foodHighlight: 'Smash Burger Táctica + Refresco gratis al probar 15 min',
    openHours: '10:00 – 23:30',
  },
  {
    id: 'barcelona-eixample',
    name: 'Kronos Lounge Eixample',
    address: 'C/ d’Aragó 214',
    city: 'Barcelona',
    lat: 41.3905,
    lng: 2.1612,
    stationsCount: 12,
    featuredGameId: 'shooter-zero-vanguard',
    foodHighlight: 'Ramen Nocturno + Bebida isotónica incluida en zona PC/PS5',
    openHours: '10:30 – 23:30',
  },
  {
    id: 'valencia-ruzafa',
    name: 'Kronos Hub Ruzafa',
    address: 'C/ Sueca 31',
    city: 'Valencia',
    lat: 39.4622,
    lng: -0.3738,
    stationsCount: 10,
    featuredGameId: 'shooter-zero-vanguard',
    foodHighlight: 'Combo Nachos Gamer + Pizza Artesana para grupos',
    openHours: '11:00 – 23:00',
  },
];

export const MOVIE_PLANS: MovieSubscriptionPlan[] = [
  {
    id: 'plan-cine-base',
    name: 'Kronos Cine Mensual',
    monthlyPrice: 4.99,
    resolution: 'Full HD 1080p · 2 pantallas',
    perks: [
      'Acceso ilimitado al catálogo de cine y estrenos sci-fi',
      'Descarga offline directa dentro de la PWA',
      'Sin anuncios ni permanencia',
    ],
  },
  {
    id: 'plan-cine-gaming',
    name: 'Kronos Total Pass',
    monthlyPrice: 9.99,
    resolution: '4K HDR · 4 pantallas + Tienda',
    highlighted: true,
    perks: [
      'Todo el catálogo de cine 4K HDR + estrenos anticipados',
      '20% de descuento automático en shooters, RPGs y juegos de mesa',
      'Reserva prioritaria de puestos PC/PS5 y bebida gratis en tienda',
    ],
  },
];

export const STORE_FOOD_MENU = [
  {
    id: 'food-burger',
    name: 'Smash Burger Operador',
    detail: 'Doble carne madurada, cheddar ahumado y salsa de la casa',
    perk: 'Gratis con tu reserva de prueba 15 min',
    priceInStore: '0,00 € (Promo local)',
  },
  {
    id: 'food-ramen',
    name: 'Ramen Nocturno Miso',
    detail: 'Caldo lento 12h, chashu tostado, huevo marinado y sésamo',
    perk: '50% dto. con código de simulación',
    priceInStore: '4,50 €',
  },
  {
    id: 'food-pack',
    name: 'Pack Café + Croissant + Bebida Fría',
    detail: 'Servicio directo en tu puesto PC, PS5 o mesa de tablero',
    perk: 'Incluido en Kronos Total Pass',
    priceInStore: '0,00 € (Socios)',
  },
];

export const BASE_PROMO_CODES: PromoCodeReward[] = [
  {
    code: 'KRONOS-LOCAL-20',
    title: '20% en tienda física y skins in-game',
    discountLabel: '-20%',
    scope: 'Válido al escanear en tu tienda a 5 min',
    source: 'local-store',
  },
  {
    code: 'COMIDA-GAMER-FREE',
    title: 'Menú Burger o Ramen por probar en tienda',
    discountLabel: '100% Comida',
    scope: 'Canjeable en barra al probar PC / PS5',
    source: 'local-store',
  },
];

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export interface ProximitySummary {
  store: StoreLocation;
  distanceMeters: number;
  walkingMinutes: number;
  isNearbyHighlight: boolean;
}

export function calculateStoreProximity(
  userLat: number,
  userLng: number,
  stores: StoreLocation[] = STORE_LOCATIONS
): ProximitySummary[] {
  return stores
    .map((store) => {
      const km = haversineDistanceKm(userLat, userLng, store.lat, store.lng);
      const distanceMeters = Math.round(km * 1000);
      // Average walking pace ~83 meters/min (5 km/h)
      const walkingMinutes = Math.max(1, Math.round(distanceMeters / 83));
      return {
        store,
        distanceMeters,
        walkingMinutes,
        isNearbyHighlight: walkingMinutes <= 15,
      };
    })
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}
