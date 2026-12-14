
import { ArrowRight } from 'lucide-react';

interface InvitationCTAProps {
  onRequestInvitation: () => void;
}

export function InvitationCTA({
  onRequestInvitation,
}: InvitationCTAProps) {
  return (
    <section className="bg-[#F7F7F4] px-6 py-20 sm:px-10 sm:py-28">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-[#E7EEE3] px-7 py-14 text-center sm:px-14 sm:py-20">
        <span className="text-sm font-bold uppercase tracking-[0.18em] text-[#667B57]">
          Tu momento puede comenzar hoy
        </span>

        <h2 className="mx-auto mt-5 max-w-3xl font-display text-3xl font-bold leading-tight text-[#303B32] sm:text-4xl lg:text-5xl">
          Regálate un momento para conectar contigo.
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#69756B] sm:text-lg">
          No importa cómo haya comenzado tu día. En Ánimo Diario encontrarás
          un espacio para reconocer lo que sientes y continuar a tu ritmo.
        </p>

        <button
          type="button"
          onClick={onRequestInvitation}
          className="mt-9 inline-flex items-center justify-center gap-3 rounded-full bg-[#155B55] px-8 py-4 font-semibold text-white shadow-lg shadow-[#155B55]/15 transition hover:-translate-y-0.5 hover:bg-[#104A45] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#155B55]"
        >
          Solicitar una invitación
          <ArrowRight size={19} />
        </button>

        <p className="mt-5 text-xs leading-relaxed text-[#69756B]">
          El acceso está sujeto a la aprobación de cada solicitud.
        </p>
      </div>
    </section>
  );
}
