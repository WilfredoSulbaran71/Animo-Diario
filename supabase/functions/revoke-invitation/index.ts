
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

export default {
  fetch: withSupabase(
    { auth: "user" },
    async (req, ctx) => {
      // Solo aceptamos POST.
      if (req.method !== "POST") {
        return Response.json(
          { error: "Método no permitido." },
          { status: 405 }
        );
      }

      // Comprobar el tipo de contenido.
      const contentType = req.headers.get("content-type") ?? "";

      if (!contentType.includes("application/json")) {
        return Response.json(
          { error: "Se requiere contenido JSON." },
          { status: 415 }
        );
      }

      // Limitar el tamaño del cuerpo.
      const bodyText = await req.text();

      if (bodyText.length > 4096) {
        return Response.json(
          { error: "La solicitud es demasiado grande." },
          { status: 413 }
        );
      }

      // Analizar el JSON.
      let body: unknown;

      try {
        body = JSON.parse(bodyText);
      } catch {
        return Response.json(
          { error: "El formato de la solicitud no es válido." },
          { status: 400 }
        );
      }

      // Validar el identificador de la invitación.
      if (
        typeof body !== "object" ||
        body === null ||
        !("invitation_id" in body) ||
        typeof body.invitation_id !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          body.invitation_id
        )
      ) {
        return Response.json(
          { error: "El identificador de la invitación no es válido." },
          { status: 400 }
        );
      }

      // Obtener la identidad autenticada.
      const adminId = ctx.userClaims?.id;

      if (!adminId) {
        return Response.json(
          { error: "No se pudo verificar la identidad del usuario." },
          { status: 401 }
        );
      }

      // Verificar que el usuario sea administrador.
      const { data: admin, error: adminError } =
        await ctx.supabaseAdmin
          .from("app_admins")
          .select("user_id")
          .eq("user_id", adminId)
          .maybeSingle();

      if (adminError) {
        console.error(
          "Error verificando administrador:",
          adminError.code
        );

        return Response.json(
          { error: "No fue posible verificar los permisos." },
          { status: 500 }
        );
      }

      if (!admin) {
        return Response.json(
          { error: "No tienes permisos para revocar invitaciones." },
          { status: 403 }
        );
      }

      // Consultar el estado actual de la invitación.
      const { data: invitation, error: invitationError } =
        await ctx.supabaseAdmin
          .from("invitations")
          .select("id, status, expires_at")
          .eq("id", body.invitation_id)
          .maybeSingle();

      if (invitationError) {
        console.error(
          "Error consultando invitación:",
          invitationError.code
        );

        return Response.json(
          { error: "No fue posible consultar la invitación." },
          { status: 500 }
        );
      }

      if (!invitation) {
        return Response.json(
          { error: "La invitación no existe." },
          { status: 404 }
        );
      }

      // Solo se pueden revocar invitaciones activas.
      if (invitation.status !== "active") {
        return Response.json(
          { error: "La invitación ya no está activa y no puede revocarse." },
          { status: 409 }
        );
      }

      const now = new Date().toISOString();

      // Comprobar que la invitación no haya vencido.
      if (new Date(invitation.expires_at).getTime() <= Date.now()) {
        return Response.json(
          { error: "La invitación ha vencido y no puede revocarse." },
          { status: 409 }
        );
      }

      // Actualizar únicamente si sigue activa y vigente.
      const { data: revokedInvitation, error: updateError } =
        await ctx.supabaseAdmin
          .from("invitations")
          .update({ status: "revoked" })
          .eq("id", body.invitation_id)
          .eq("status", "active")
          .gt("expires_at", now)
          .select(
            "id, email, status, expires_at, used_at, created_at, created_by"
          )
          .maybeSingle();

      if (updateError) {
        console.error(
          "Error revocando invitación:",
          updateError.code
        );

        return Response.json(
          { error: "No fue posible revocar la invitación." },
          { status: 500 }
        );
      }

      // Si no se actualizó, el estado pudo cambiar durante la operación.
      if (!revokedInvitation) {
        return Response.json(
          {
            error: "La invitación ya no está activa o ha vencido. Actualiza el listado.",
          },
          { status: 409 }
        );
      }

      // Confirmar la revocación.
      return Response.json(
        {
          success: true,
          message: "Invitación revocada correctamente.",
          invitation: revokedInvitation,
        },
        {
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }
  ),
};
