
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Pencil } from 'lucide-react';
import { WelcomeMotif } from './WelcomeMotif';

interface WelcomeScreenProps {
  userName: string;
  onUpdateName: (name: string) => void;
  onContinue: () => void;
}

export function WelcomeScreen({
  userName,
  onUpdateName,
  onContinue,
}: WelcomeScreenProps) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(userName);

  useEffect(() => {
    setDraftName(userName);
  }, [userName]);

  function handleNameSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleaned = draftName.trim();

    if (cleaned) {
      onUpdateName(cleaned);
    }

    setIsEditingName(false);
  }

  function handleStartEdit() {
    setDraftName(userName);
    setIsEditingName(true);
  }

  return (
    <section
      className="welcome-layout"
      aria-labelledby="welcome-heading"
    >
      <div className="welcome-card">
        <WelcomeMotif />

        {/* Saludo */}
        <div className="welcome-content welcome-content-top">
          <h1 id="welcome-heading" className="welcome-greeting">
            ¡Hola, {userName}!
          </h1>

          {isEditingName ? (
            <form onSubmit={handleNameSubmit} className="name-edit-form">
              <label htmlFor="user-name-input" className="sr-only">
                Tu nombre
              </label>

              <input
                id="user-name-input"
                type="text"
                value={draftName}
                onChange={(event) => setDraftName(event.target.value)}
                placeholder="Escribe tu nombre"
                maxLength={24}
                autoFocus
                className="name-input"
              />

              <button type="submit" className="btn-secondary">
                Guardar
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={handleStartEdit}
              className="name-edit-trigger"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cambiar nombre</span>
            </button>
          )}
        </div>

        {/* Preguntas */}
        <div className="welcome-content welcome-content-middle">
          <p className="welcome-question-main">
            ¿Qué tal te va?
          </p>

          <p className="welcome-question-sub">
            ¿Cómo está tu ánimo hoy?
          </p>
        </div>

        {/* Acción principal */}
        <div className="welcome-content welcome-content-bottom">
          <button
            type="button"
            onClick={onContinue}
            className="btn-primary w-full sm:w-auto"
          >
            <span>Elegir mi estado</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
