
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

export default {
  fetch: withSupabase(
    { auth: "user" },
    async (_req, ctx) => {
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
          { error: "No tienes permisos para consultar solicitudes." },
          { status: 403 }
        );
      }

      // Consultar las solicitudes pendientes.
      const { data: requests, error: requestsError } =
        await ctx.supabaseAdmin
          .from("invitation_requests")
          .select(
            "id, full_name, email, status, created_at"
          )
          .eq("status", "pending")
          .order("created_at", { ascending: false });

      if (requestsError) {
        console.error(
          "Error consultando solicitudes:",
          requestsError.code
        );

        return Response.json(
          { error: "No fue posible consultar las solicitudes." },
          { status: 500 }
        );
      }

      return Response.json(
        {
          success: true,
          requests: requests ?? [],
          total: requests?.length ?? 0,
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
