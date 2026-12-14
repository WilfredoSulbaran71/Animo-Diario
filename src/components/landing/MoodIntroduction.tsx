
import { MOOD_OPTIONS } from '../../data/moods';
import { MoodCharacter } from '../MoodCharacter';

const moodDescriptions: Record<string, string> = {
  genial: 'Disfruta esa energía y comparte contigo mismo este buen momento.',
  bien: 'Reconoce la tranquilidad de sentirte en equilibrio.',
  aburrido: 'A veces necesitamos una pequeña chispa para cambiar el día.',
  confundido: 'No siempre tenemos todas las respuestas, y está bien.',
  enojado: 'Reconocer lo que sientes también es una forma de cuidarte.',
  triste: 'Date permiso para sentir. No tienes que estar bien todo el tiempo.',
};

export function MoodIntroduction() {
  return (
    <section className="bg-[#F7F7F4] px-6 py-20 sm:px-10 sm:py-28">
      <div className="mx-auto max-w-7xl">
        {/* Encabezado */}
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-[0.18em] text-[#667B57]">
            Todos los días son diferentes
          </span>

          <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-[#303B32] sm:text-4xl lg:text-5xl">
            Un espacio para cada emoción.
          </h2>

          <p className="mt-5 text-base leading-relaxed text-[#69756B] sm:text-lg">
            Hay días llenos de energía, otros más tranquilos y algunos que
            simplemente cuestan un poco más. Todos merecen un espacio.
          </p>
        </div>

        {/* Estados de ánimo */}
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
          {MOOD_OPTIONS.map((mood) => (
            <article
              key={mood.id}
              className="group rounded-3xl border border-[#E6E9E2] bg-white p-4 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-5"
            >
              <div className="mx-auto aspect-square w-full max-w-[150px] overflow-hidden rounded-2xl bg-[#F7F7F4]">
                <MoodCharacter mood={mood} variant="grid" />
              </div>

              <h3 className="mt-4 font-display text-lg font-bold text-[#303B32]">
                {mood.label}
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-[#69756B] sm:text-sm">
                {moodDescriptions[mood.id]}
              </p>
            </article>
          ))}
        </div>

        {/* Mensaje de cierre */}
        <div className="mx-auto mt-14 max-w-2xl text-center">
          <p className="font-display text-xl font-semibold leading-relaxed text-[#155B55] sm:text-2xl">
            No tienes que sentirte de una manera determinada. Puedes empezar
            exactamente desde donde estás.
          </p>
        </div>
      </div>
    </section>
  );
}
