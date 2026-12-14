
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
          { error: "No tienes permisos para consultar invitaciones." },
          { status: 403 }
        );
      }

      // Consultar las invitaciones sin exponer códigos ni hashes.
      const { data: invitations, error: invitationsError } =
        await ctx.supabaseAdmin
          .from("invitations")
          .select(
            "id, email, status, expires_at, used_at, created_at, created_by"
          )
          .order("created_at", { ascending: false });

      if (invitationsError) {
        console.error(
          "Error consultando invitaciones:",
          invitationsError.code
        );

        return Response.json(
          { error: "No fue posible consultar las invitaciones." },
          { status: 500 }
        );
      }

      // Calcular el estado efectivo sin modificar la base de datos.
      const now = Date.now();

      const result = (invitations ?? []).map((invitation) => {
        const isExpired =
          invitation.status === "active" &&
          new Date(invitation.expires_at).getTime() <= now;

        return {
          ...invitation,
          display_status: isExpired
            ? "expired"
            : invitation.status,
        };
      });

      return Response.json(
        {
          success: true,
          invitations: result,
          total: result.length,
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
