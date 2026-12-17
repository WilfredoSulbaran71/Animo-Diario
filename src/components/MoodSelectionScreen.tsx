import { useEffect, useRef } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { MOOD_OPTIONS } from '../data/moods';
import type { MoodId } from '../types/mood';
import { MoodCharacter } from './MoodCharacter';

interface MoodSelectionScreenProps {
  userName: string;
  selectedMoodId: MoodId | null;
  onSelectMood: (moodId: MoodId) => void;
  onConfirmMood: (moodId?: MoodId) => void;
}

export function MoodSelectionScreen({
  userName,
  selectedMoodId,
  onSelectMood,
  onConfirmMood,
}: MoodSelectionScreenProps) {
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  function handleCardClick(moodId: MoodId) {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }

    onSelectMood(moodId);

    transitionTimerRef.current = window.setTimeout(() => {
      onConfirmMood(moodId);
    }, 180);
  }

  return (
    <section className="screen-enter" aria-labelledby="selection-heading">
      <div className="selection-header">
        <h1 id="selection-heading" className="selection-title">
          ¿Cómo te sientes hoy, {userName}?
        </h1>

        <p className="selection-subtitle">
          Elige el personaje 3D que mejor representa tu ánimo en este momento.
        </p>
      </div>

      <div className="mood-grid" role="group" aria-label="Estados de ánimo">
        {MOOD_OPTIONS.map((mood) => {
          const isSelected = selectedMoodId === mood.id;

          return (
            <button
              key={mood.id}
              type="button"
              onClick={() => handleCardClick(mood.id)}
              aria-pressed={isSelected}
              className={`mood-card mood-card--${mood.id} ${
                isSelected ? 'mood-card--selected' : ''
              }`}
            >
              <MoodCharacter mood={mood} variant="grid" />

              <span className="mood-name">{mood.label}</span>

              <span className="mood-selection-state">
                {isSelected ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Seleccionado</span>
                  </>
                ) : (
                  <span>Elegir</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="selection-footer-mobile">
        <button
          type="button"
          onClick={() => onConfirmMood()}
          disabled={!selectedMoodId}
          className="btn-primary w-full sm:w-auto sm:min-w-[16rem]"
        >
          <span>
            {selectedMoodId ? 'Ver mi motivación' : 'Selecciona un estado'}
          </span>

          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}