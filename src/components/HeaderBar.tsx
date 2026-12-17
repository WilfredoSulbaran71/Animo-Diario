import { ArrowLeft, LogOut } from 'lucide-react';
import type { ScreenStep } from '../types/mood';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderBarProps {
  currentStep: ScreenStep;
  onBack?: () => void;
  onSignOut?: () => void;
}

const STEP_LABELS: Record<ScreenStep, string> = {
  setup: 'Configuración inicial',
  welcome: '1 / 3 · Bienvenida',
  selection: '2 / 3 · Estado de ánimo',
  motivation: '3 / 3 · Motivación',
  history: 'Mi historial',
};

export function HeaderBar({
  currentStep,
  onBack,
  onSignOut,
}: HeaderBarProps) {
  return (
    <header className="app-header">
      <div className="app-header-inner">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="header-back-btn"
            aria-label="Volver a la pantalla anterior"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Volver</span>
          </button>
        ) : (
          <span className="brand-mark">Ánimo Diario</span>
        )}

        <div className="flex items-center gap-3 shrink-0">
          <span className="header-step-meta">
            {STEP_LABELS[currentStep]}
          </span>

          <PWAInstallButton />

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="header-back-btn"
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Cerrar sesión</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}