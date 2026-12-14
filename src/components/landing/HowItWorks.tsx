
import { ArrowDown, ArrowRight, Heart, MessageCircleHeart, Smile } from 'lucide-react';

const steps = [
  {
    number: '01',
    title: 'Reconoce tu ánimo',
    description:
      'Elige entre los estados de ánimo el que mejor representa cómo te sientes hoy. No necesitas explicar nada.',
    icon: Smile,
  },
  {
    number: '02',
    title: 'Recibe tu mensaje',
    description:
      'Encuentra una frase motivacional relacionada con tu estado de ánimo. Un pequeño mensaje puede cambiar tu perspectiva.',
    icon: MessageCircleHeart,
  },
  {
    number: '03',
    title: 'Continúa a tu ritmo',
    description:
      'Descubre otros mensajes cuando lo necesites y vuelve cada día para regalarte un momento.',
    icon: Heart,
  },
];

export function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-white px-6 py-20 sm:px-10 sm:py-28">
      <div className="mx-auto max-w-7xl">
        {/* Encabezado */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-[0.18em] text-[#667B57]">
            Tu momento comienza aquí
          </span>

          <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-[#303B32] sm:text-4xl lg:text-5xl">
            Así de sencillo es comenzar.
          </h2>

          <p className="mt-5 text-base leading-relaxed text-[#69756B] sm:text-lg">
            No necesitas grandes cambios ni mucho tiempo. Solo unos instantes
            para conectar contigo.
          </p>
        </div>

        {/* Pasos */}
        <div className="relative mt-16 grid gap-6 md:grid-cols-3 md:gap-8">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <article
                key={step.number}
                className="relative rounded-3xl border border-[#E6E9E2] bg-[#F7F7F4] p-7 transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-9"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-4xl font-bold text-[#D8E2D3]">
                    {step.number}
                  </span>

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5EDE1] text-[#155B55]">
                    <Icon size={27} strokeWidth={1.8} />
                  </div>
                </div>

                <h3 className="mt-8 font-display text-xl font-bold text-[#303B32] sm:text-2xl">
                  {step.title}
                </h3>

                <p className="mt-4 text-sm leading-relaxed text-[#69756B] sm:text-base">
                  {step.description}
                </p>

                {index < steps.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-5 left-1/2 z-10 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border border-[#E6E9E2] bg-white text-[#667B57] md:-right-5 md:bottom-auto md:left-auto md:top-1/2 md:translate-x-1/2 md:-translate-y-1/2"
                  >
                    <ArrowDown className="md:hidden" size={18} />
                    <ArrowRight className="hidden md:block" size={18} />
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Cierre */}
        <div className="mt-16 rounded-3xl bg-[#155B55] px-7 py-9 text-center sm:px-12 sm:py-12">
          <p className="mx-auto max-w-3xl font-display text-xl font-semibold leading-relaxed text-white sm:text-2xl">
            A veces, dedicarte unos minutos puede ser el comienzo de un día
            diferente.
          </p>

          <p className="mt-4 text-sm text-[#D5E4D7] sm:text-base">
            Tu ánimo importa. Tu momento también.
          </p>
        </div>
      </div>
    </section>
  );
}
