
import { useEffect, useRef, useState } from 'react';
import { Check, RefreshCw, Share2 } from 'lucide-react';

import type { MoodOption } from '../types/mood';
import { shareQuote } from '../utils/motivation';
import { MoodCharacter } from './MoodCharacter';
import { motion, useReducedMotion } from 'motion/react';

interface MotivationScreenProps {
  mood: MoodOption;
  quoteIndex: number;
  onNextQuote: () => void;
  onChooseAnotherMood: () => void;
  historyEnabled: boolean;
  historyPromptDismissed: boolean;
  preferencesLoading: boolean;
  preferencesSaving: boolean;
  preferenceError: string | null;
  activitySaveError: string | null;
  currentMoodSaved: boolean;
  moodSaving: boolean;
  onSaveMood: () => void;
  onEnableHistory: () => void;
  onDismissHistoryPrompt: () => void;
  onReopenHistoryPrompt: () => void;
  onOpenHistory: () => void;
}

export function MotivationScreen({
  mood,
  quoteIndex,
  onNextQuote,
  onChooseAnotherMood,
  historyEnabled,
  historyPromptDismissed,
  preferencesLoading,
  preferencesSaving,
  preferenceError,
  activitySaveError,
  currentMoodSaved,
  moodSaving,
  onSaveMood,
  onEnableHistory,
  onDismissHistoryPrompt,
  onReopenHistoryPrompt,
  onOpenHistory,
}: MotivationScreenProps) {
  const reduceMotion = useReducedMotion();
  const [shareStatus, setShareStatus] = useState('');
  const [isSharing, setIsSharing] = useState(false);

  const statusTimerRef = useRef<number | null>(null);

  const currentQuote = mood.quotes[quoteIndex] ?? mood.quotes[0];

  useEffect(() => {
    return () => {
      if (statusTimerRef.current !== null) {
        window.clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setShareStatus('');
  }, [quoteIndex, mood.id]);

  async function handleShare() {
    if (isSharing) {
      return;
    }

    setIsSharing(true);

    try {
      const result = await shareQuote(currentQuote, mood.label);

      if (statusTimerRef.current !== null) {
        window.clearTimeout(statusTimerRef.current);
      }

      if (result === 'copied') {
        setShareStatus('Frase copiada al portapapeles');
      } else if (result === 'shared') {
        setShareStatus('Frase compartida');
      } else {
        setShareStatus('');
      }

      if (result === 'copied' || result === 'shared') {
        statusTimerRef.current = window.setTimeout(
          () => setShareStatus(''),
          2800
        );
      }
    } finally {
      setIsSharing(false);
    }
  }

  function renderMoodSaveAction() {
    if (!historyEnabled) {
      return null;
    }

    return (
      <section
        className="mx-auto mt-5 w-full max-w-xl rounded-2xl border border-[#e5e9df] bg-white px-4 py-4 text-left shadow-[0_4px_16px_rgba(70,75,55,0.03)] sm:px-5"
        aria-labelledby="save-mood-title"
      >
        {currentMoodSaved ? (
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#edf4eb] text-[#52715b]">
              <Check className="h-4 w-4" aria-hidden="true" />
            </span>

            <div>
              <h2
                id="save-mood-title"
                className="text-sm font-semibold text-[#354b3c]"
              >
                Estado de ánimo guardado
              </h2>

              <p className="mt-0.5 text-xs leading-relaxed text-[#737b70]">
                Este registro ya forma parte de tu historial.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2
                id="save-mood-title"
                className="text-sm font-semibold text-[#354b3c]"
              >
                ¿Quieres guardar este estado de ánimo?
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-[#737b70]">
                Puedes conservarlo en tu historial personal.
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
              {activitySaveError && (
                <p
                  className="text-xs leading-relaxed text-red-700 sm:max-w-56 sm:text-right"
                  role="alert"
                >
                  {activitySaveError}
                </p>
              )}

              <button
                type="button"
                onClick={onSaveMood}
                disabled={moodSaving}
                className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#cbd9c9] bg-[#f5f8f2] px-4 py-2 text-xs font-semibold text-[#52715b] transition-colors hover:border-[#aebfae] hover:bg-[#edf3e9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#78977b] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {moodSaving ? 'Guardando...' : 'Guardar estado'}
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  function renderHistoryInvitation() {
    if (historyEnabled) {
      return (
        <section
          className="mx-auto mt-4 flex w-full max-w-xl flex-col gap-3 rounded-2xl border border-[#e8ece4] bg-[#f8faf5] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
          aria-labelledby="history-active-title"
        >
          <div className="flex items-start gap-3">
            <span
              className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#78977b]"
              aria-hidden="true"
            />

            <div>
              <h2
                id="history-active-title"
                className="text-sm font-semibold text-[#354b3c]"
              >
                Tu historial está activo
              </h2>

              <p className="mt-0.5 text-xs leading-relaxed text-[#737b70]">
                Consulta los estados de ánimo que has decidido conservar.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex min-h-10 shrink-0 items-center justify-center self-start rounded-full border border-[#dce4d9] bg-white px-4 py-2 text-xs font-semibold text-[#52715b] transition-colors hover:border-[#b8cbb8] hover:bg-[#f4f7f1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#78977b] focus-visible:ring-offset-2 sm:self-center"
          >
            Mi historial
          </button>
        </section>
      );
    }

    if (historyPromptDismissed) {
      return (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={onReopenHistoryPrompt}
            disabled={preferencesLoading || preferencesSaving}
            className="rounded-full px-3 py-2 text-xs font-medium text-[#85877e] underline decoration-[#d7d7ca] decoration-1 underline-offset-4 transition-colors hover:text-[#526c59] disabled:opacity-50"
          >
            ¿Te gustaría guardar tu historial de ánimo?
          </button>
        </div>
      );
    }

    return (
      <section
        className="mx-auto mt-5 w-full max-w-xl overflow-hidden rounded-2xl border border-[#eae7dd] bg-[#fffefa] text-left"
        aria-labelledby="history-invitation-title"
      >
        <div className="p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <span
              className="h-px w-5 bg-[#91a68c]"
              aria-hidden="true"
            />

            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#718a70]">
              Un espacio para ti
            </p>
          </div>

          <h2
            id="history-invitation-title"
            className="mt-3 text-lg font-semibold leading-snug tracking-[-0.025em] text-[#333a32] sm:text-xl"
          >
            Tus emociones también merecen ser recordadas.
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-[#77796f]">
            Si lo deseas, puedes guardar los estados de ánimo que elijas
            y descubrir cómo te has sentido a lo largo del tiempo.
          </p>

          <div className="mt-4 border-t border-[#eeece4] pt-3">
            <p className="text-xs leading-relaxed text-[#858579]">
              <span className="font-semibold text-[#626c5e]">
                Tu privacidad está en tus manos.
              </span>{' '}
              El historial es opcional, solo tú puedes consultar tus
              registros y puedes desactivarlo cuando quieras.
            </p>
          </div>

          {preferencesLoading && (
            <p className="mt-3 text-xs text-[#85877e]" role="status">
              Comprobando tu configuración...
            </p>
          )}

          {preferencesSaving && (
            <p className="mt-3 text-xs text-[#85877e]" role="status">
              Activando tu historial...
            </p>
          )}

          {preferenceError && (
            <p
              className="mt-3 text-xs leading-relaxed text-red-700"
              role="alert"
            >
              {preferenceError}
            </p>
          )}

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onEnableHistory}
              disabled={preferencesLoading || preferencesSaving}
              className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#587b63] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#486b53] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#78977b] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {preferencesSaving
                ? 'Activando mi historial...'
                : 'Activar mi historial'}
            </button>

            <button
              type="button"
              onClick={onDismissHistoryPrompt}
              disabled={preferencesSaving}
              className="inline-flex min-h-10 items-center justify-center rounded-full px-4 py-2 text-xs font-medium text-[#929087] transition-colors hover:text-[#555c50] disabled:opacity-50"
            >
              Ahora no, gracias
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className="motivation-stage screen-enter"
      aria-labelledby="motivation-quote"
    >
      <motion.div
        className="motivation-card"
        initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
        animate={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.82, rotate: -4 }}
          animate={reduceMotion ? undefined : { opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.72, delay: 0.12, type: 'spring', stiffness: 150, damping: 17 }}
        >
          <MoodCharacter mood={mood} variant="featured" />
        </motion.div>

        <div className="motivation-kicker">
          <span>Tu dosis de motivación para hoy</span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-[var(--text-primary)]">
            {mood.label}
          </span>
        </div>

        <blockquote
          key={quoteIndex}
          id="motivation-quote"
          className="motivation-quote quote-enter"
        >
          “{currentQuote}”
        </blockquote>

        <div className="w-full flex flex-col items-center gap-2">
          <div className="motivation-actions">
            <button
              type="button"
              onClick={onNextQuote}
              className="btn-primary w-full sm:w-auto"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Otra frase</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              disabled={isSharing}
              className="btn-secondary w-full sm:w-auto"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>{isSharing ? 'Compartiendo...' : 'Compartir'}</span>
            </button>
          </div>

          <p className="share-feedback" role="status" aria-live="polite">
            {shareStatus}
          </p>
        </div>

        <p className="motivation-farewell">{mood.farewell}</p>
      </motion.div>

      <button
        type="button"
        onClick={onChooseAnotherMood}
        className="mx-auto mt-4 inline-flex min-h-10 items-center justify-center rounded-full border border-[#dce4d9] bg-[#f8faf5] px-5 py-2 text-xs font-semibold text-[#52715b] transition-colors hover:border-[#b8cbb8] hover:bg-[#f0f5ed] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#78977b] focus-visible:ring-offset-2"
      >
        Elegir otro estado de ánimo
      </button>

      {renderMoodSaveAction()}

      {renderHistoryInvitation()}
    </section>
  );
}
