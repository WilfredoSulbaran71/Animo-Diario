
import { MOOD_OPTIONS } from '../../data/moods';
import { MoodCharacter } from '../MoodCharacter';
import { motion, useReducedMotion } from 'motion/react';

interface HeroSectionProps {
  onDiscoverInvitation: () => void;
  onLogin: () => void;
}

export function HeroSection({
  onDiscoverInvitation,
  onLogin,
}: HeroSectionProps) {
  const reduceMotion = useReducedMotion();
  const featuredMoods = MOOD_OPTIONS.filter((mood) =>
    ['genial', 'bien', 'triste'].includes(mood.id)
  );

  return (
    <section className="relative isolate overflow-hidden bg-[#155B55] px-6 pb-28 pt-6 sm:px-10 sm:pt-8 lg:pb-32">
      {/* Elementos decorativos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#667B57]/30 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-[#80A18A]/20 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Encabezado */}
        <header className="flex items-center justify-between border-b border-white/15 pb-6">
          <a
            href="/"
            aria-label="Ánimo Diario - Inicio"
            className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl"
          >
            Ánimo<span className="text-[#C4D7B5]">Diario.</span>
          </a>

          <button
            type="button"
            onClick={onLogin}
            className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Iniciar sesión
          </button>
        </header>

        {/* Contenido principal */}
        <div className="grid items-center gap-14 pt-16 sm:pt-20 lg:grid-cols-2 lg:gap-16 lg:pt-24">
          {/* Texto */}
          <motion.div
            className="max-w-2xl"
            initial={reduceMotion ? false : { opacity: 0, y: 34 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-[#E1EBDD]">
              <span className="h-2 w-2 rounded-full bg-[#C4D7B5]" />
              Un espacio para conectar contigo
            </span>

            <h1 className="mt-7 font-display text-5xl font-bold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Cada día tiene su propio ánimo.
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-relaxed text-[#E1EBDD] sm:text-xl">
              Encuentra una razón para seguir adelante, tal como te sientes hoy.
            </p>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/75">
              Reconoce tus emociones, elige cómo te sientes y recibe un mensaje
              pensado para acompañar tu día.
            </p>

            {/* Acciones */}
            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <button
                type="button"
                onClick={onDiscoverInvitation}
                className="rounded-full bg-[#C4D7B5] px-8 py-4 font-semibold text-[#244C42] shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Descubrir Ánimo Diario
                <span aria-hidden="true" className="ml-2">→</span>
              </button>

              <button
                type="button"
                onClick={onLogin}
                className="rounded-full border border-white/30 px-8 py-4 font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Ya tengo una cuenta
              </button>
            </div>

            <p className="mt-6 text-sm text-white/60">
              Un momento para ti. A tu ritmo, cada día.
            </p>
          </motion.div>

          {/* Personajes */}
          <motion.div
            className="relative mx-auto w-full max-w-lg"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.92, y: 24 }}
            animate={reduceMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              aria-hidden="true"
              animate={reduceMotion ? undefined : { scale: [1, 1.08, 1], opacity: [0.55, 0.85, 0.55] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#A6C3A2]/20 blur-2xl sm:h-96 sm:w-96"
            />

            <div className="relative grid grid-cols-3 items-center gap-3 sm:gap-5">
              {featuredMoods.map((mood, index) => (
                <motion.div
                  key={mood.id}
                  animate={reduceMotion ? undefined : { y: index === 1 ? [0, -9, 0] : [0, 8, 0] }}
                  transition={{ duration: 5 + index, repeat: Infinity, ease: "easeInOut", delay: index * 0.25 }}
                  className={`flex flex-col items-center ${
                    index === 1 ? '-translate-y-8 sm:-translate-y-12' : 'translate-y-5'
                  }`}
                >
                  <div className="w-full rounded-[1.5rem] border border-white/20 bg-white/10 p-2 shadow-xl shadow-black/10 backdrop-blur-sm sm:rounded-[2rem] sm:p-3">
                    <div className="aspect-square overflow-hidden rounded-[1.1rem] bg-white sm:rounded-[1.5rem]">
                      <MoodCharacter mood={mood} variant="grid" />
                    </div>
                  </div>

                  <span className="mt-4 rounded-full border border-white/20 bg-[#104A45]/70 px-3 py-1.5 text-xs font-semibold text-white sm:px-4 sm:text-sm">
                    {mood.label}
                  </span>
                </motion.div>
              ))}
            </div>

            <div className="relative mx-auto mt-14 w-fit rounded-full border border-white/15 bg-white/10 px-5 py-3 text-center backdrop-blur-sm">
              <p className="text-sm font-medium text-[#E1EBDD]">
                Todos los estados de ánimo tienen su lugar.
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Transición curva hacia la siguiente sección */}
      <div
        aria-hidden="true"
        className="absolute -bottom-1 left-[-5%] h-16 w-[110%] rounded-t-[50%] bg-[#F7F7F4] sm:h-24"
      />
    </section>
  );
}
