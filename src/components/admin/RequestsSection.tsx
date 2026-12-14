
import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Mail,
  RefreshCw,
  UserRound,
  X,
  XCircle,
} from 'lucide-react';

import {
  getPendingInvitationRequests,
  issueInvitation,
  reviewInvitationRequest,
  type InvitationRequest,
  type IssuedInvitation,
  type ReviewedInvitationRequest,
} from '../../services/admin';

function formatDate(date: string): string {
  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date));
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Ha ocurrido un error inesperado. Inténtalo nuevamente.';
}

export function RequestsSection() {
  const [requests, setRequests] = useState<InvitationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [processingRequestId, setProcessingRequestId] = useState('');
  const [retryingInvitation, setRetryingInvitation] = useState(false);

  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const [approvedWithoutInvitation, setApprovedWithoutInvitation] =
    useState<ReviewedInvitationRequest | null>(null);

  const [issuedInvitation, setIssuedInvitation] =
    useState<IssuedInvitation | null>(null);

  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  const loadRequests = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError('');

    try {
      const data = await getPendingInvitationRequests();
      setRequests(data);
    } catch (err) {
      console.error('Error cargando solicitudes:', err);

      setError(
        'No fue posible cargar las solicitudes. Comprueba tu conexión e inténtalo nuevamente.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  // Aprobar una solicitud y emitir su invitación.
  async function handleApprove(request: InvitationRequest) {
    const confirmed = window.confirm(
      `¿Deseas aprobar la solicitud de ${request.full_name} y generar su invitación?`
    );

    if (!confirmed) {
      return;
    }

    setProcessingRequestId(request.id);
    setError('');
    setActionMessage('');
    setApprovedWithoutInvitation(null);

    try {
      // Primera operación: aprobar la solicitud.
      const reviewedRequest = await reviewInvitationRequest(
        request.id,
        'approve'
      );

      // La solicitud ya no está pendiente.
      setRequests((current) =>
        current.filter((item) => item.id !== request.id)
      );

      // Segunda operación: emitir la invitación.
      try {
        const invitation = await issueInvitation(request.id);

        setIssuedInvitation(invitation);
        setCopied(false);
        setCopyError('');
        setActionMessage(
          `Solicitud de ${request.full_name} aprobada e invitación emitida.`
        );
      } catch (issueError) {
        console.error('Error emitiendo invitación:', issueError);

        // Conservamos los datos para permitir un reintento.
        setApprovedWithoutInvitation(reviewedRequest);

        setError(
          `La solicitud de ${request.full_name} fue aprobada, pero no se pudo completar la emisión de la invitación. Puedes intentar emitirla nuevamente desde este panel. Detalle: ${getErrorMessage(issueError)}`
        );
      }
    } catch (reviewError) {
      console.error('Error aprobando solicitud:', reviewError);

      setError(
        `No fue posible aprobar la solicitud. ${getErrorMessage(reviewError)}`
      );
    } finally {
      setProcessingRequestId('');
    }
  }

  // Rechazar una solicitud.
  async function handleReject(request: InvitationRequest) {
    const confirmed = window.confirm(
      `¿Estás seguro de que deseas rechazar la solicitud de ${request.full_name}?`
    );

    if (!confirmed) {
      return;
    }

    setProcessingRequestId(request.id);
    setError('');
    setActionMessage('');

    try {
      await reviewInvitationRequest(request.id, 'reject');

      setRequests((current) =>
        current.filter((item) => item.id !== request.id)
      );

      setActionMessage(
        `La solicitud de ${request.full_name} fue rechazada correctamente.`
      );
    } catch (reviewError) {
      console.error('Error rechazando solicitud:', reviewError);

      setError(
        `No fue posible rechazar la solicitud. ${getErrorMessage(reviewError)}`
      );
    } finally {
      setProcessingRequestId('');
    }
  }

  // Reintentar la emisión si la solicitud ya fue aprobada.
  async function handleRetryInvitation() {
    if (!approvedWithoutInvitation) {
      return;
    }

    setRetryingInvitation(true);
    setError('');

    try {
      const invitation = await issueInvitation(
        approvedWithoutInvitation.id
      );

      setIssuedInvitation(invitation);
      setCopied(false);
      setCopyError('');
      setActionMessage('La invitación se emitió correctamente.');
      setApprovedWithoutInvitation(null);
    } catch (issueError) {
      console.error('Error reintentando emisión:', issueError);

      setError(
        `No fue posible emitir la invitación. ${getErrorMessage(issueError)}`
      );
    } finally {
      setRetryingInvitation(false);
    }
  }

  // Copiar el código de invitación.
  async function handleCopyCode() {
    if (!issuedInvitation) {
      return;
    }

    try {
      await navigator.clipboard.writeText(issuedInvitation.code);
      setCopied(true);
      setCopyError('');
    } catch (copyErr) {
      console.error('Error copiando invitación:', copyErr);

      setCopied(false);
      setCopyError(
        'No fue posible copiar automáticamente. Selecciona y copia el código manualmente.'
      );
    }
  }

  return (
    <section className="mt-8 rounded-2xl border border-[#E3E7DF] bg-white p-6 sm:p-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl font-bold">
              Solicitudes pendientes
            </h2>

            {!loading && (
              <span className="rounded-full bg-[#EDF2E9] px-3 py-1 text-xs font-semibold text-[#56694A]">
                {requests.length}
              </span>
            )}
          </div>

          <p className="mt-2 text-sm text-[#69756B]">
            Revisa las solicitudes de acceso recibidas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadRequests(true)}
          disabled={loading || refreshing || Boolean(processingRequestId)}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D9DED6] px-4 py-2 text-sm font-semibold transition hover:bg-[#F0F2ED] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'animate-spin' : ''}
          />
          Actualizar
        </button>
      </div>

      {actionMessage && (
        <div
          role="status"
          className="mb-5 flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
          <p>{actionMessage}</p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-xl bg-rose-50 p-4 text-sm text-rose-800"
        >
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <p className="break-words">{error}</p>
        </div>
      )}

      {approvedWithoutInvitation && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-start gap-3">
            <AlertCircle
              size={21}
              className="mt-0.5 shrink-0 text-amber-700"
            />

            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-amber-900">
                Solicitud aprobada, invitación pendiente
              </h3>

              <p className="mt-2 text-sm text-amber-800">
                {approvedWithoutInvitation.full_name} ·{' '}
                {approvedWithoutInvitation.email}
              </p>

              <p className="mt-2 text-sm text-amber-800">
                La aprobación quedó registrada. Puedes intentar emitir
                la invitación nuevamente.
              </p>

              <button
                type="button"
                onClick={() => void handleRetryInvitation()}
                disabled={retryingInvitation}
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-[#155B55] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#104A45] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={16}
                  className={retryingInvitation ? 'animate-spin' : ''}
                />
                {retryingInvitation
                  ? 'Emitiendo invitación...'
                  : 'Reintentar emisión'}
              </button>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center gap-3 py-12 text-sm text-[#69756B]">
          <RefreshCw size={18} className="animate-spin" />
          Cargando solicitudes...
        </div>
      )}

      {!loading && !error && requests.length === 0 && (
        <div className="rounded-xl bg-[#F7F7F4] px-6 py-12 text-center">
          <ClipboardListIcon />

          <p className="mt-4 font-semibold">
            No hay solicitudes pendientes
          </p>

          <p className="mt-2 text-sm text-[#69756B]">
            Cuando alguien solicite acceso, aparecerá aquí.
          </p>
        </div>
      )}

      {!loading && requests.length > 0 && (
        <div className="space-y-4">
          {requests.map((request) => {
            const isProcessing = processingRequestId === request.id;
            const anotherIsProcessing =
              Boolean(processingRequestId) && !isProcessing;

            return (
              <article
                key={request.id}
                className="rounded-xl border border-[#E3E7DF] p-5 transition hover:border-[#C9D2C5]"
              >
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EDF2E9] text-[#667B57]">
                          <UserRound size={19} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-semibold">
                            {request.full_name}
                          </h3>

                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800">
                            <Clock size={12} />
                            Pendiente
                          </span>
                        </div>
                      </div>

                      <p className="flex items-center gap-2 break-all text-sm text-[#69756B]">
                        <Mail size={15} className="shrink-0" />
                        {request.email}
                      </p>

                      <p className="text-xs text-[#879087]">
                        Recibida: {formatDate(request.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-[#E3E7DF] pt-4 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => void handleReject(request)}
                      disabled={isProcessing || anotherIsProcessing}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isProcessing ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <XCircle size={16} />
                      )}
                      Rechazar
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleApprove(request)}
                      disabled={isProcessing || anotherIsProcessing}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#155B55] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#104A45] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isProcessing ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      {isProcessing
                        ? 'Procesando...'
                        : 'Aprobar y emitir invitación'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {issuedInvitation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="invitation-dialog-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <CheckCircle2 size={26} />
                </div>

                <div>
                  <h2
                    id="invitation-dialog-title"
                    className="font-display text-xl font-bold"
                  >
                    Invitación generada
                  </h2>

                  <p className="mt-1 text-sm text-[#69756B]">
                    La solicitud fue aprobada correctamente.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIssuedInvitation(null)}
                aria-label="Cerrar ventana"
                className="rounded-full p-2 text-[#69756B] transition hover:bg-[#F0F2ED]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 rounded-xl bg-[#F7F7F4] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#69756B]">
                Correo del destinatario
              </p>

              <p className="mt-1 break-all text-sm font-medium">
                {issuedInvitation.email}
              </p>

              <p className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wide text-[#69756B]">
                Código de invitación
              </p>

              <div className="rounded-lg border border-[#D9DED6] bg-white p-3">
                <code className="block break-all text-sm leading-6 text-[#303B32]">
                  {issuedInvitation.code}
                </code>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyCode()}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#155B55] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#104A45]"
              >
                {copied ? <Check size={17} /> : <Copy size={17} />}
                {copied ? 'Código copiado' : 'Copiar código'}
              </button>

              {copyError && (
                <p role="alert" className="mt-2 text-xs text-rose-700">
                  {copyError}
                </p>
              )}
            </div>

            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-semibold text-amber-900">
                Importante
              </p>

              <p className="mt-1 text-sm text-amber-800">
                Este código solo se muestra una vez. Cópialo y guárdalo
                antes de cerrar esta ventana.
              </p>

              <p className="mt-2 text-xs text-amber-800">
                Expira: {formatDate(issuedInvitation.expires_at)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIssuedInvitation(null)}
              className="mt-5 w-full rounded-full border border-[#D9DED6] px-5 py-3 text-sm font-semibold transition hover:bg-[#F0F2ED]"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function ClipboardListIcon() {
  return (
    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EDF2E9] text-[#667B57]">
      <AlertCircle size={23} />
    </div>
  );
}
