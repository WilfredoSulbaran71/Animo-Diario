import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (showIOSGuide) {
      wasOpenRef.current = true;
      closeBtnRef.current?.focus();

      function handleKeyDown(event: KeyboardEvent) {
        if (event.key === 'Escape') {
          setShowIOSGuide(false);
        }
      }

      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus();
    }
  }, [showIOSGuide]);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="pwa-install-btn"
        aria-label="Instalar aplicación"
      >
        <span className="pwa-install-btn-visual">
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Instalar</span>
        </span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="pwa-install-btn"
          aria-label="Cómo instalar en iOS"
          aria-haspopup="dialog"
          aria-expanded={showIOSGuide}
        >
          <span className="pwa-install-btn-visual">
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Instalar</span>
          </span>
        </button>

        {showIOSGuide && (
          <div
            className="pwa-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            aria-describedby="ios-install-desc"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="pwa-modal-card"
              onClick={(event) => event.stopPropagation()}
            >
              <h2
                id="ios-install-title"
                className="font-display text-lg font-bold text-[var(--text-primary)]"
              >
                Instalar Ánimo Diario
              </h2>
              <p
                id="ios-install-desc"
                className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]"
              >
                1. Toca el botón <strong>Compartir</strong> en la barra de Safari.
                <br />
                2. Desliza y selecciona <strong>Añadir a pantalla de inicio</strong>.
              </p>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="btn-secondary w-full mt-4"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
