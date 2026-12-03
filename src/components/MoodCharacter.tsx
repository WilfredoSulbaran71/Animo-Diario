import { useState } from 'react';
import { MoodOption } from '../types/mood';

interface MoodCharacterProps {
  mood: MoodOption;
  variant?: 'grid' | 'featured';
}

export function MoodCharacter({ mood, variant = 'grid' }: MoodCharacterProps) {
  const [hasError, setHasError] = useState(false);

  const containerClass =
    variant === 'featured' ? 'motivation-character-wrap' : 'mood-pedestal';

  if (hasError) {
    return (
      <div
        className={`${containerClass} ${mood.fallbackColorClass} flex flex-col items-center justify-center p-3`}
        role="img"
        aria-label={mood.imageAlt}
      >
        <span className="font-display font-bold text-lg">{mood.label}</span>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <img
        src={mood.imageSrc}
        alt={mood.imageAlt}
        referrerPolicy="no-referrer"
        loading={variant === 'featured' ? 'eager' : 'lazy'}
        onError={() => setHasError(true)}
        className="w-full h-full object-cover select-none"
      />
    </div>
  );
}
