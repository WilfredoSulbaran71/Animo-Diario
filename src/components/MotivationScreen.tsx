import { useEffect, useRef, useState } from 'react';
import { RefreshCw, Share2 } from 'lucide-react';
import { MoodOption } from '../types/mood';
import { shareQuote } from '../utils/motivation';
import { MoodCharacter } from './MoodCharacter';

interface MotivationScreenProps {
  mood: MoodOption;
  quoteIndex: number;
  onNextQuote: () => void;
  onChooseAnotherMood: () => void;
}

export function MotivationScreen({
  mood,
  quoteIndex,
  onNextQuote,
  onChooseAnotherMood,
}: MotivationScreenProps) {
  const [shareStatus, setShareStatus] = useState<string>('');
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
        statusTimerRef.current = window.setTimeout(() => setShareStatus(''), 2800);
      }
    } finally {
      setIsSharing(false);
    }
  }

  return (
    <section className="motivation-stage screen-enter" aria-labelledby="motivation-quote">
      <div className="motivation-card">
        <MoodCharacter mood={mood} variant="featured" />

        <div className="motivation-kicker">
          <span>Tu dosis de motivación para hoy</span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-[var(--text-primary)]">{mood.label}</span>
        </div>

        <blockquote key={quoteIndex} id="motivation-quote" className="motivation-quote quote-enter">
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
      </div>

      <button
        type="button"
        onClick={onChooseAnotherMood}
        className="btn-text-link"
      >
        Elegir otro estado de ánimo
      </button>
    </section>
  );
}
