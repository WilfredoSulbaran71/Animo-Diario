
import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  LoaderCircle,
  Mail,
  RefreshCw,
  Ticket,
  XCircle,
} from 'lucide-react';

import {
  getInvitations,
  revokeInvitation,
  type Invitation,
  type InvitationStatus,
} from '../../services/admin';

// ─────────────────────────────────────────────
// Utilidades
// ─────────────────────────────────────────────

function formatDate(date: string | null): string {
  if (!date) {
    return 'No disponible';
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Fecha no válida';
  }

  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsedDate);
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Ha ocurrido un error inesperado. Inténtalo nuevamente.';
}

function getStatusLabel(status: InvitationStatus): string {
  const labels: Record<InvitationStatus, string> = {
    active: 'Activa',
    used: 'Utilizada',
    expired: 'Vencida',
    revoked: 'Revocada',
  };

  return labels[status];
}

function getStatusStyles(status: InvitationStatus): string {
  const styles: Record<InvitationStatus, string> = {
    active: 'bg-emerald-50 text-emerald-800',
    used: 'bg-blue-50 text-blue-800',
    expired: 'bg-amber-50 text-amber-800',
    revoked: 'bg-rose-50 text-rose-800',
  };

  return styles[status];
}

function getStatusIcon(status: InvitationStatus) {
  const icons = {
    active: CheckCircle2,
    used: CheckCircle2,
    expired: Clock,
    revoked: XCircle,
  };

  return icons[status];
}

// ─────────────────────────────────────────────
// Componente
// ─────────────────────────────────────────────

