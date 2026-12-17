
import {
  ArrowLeft,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Ticket,
  Users,
} from 'lucide-react';

import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { RequestsSection } from '../components/admin/RequestsSection';
import { InvitationsSection } from '../components/admin/InvitationsSection';
import { Reveal } from '../components/animation/Reveal';

export function AdminPage() {
  async function handleSignOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Error al cerrar sesión:', error.message);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#303B32]">
      <header className="border-b border-[#E3E7DF] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#155B55] text-white">
              <LayoutDashboard size={22} />
            </div>

            <div>
              <p className="font-display text-lg font-bold">
                Ánimo Diario
              </p>
              <p className="text-xs text-[#69756B]">
                Administración
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-2 rounded-full border border-[#D9DED6] px-4 py-2 text-sm font-semibold transition hover:bg-[#F0F2ED]"
          >
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <Reveal>
        <div className="mb-10">
          <Link
            to="/app"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#667B57] hover:underline"
          >
            <ArrowLeft size={16} />
            Volver a Ánimo Diario
          </Link>

          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#667B57]">
            Área privada
          </p>

          <h1 className="font-display text-3xl font-bold sm:text-4xl">
            Panel administrativo
          </h1>

          <p className="mt-3 max-w-2xl leading-relaxed text-[#69756B]">
            Gestiona las solicitudes de acceso, las invitaciones
            y los usuarios de Ánimo Diario.
          </p>
        </div>

        </Reveal>

        <Reveal delay={0.08}>
        <div className="grid gap-5 md:grid-cols-3">
          <section className="rounded-2xl border border-[#C9D2C5] bg-white p-6">
            <ClipboardList className="mb-5 text-[#667B57]" size={28} />
            <h2 className="font-display text-lg font-bold">
              Solicitudes
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#69756B]">
              Revisa y gestiona las solicitudes de invitación.
            </p>
          </section>

          <section className="rounded-2xl border border-[#E3E7DF] bg-white p-6">
            <Ticket className="mb-5 text-[#667B57]" size={28} />
            <h2 className="font-display text-lg font-bold">
              Invitaciones
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#69756B]">
              Consulta los códigos emitidos y su estado.
            </p>
          </section>

          <section className="rounded-2xl border border-[#E3E7DF] bg-white p-6">
            <Users className="mb-5 text-[#667B57]" size={28} />
            <h2 className="font-display text-lg font-bold">
              Usuarios
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#69756B]">
              Consulta las cuentas registradas en la aplicación.
            </p>
          </section>
        </div>
        </Reveal>

        <Reveal delay={0.12}><RequestsSection /></Reveal>
        <Reveal delay={0.18}><InvitationsSection /></Reveal>
      </main>
    </div>
  );
}
