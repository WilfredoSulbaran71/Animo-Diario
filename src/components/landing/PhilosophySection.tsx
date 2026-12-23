
export function PhilosophySection() {
  return (
    <section className="relative isolate overflow-hidden bg-[#155B55] px-6 py-24 sm:px-10 sm:py-32">
      {/* Imagen atmosférica de fondo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/images/philosophy-sunrise.webp')",
        }}
      />

      {/* Capa verde para mantener la identidad visual */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#155B55]/75 via-[#155B55]/80 to-[#0B5149]/90"
      />

      {/* Profundidad y luz ambiental */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-[#8DAF83]/15 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-[#C4D7B5]/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-5xl text-center">
        <span className="block text-sm font-bold uppercase tracking-[0.2em] text-[#D4E6B9]">
          Nuestra filosofía
        </span>

        <h2 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.18)] sm:text-5xl lg:text-6xl">
          No necesitas tener un buen día para empezar.
        </h2>

        <p className="mx-auto mt-8 max-w-3xl text-lg leading-relaxed text-[#F0F5EB] [text-shadow:0_1px_8px_rgba(0,0,0,0.2)] sm:text-xl">
          No tienes que estar bien todos los días. No tienes que tener todas
          las respuestas. Solo necesitas darte la oportunidad de empezar
          desde donde estás.
        </p>

        {/* Mensaje de cierre */}
        <div className="mx-auto mt-12 max-w-2xl">
          <p className="text-sm font-medium leading-relaxed text-white/95 [text-shadow:0_1px_8px_rgba(0,0,0,0.2)] sm:text-base">
            Cada emoción merece ser escuchada. Cada día merece una nueva
            oportunidad.
          </p>
        </div>

        <div className="mx-auto mt-14 h-px max-w-24 bg-[#D4E6B9]/60" />

        <p className="mt-7 font-display text-xl font-semibold text-[#DCEBBC] [text-shadow:0_1px_8px_rgba(0,0,0,0.2)] sm:text-2xl">
          Ánimo Diario. Un día a la vez.
        </p>
      </div>
    </section>
  );
}
