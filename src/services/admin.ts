
import { supabase } from '../lib/supabase';

// ─────────────────────────────────────────────
// Tipos
// ─────────────────────────────────────────────

export type InvitationRequestStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'cancelled';

export interface InvitationRequest {
  id: string;
  full_name: string;
  email: string;
  status: 'pending';
  created_at: string;
}

export type ReviewAction = 'approve' | 'reject';

export interface ReviewedInvitationRequest {
  id: string;
  full_name: string;
  email: string;
  status: InvitationRequestStatus;
  reviewed_at: string;
  reviewed_by: string;
}

export interface IssuedInvitation {
  id: string;
  email: string;
  code: string;
  status: string;
  expires_at: string;
  created_at: string;
}

// Estados de las invitaciones
export type InvitationStatus =
  | 'active'
  | 'used'
  | 'expired'
  | 'revoked';

export interface Invitation {
  id: string;
  email: string;
  status: 'active' | 'used' | 'revoked';
  display_status: InvitationStatus;
  expires_at: string;
  used_at: string | null;
  created_at: string;
  created_by: string | null;
}

// ─────────────────────────────────────────────
// Respuestas de las Edge Functions
// ─────────────────────────────────────────────

interface PendingRequestsResponse {
  success: boolean;
  requests: InvitationRequest[];
  total: number;
}

interface ReviewRequestResponse {
  success: boolean;
  message: string;
  request: ReviewedInvitationRequest;
}

interface IssueInvitationResponse {
  success: boolean;
  message: string;
  invitation: IssuedInvitation;
}

interface InvitationsResponse {
  success: boolean;
  invitations: Invitation[];
  total: number;
}

interface RevokeInvitationResponse {
  success: boolean;
  message: string;
  invitation: Invitation;
}

// ─────────────────────────────────────────────
// Consultar solicitudes pendientes
// ─────────────────────────────────────────────

export async function getPendingInvitationRequests(): Promise<
  InvitationRequest[]
> {
  const { data, error } =
    await supabase.functions.invoke<PendingRequestsResponse>(
      'list-invitation-requests'
    );

  if (error) {
    throw error;
  }

  if (!data?.success || !Array.isArray(data.requests)) {
    throw new Error(
      'La respuesta del servidor no tiene el formato esperado.'
    );
  }

  return data.requests;
}

// ─────────────────────────────────────────────
// Aprobar o rechazar una solicitud
// ─────────────────────────────────────────────

export async function reviewInvitationRequest(
  requestId: string,
  action: ReviewAction
): Promise<ReviewedInvitationRequest> {
  const { data, error } =
    await supabase.functions.invoke<ReviewRequestResponse>(
      'review-invitation-request',
      {
        body: {
          request_id: requestId,
          action,
        },
      }
    );

  if (error) {
    throw error;
  }

  if (!data?.success || !data.request) {
    throw new Error(
      'No fue posible completar la revisión de la solicitud.'
    );
  }

  return data.request;
}

// ─────────────────────────────────────────────
// Emitir una invitación
// ─────────────────────────────────────────────

export async function issueInvitation(
  requestId: string
): Promise<IssuedInvitation> {
  const { data, error } =
    await supabase.functions.invoke<IssueInvitationResponse>(
      'issue-invitation',
      {
        body: {
          request_id: requestId,
        },
      }
    );

  if (error) {
    throw error;
  }

  if (!data?.success || !data.invitation?.code) {
    throw new Error(
      'No fue posible emitir la invitación.'
    );
  }

  return data.invitation;
}

// ─────────────────────────────────────────────
// Consultar todas las invitaciones
// ─────────────────────────────────────────────

export async function getInvitations(): Promise<Invitation[]> {
  const { data, error } =
    await supabase.functions.invoke<InvitationsResponse>(
      'list-invitations'
    );

  if (error) {
    throw error;
  }

  if (!data?.success || !Array.isArray(data.invitations)) {
    throw new Error(
      'No fue posible obtener las invitaciones.'
    );
  }

  return data.invitations;
}

// ─────────────────────────────────────────────
// Revocar una invitación
// ─────────────────────────────────────────────

export async function revokeInvitation(
  invitationId: string
): Promise<Invitation> {
  const { data, error } =
    await supabase.functions.invoke<RevokeInvitationResponse>(
      'revoke-invitation',
      {
        body: {
          invitation_id: invitationId,
        },
      }
    );

  if (error) {
    throw error;
  }

  if (!data?.success || !data.invitation) {
    throw new Error(
      data?.message || 'No fue posible revocar la invitación.'
    );
  }

  return data.invitation;
}
