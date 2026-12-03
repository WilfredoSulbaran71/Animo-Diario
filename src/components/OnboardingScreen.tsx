import { FormEvent, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { WelcomeMotif } from './WelcomeMotif';

interface OnboardingScreenProps {
  onComplete: (name: string) => void;
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [nameInput, setNameInput] = useState('');

  const trimmedName = nameInput.trim();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!trimmedName) {
      return;
    }
    onComplete(trimmedName);
  }

  return (
    <section className="welcome-layout screen-enter" aria-labelledby="setup-heading">
      <div className="welcome-card">
        <WelcomeMotif />

        <div className="flex flex-col items-center gap-2">
          <h1 id="setup-heading" className="welcome-question-main">
            ¡Antes de comenzar, queremos saber cómo llamarte!
          </h1>
          <p className="welcome-question-sub">
            Guardaremos tu nombre en este dispositivo para saludarte cada día.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="w-full max-w-sm flex flex-col gap-3 pt-1"
        >
          <label htmlFor="initial-name-input" className="sr-only">
            Escribe tu nombre
          </label>
          <input
            id="initial-name-input"
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Escribe tu nombre"
            maxLength={24}
            autoFocus
            required
            className="name-input text-center"
          />
          <button
            type="submit"
            disabled={!trimmedName}
            className="btn-primary w-full"
          >
            <span>Comenzar</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </section>
  );
}
