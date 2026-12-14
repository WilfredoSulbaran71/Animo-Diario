
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

// Genera un código hexadecimal de 64 caracteres
// a partir de 32 bytes aleatorios (256 bits).
function generateInvitationCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));

  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

// Calcula el hash SHA-256 del código.
async function hashInvitationCode(code: string): Promise<string> {
  const encoded = new TextEncoder().encode(code);
  const digest = await crypto.subtle.digest("SHA-256", encoded);

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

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

      // Validar el identificador recibido.
      if (
        typeof body !== "object" ||
        body === null ||
        !("request_id" in body) ||
        typeof body.request_id !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          body.request_id
        )
      ) {
        return Response.json(
          { error: "El identificador de la solicitud no es válido." },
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
        console.error("Error verificando administrador:", adminError.code);

        return Response.json(
          { error: "No fue posible verificar los permisos." },
          { status: 500 }
        );
      }

      if (!admin) {
        return Response.json(
          { error: "No tienes permisos para emitir invitaciones." },
          { status: 403 }
        );
      }

      // Consultar la solicitud original.
      const { data: invitationRequest, error: requestError } =
        await ctx.supabaseAdmin
          .from("invitation_requests")
          .select("id, email, status")
          .eq("id", body.request_id)
          .maybeSingle();

      if (requestError) {
        console.error("Error consultando solicitud:", requestError.code);

        return Response.json(
          { error: "No fue posible consultar la solicitud." },
          { status: 500 }
        );
      }

      if (!invitationRequest) {
        return Response.json(
          { error: "La solicitud no existe." },
          { status: 404 }
        );
      }

      if (invitationRequest.status !== "approved") {
        return Response.json(
          { error: "Solo se pueden emitir invitaciones para solicitudes aprobadas." },
          { status: 409 }
        );
      }

      // Generar el código y calcular su hash.
      const invitationCode = generateInvitationCode();
      const codeHash = await hashInvitationCode(invitationCode);

      // Guardar únicamente el hash.
      const { data: invitation, error: insertError } =
        await ctx.supabaseAdmin
          .from("invitations")
          .insert({
            request_id: invitationRequest.id,
            email: invitationRequest.email,
            code_hash: codeHash,
            created_by: adminId,
          })
          .select("id, email, status, expires_at, created_at")
          .single();

      if (insertError) {
        // Los índices únicos impiden duplicados activos.
        if (insertError.code === "23505") {
          return Response.json(
            {
              error: "Ya existe una invitación activa para esta solicitud o correo.",
            },
            { status: 409 }
          );
        }

        console.error("Error creando invitación:", insertError.code);

        return Response.json(
          { error: "No fue posible emitir la invitación." },
          { status: 500 }
        );
      }

      // El código original se devuelve una sola vez.
      // No se almacena en la base de datos.
      return Response.json(
        {
          success: true,
          message: "Invitación emitida correctamente.",
          invitation: {
            id: invitation.id,
            email: invitation.email,
            code: invitationCode,
            status: invitation.status,
            expires_at: invitation.expires_at,
            created_at: invitation.created_at,
          },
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
