
import { useState } from 'react';
import { supabase } from '../../lib/supabase';

export function InvitationRequestForm() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage('');
    setSuccess(false);

    const cleanName = fullName.trim().replace(/\s+/g, ' ');
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setMessage('Introduce tu nombre completo.');
      return;
    }

    if (cleanName.length > 100) {
      setMessage('El nombre no puede superar los 100 caracteres.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setMessage('Introduce un correo electrónico válido.');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke(
        'request-invitation',
        {
          body: {
            full_name: cleanName,
            email: cleanEmail,
          },
        }
      );

      if (error) {
        throw error;
      }

      setSuccess(true);
      setMessage(
        typeof data?.message === 'string'
          ? data.message
          : 'Tu solicitud ha sido procesada correctamente.'
      );

      setFullName('');
      setEmail('');
    } catch (error) {
      console.error('Error al solicitar invitación:', error);

      setSuccess(false);
      setMessage(
        'No pudimos procesar tu solicitud. Comprueba tu conexión e inténtalo nuevamente más tarde.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="solicitar-invitacion"
      className="px-6 py-20 sm:px-10"
    >
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-7 shadow-sm sm:p-10">
        <div className="mb-8 text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-[#667B57]">
            Acceso a Ánimo Diario
          </span>

          <h2 className="mt-3 font-display text-3xl font-bold text-[#303B32]">
            Solicita tu invitación
          </h2>

          <p className="mt-4 leading-relaxed text-[#69756B]">
            Nos encantará que formes parte de este espacio.
            Déjanos tus datos y revisaremos tu solicitud.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
          aria-busy={loading}
        >
          <div>
            <label
              htmlFor="invitation-name"
              className="mb-2 block text-sm font-semibold text-[#303B32]"
            >
              Nombre completo
            </label>

            <input
              id="invitation-name"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Escribe tu nombre"
              autoComplete="name"
              minLength={2}
              maxLength={100}
              required
              disabled={loading}
              className="w-full rounded-xl border border-[#D9DED6] bg-[#FAFBF9] px-4 py-3 text-[#303B32] outline-none transition focus:border-[#667B57] focus:ring-2 focus:ring-[#667B57]/15 disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="invitation-email"
              className="mb-2 block text-sm font-semibold text-[#303B32]"
            >
              Correo electrónico
            </label>

            <input
              id="invitation-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="tu@email.com"
              autoComplete="email"
              maxLength={254}
              required
              disabled={loading}
              className="w-full rounded-xl border border-[#D9DED6] bg-[#FAFBF9] px-4 py-3 text-[#303B32] outline-none transition focus:border-[#667B57] focus:ring-2 focus:ring-[#667B57]/15 disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#667B57] px-6 py-4 font-semibold text-white transition hover:bg-[#56694A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#667B57] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Enviando solicitud...' : 'Solicitar invitación'}
          </button>

          {message && (
            <p
              role={success ? 'status' : 'alert'}
              aria-live={success ? 'polite' : 'assertive'}
              className={`rounded-xl p-4 text-sm leading-relaxed ${
                success
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-rose-50 text-rose-800'
              }`}
            >
              {message}
            </p>
          )}
        </form>

        <p className="mt-6 text-center text-xs leading-relaxed text-[#69756B]">
          El envío de la solicitud no garantiza el acceso.
          Todas las solicitudes requieren aprobación.
        </p>
      </div>
    </section>
  );
}
