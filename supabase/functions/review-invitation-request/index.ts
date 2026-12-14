
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

type ReviewAction = "approve" | "reject";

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

      // Validar el tipo de contenido.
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

      // Validar los datos recibidos.
      if (
        typeof body !== "object" ||
        body === null ||
        !("request_id" in body) ||
        !("action" in body) ||
        typeof body.request_id !== "string" ||
        typeof body.action !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          body.request_id
        ) ||
        !["approve", "reject"].includes(body.action)
      ) {
        return Response.json(
          { error: "Los datos de revisión no son válidos." },
          { status: 400 }
        );
      }

      const requestId = body.request_id;
      const action = body.action as ReviewAction;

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
          { error: "No tienes permisos para revisar solicitudes." },
          { status: 403 }
        );
      }

      // Determinar el nuevo estado.
      const newStatus =
        action === "approve" ? "approved" : "rejected";

      // Actualizar únicamente solicitudes pendientes.
      const { data: reviewedRequest, error: reviewError } =
        await ctx.supabaseAdmin
          .from("invitation_requests")
          .update({
            status: newStatus,
            reviewed_at: new Date().toISOString(),
            reviewed_by: adminId,
          })
          .eq("id", requestId)
          .eq("status", "pending")
          .select("id, full_name, email, status, reviewed_at, reviewed_by")
          .maybeSingle();

      if (reviewError) {
        console.error(
          "Error actualizando solicitud:",
          reviewError.code
        );

        return Response.json(
          { error: "No fue posible actualizar la solicitud." },
          { status: 500 }
        );
      }

      if (!reviewedRequest) {
        return Response.json(
          {
            error:
              "La solicitud no existe o ya fue revisada anteriormente.",
          },
          { status: 409 }
        );
      }

      return Response.json(
        {
          success: true,
          message:
            action === "approve"
              ? "Solicitud aprobada correctamente."
              : "Solicitud rechazada correctamente.",
          request: reviewedRequest,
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
