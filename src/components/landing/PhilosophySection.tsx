
import { Heart, Flower2 } from 'lucide-react';

export function PhilosophySection() {
  return (
    <section className="relative isolate overflow-hidden bg-[#155B55] px-6 py-24 sm:px-10 sm:py-32">
      {/* Elementos decorativos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-[#8DAF83]/20 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-[#C4D7B5]/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-5xl text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-[#C4D7B5]">
          <Heart size={30} strokeWidth={1.6} />
        </div>

        <span className="mt-8 block text-sm font-bold uppercase tracking-[0.2em] text-[#C4D7B5]">
          Nuestra filosofía
        </span>

        <h2 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
          No necesitas tener un buen día para empezar.
        </h2>

        <p className="mx-auto mt-8 max-w-3xl text-lg leading-relaxed text-[#E1EBDD] sm:text-xl">
          No tienes que estar bien todos los días. No tienes que tener todas
          las respuestas. Solo necesitas darte la oportunidad de empezar
          desde donde estás.
        </p>

        {/* Mensaje de cierre */}
        <div className="mx-auto mt-12 flex max-w-2xl items-center justify-center gap-4">
          <Flower2
            aria-hidden="true"
            className="shrink-0 text-[#C4D7B5]"
            size={27}
            strokeWidth={1.5}
          />

          <p className="text-sm font-medium leading-relaxed text-white/85 sm:text-base">
            Cada emoción merece ser escuchada. Cada día merece una nueva
            oportunidad.
          </p>

          <Flower2
            aria-hidden="true"
            className="shrink-0 text-[#C4D7B5]"
            size={27}
            strokeWidth={1.5}
          />
        </div>

        <div className="mx-auto mt-14 h-px max-w-24 bg-white/25" />

        <p className="mt-7 font-display text-xl font-semibold text-[#C4D7B5] sm:text-2xl">
          Ánimo Diario. Un día a la vez.
        </p>
      </div>
    </section>
  );
}
