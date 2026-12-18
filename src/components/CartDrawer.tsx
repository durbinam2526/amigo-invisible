import React, { useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { CatalogItem, PromoCodeReward } from '../data/catalog';

export interface CartEntry {
  item: CatalogItem;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartEntry[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  promoCodes: PromoCodeReward[];
  hasTotalPass: boolean;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  promoCodes,
  hasTotalPass,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<string | null>(null);

  if (!open) return null;

  const subtotal = items.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0
  );

  let discountRate = hasTotalPass ? 0.2 : 0;
  if (appliedCode === 'SIM15-VANGUARD-25') discountRate = Math.max(discountRate, 0.25);
  else if (appliedCode === 'KRONOS-LOCAL-20') discountRate = Math.max(discountRate, 0.2);

  const discountAmount = subtotal * discountRate;
  const total = Math.max(0, subtotal - discountAmount);

  const handleApplyPromo = () => {
    const clean = promoInput.trim().toUpperCase();
    const valid = promoCodes.some((p) => p.code === clean);
    if (!valid) {
      setPromoError('Código no encontrado en tus promociones activas.');
      return;
    }
    setPromoError('');
    setAppliedCode(clean);
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.includes('@')) return;
    const orderNum = `KRN-${Math.floor(10000 + Math.random() * 89999)}`;
    setConfirmedOrder(orderNum);
    onClearCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-zinc-800 bg-[#121419] text-zinc-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-amber-400" aria-hidden="true" />
            <h2 id="cart-drawer-title" className="font-display text-2xl font-bold">
              Tu Cesta
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar cesta"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {confirmedOrder ? (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-5">
              <CheckCircle2 className="h-7 w-7 text-emerald-400" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-semibold text-emerald-200">
                Pedido {confirmedOrder} confirmado
              </h3>
              <p className="mt-1.5 text-sm text-emerald-300/90">
                Hemos enviado las claves digitales y el pase de recogida en tienda a {customerEmail}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onClose();
                }}
                className="mt-5 w-full rounded-lg bg-amber-500 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-400 cursor-pointer"
              >
                Volver al catálogo
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="mx-auto h-9 w-9 text-zinc-600" aria-hidden="true" />
              <p className="mt-3 text-sm text-zinc-400">
                Tu cesta está vacía. Añade shooters, RPGs, juegos de mesa o reclama copias gratuitas.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map(({ item, quantity }) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-[#0B0C0F] p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-100">
                      {item.title}
                    </p>
                    <p className="text-xs text-zinc-400">
                      {item.genreLabel} ·{' '}
                      <span className="font-mono-tabular text-amber-400">
                        {item.price === 0
                          ? 'Gratis'
                          : `${item.price.toFixed(2).replace('.', ',')} €`}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, -1)}
                      aria-label={`Reducir cantidad de ${item.title}`}
                      className="rounded border border-zinc-700 p-1 text-zinc-300 hover:border-amber-500 cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="font-mono-tabular w-5 text-center text-xs">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, 1)}
                      aria-label={`Aumentar cantidad de ${item.title}`}
                      className="rounded border border-zinc-700 p-1 text-zinc-300 hover:border-amber-500 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Eliminar ${item.title}`}
                      className="rounded p-1 text-zinc-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Promo Code Input */}
              <div className="border-t border-zinc-800 pt-4">
                <label htmlFor="cart-promo-input" className="block text-xs text-zinc-400">
                  Código promocional o de tienda
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="cart-promo-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="KRONOS-LOCAL-20"
                    className="flex-1 rounded-lg border border-zinc-800 bg-[#0B0C0F] px-3 py-2 text-xs font-mono-tabular uppercase text-zinc-100 focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="rounded-lg border border-zinc-700 px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-amber-500 cursor-pointer"
                  >
                    Aplicar
                  </button>
                </div>
                {promoError && <p className="mt-1 text-xs text-rose-400">{promoError}</p>}
                {appliedCode && (
                  <p className="mt-1 text-xs text-emerald-400">
                    Código {appliedCode} aplicado.
                  </p>
                )}
              </div>

              {/* Totals + Checkout Form */}
              <form onSubmit={handleCheckout} className="space-y-3 border-t border-zinc-800 pt-4">
                <div className="space-y-1.5 font-mono-tabular text-xs">
                  <div className="flex justify-between text-zinc-400">
                    <span>Subtotal</span>
                    <span>{subtotal.toFixed(2).replace('.', ',')} €</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Descuento ({Math.round(discountRate * 100)}%)</span>
                      <span>-{discountAmount.toFixed(2).replace('.', ',')} €</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold text-zinc-50 pt-1">
                    <span>Total</span>
                    <span>{total.toFixed(2).replace('.', ',')} €</span>
                  </div>
                </div>

                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Tu nombre"
                  aria-label="Tu nombre"
                  className="w-full rounded-lg border border-zinc-800 bg-[#0B0C0F] px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  aria-label="Tu correo electrónico"
                  className="w-full rounded-lg border border-zinc-800 bg-[#0B0C0F] px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-amber-500 py-3 text-sm font-bold text-zinc-950 hover:bg-amber-400 transition-colors cursor-pointer"
                >
                  Confirmar pedido
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