export function InvitationsSection() {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const loadInvitations = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError('');

    try {
      const data = await getInvitations();
      setInvitations(data);
    } catch (err) {
      console.error('Error cargando invitaciones:', err);

      setError(
        'No fue posible cargar las invitaciones. Comprueba tu conexión e inténtalo nuevamente.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadInvitations();
  }, [loadInvitations]);

  // Revocar una invitación.
  async function handleRevokeInvitation(invitation: Invitation) {
    const confirmed = window.confirm(
      `¿Estás seguro de que deseas revocar la invitación de ${invitation.email}?\n\nEsta acción impedirá que se utilice este código de invitación. No se puede deshacer.`
    );

    if (!confirmed) {
      return;
    }

    setRevokingId(invitation.id);
    setError('');
    setSuccess('');

    try {
      await revokeInvitation(invitation.id);

      setSuccess(
        `La invitación de ${invitation.email} fue revocada correctamente.`
      );

      await loadInvitations(true);
    } catch (err) {
      console.error('Error revocando invitación:', err);

      setError(getErrorMessage(err));

      // Actualizar el listado para reflejar el estado real.
      await loadInvitations(true);
    } finally {
      setRevokingId(null);
    }
  }

  // Contar invitaciones por estado.
  const activeCount = invitations.filter(
    (item) => item.display_status === 'active'
  ).length;

  const usedCount = invitations.filter(
    (item) => item.display_status === 'used'
  ).length;

  const expiredCount = invitations.filter(
    (item) => item.display_status === 'expired'
  ).length;

  const revokedCount = invitations.filter(
    (item) => item.display_status === 'revoked'
  ).length;

  return (
    <section className="mt-8 rounded-2xl border border-[#E3E7DF] bg-white p-6 sm:p-8">
      {/* Encabezado */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl font-bold">
              Gestión de invitaciones
            </h2>

            {!loading && (
              <span className="rounded-full bg-[#EDF2E9] px-3 py-1 text-xs font-semibold text-[#56694A]">
                {invitations.length}
              </span>
            )}
          </div>

          <p className="mt-2 text-sm text-[#69756B]">
            Consulta las invitaciones emitidas y su estado actual.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadInvitations(true)}
          disabled={loading || refreshing || revokingId !== null}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D9DED6] px-4 py-2 text-sm font-semibold transition hover:bg-[#F0F2ED] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'animate-spin' : ''}
          />
          Actualizar
        </button>
      </div>

      {/* Resumen de estados */}
      {!loading && !error && invitations.length > 0 && (
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-emerald-50 p-4">
            <p className="text-xs font-medium text-emerald-800">
              Activas
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-900">
              {activeCount}
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 p-4">
            <p className="text-xs font-medium text-blue-800">
              Utilizadas
            </p>
            <p className="mt-1 text-2xl font-bold text-blue-900">
              {usedCount}
            </p>
          </div>

          <div className="rounded-xl bg-amber-50 p-4">
            <p className="text-xs font-medium text-amber-800">
              Vencidas
            </p>
            <p className="mt-1 text-2xl font-bold text-amber-900">
              {expiredCount}
            </p>
          </div>

          <div className="rounded-xl bg-rose-50 p-4">
            <p className="text-xs font-medium text-rose-800">
              Revocadas
            </p>
            <p className="mt-1 text-2xl font-bold text-rose-900">
              {revokedCount}
            </p>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-xl bg-rose-50 p-4 text-sm text-rose-800"
        >
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <p className="break-words">{error}</p>
        </div>
      )}

      {/* Éxito */}
      {success && (
        <div
          role="status"
          className="mb-5 flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
          <p className="break-words">{success}</p>
        </div>
      )}

      {/* Carga */}
      {loading && (
        <div className="flex items-center justify-center gap-3 py-12 text-sm text-[#69756B]">
          <RefreshCw size={18} className="animate-spin" />
          Cargando invitaciones...
        </div>
      )}

      {/* Sin resultados */}
      {!loading && !error && invitations.length === 0 && (
        <div className="rounded-xl bg-[#F7F7F4] px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EDF2E9] text-[#667B57]">
            <Ticket size={23} />
          </div>

          <p className="mt-4 font-semibold">
            Todavía no hay invitaciones
          </p>

          <p className="mt-2 text-sm text-[#69756B]">
            Las invitaciones emitidas aparecerán aquí.
          </p>
        </div>
      )}

      {/* Listado */}
      {!loading && !error && invitations.length > 0 && (
        <div className="space-y-4">
          {invitations.map((invitation) => {
            const status = invitation.display_status;
            const StatusIcon = getStatusIcon(status);
            const isRevoking = revokingId === invitation.id;

            return (
              <article
                key={invitation.id}
                className="rounded-xl border border-[#E3E7DF] p-5 transition hover:border-[#C9D2C5]"
              >
                <div className="flex flex-col gap-4">
                  {/* Correo y estado */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EDF2E9] text-[#667B57]">
                        <Mail size={19} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="break-all font-semibold">
                          {invitation.email}
                        </h3>

                        <p className="mt-1 text-xs text-[#879087]">
                          ID: {invitation.id}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyles(status)}`}
                    >
                      <StatusIcon size={14} />
                      {getStatusLabel(status)}
                    </span>
                  </div>

                  {/* Fechas */}
                  <div className="grid gap-4 border-t border-[#E3E7DF] pt-4 sm:grid-cols-3">
                    <div>
                      <p className="text-xs font-medium text-[#879087]">
                        Emitida
                      </p>

                      <p className="mt-1 text-sm font-medium">
                        {formatDate(invitation.created_at)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-[#879087]">
                        Fecha de expiración
                      </p>

                      <p className="mt-1 text-sm font-medium">
                        {formatDate(invitation.expires_at)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-[#879087]">
                        Fecha de utilización
                      </p>

                      <p className="mt-1 text-sm font-medium">
                        {formatDate(invitation.used_at)}
                      </p>
                    </div>
                  </div>

                  {/* Acción de revocación */}
                  {status === 'active' && (
                    <div className="flex justify-end border-t border-[#E3E7DF] pt-4">
                      <button
                        type="button"
                        onClick={() =>
                          void handleRevokeInvitation(invitation)
                        }
                        disabled={revokingId !== null}
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isRevoking ? (
                          <>
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                            Revocando...
                          </>
                        ) : (
                          <>
                            <XCircle size={16} />
                            Revocar invitación
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
