import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'subtle';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'primary' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'primary'
            ? 'inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900/90 px-4 py-2.5 text-sm font-semibold text-zinc-100 hover:border-amber-500/70 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        Instalar App PWA
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-[#121419] p-6 text-zinc-100 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Smartphone className="h-5 w-5 text-amber-400" aria-hidden="true" />
                <h3 id="pwa-guide-title" className="font-display text-2xl font-bold tracking-wide">
                  Instalar Kronos Play en tu dispositivo
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Cerrar guía de instalación"
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-zinc-300">
                <li>1. Pulsa el botón <strong>Compartir</strong> en la barra inferior de Safari.</li>
                <li>2. Desliza hacia abajo y selecciona <strong>Añadir a pantalla de inicio</strong>.</li>
                <li>3. Confirma con <strong>Añadir</strong> para abrir Kronos Play sin barra del navegador y con acceso offline.</li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-zinc-300">
                <li>1. En Chrome o Edge, pulsa el icono <strong>Instalar aplicación</strong> en la barra de direcciones (o abre el menú ⋮ &rarr; <em>Guardar y compartir &rarr; Instalar</em>).</li>
                <li>2. En macOS Safari, abre <strong>Archivo &rarr; Añadir al Dock</strong>.</li>
                <li>3. Una vez instalada, tus juegos de mesa, códigos de tienda y películas descargadas quedan disponibles incluso sin conexión.</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full rounded-lg bg-amber-500 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-400 transition-colors cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
