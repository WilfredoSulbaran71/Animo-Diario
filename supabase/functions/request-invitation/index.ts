
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

const SUCCESS_MESSAGE =
  "Si la solicitud cumple los requisitos, ha quedado registrada. Si ya existe una solicitud pendiente con ese correo, no se creará otra.";

export default {
  fetch: withSupabase(
    { auth: "publishable" },
    async (req, ctx) => {
      if (req.method !== "POST") {
        return Response.json(
          { error: "Método no permitido." },
          { status: 405 }
        );
      }

      const contentType = req.headers.get("content-type") ?? "";

      if (!contentType.includes("application/json")) {
        return Response.json(
          { error: "Se requiere contenido JSON." },
          { status: 415 }
        );
      }

      const bodyText = await req.text();

      if (bodyText.length > 8192) {
        return Response.json(
          { error: "La solicitud es demasiado grande." },
          { status: 413 }
        );
      }

      let body: unknown;

      try {
        body = JSON.parse(bodyText);
      } catch {
        return Response.json(
          { error: "El formato de la solicitud no es válido." },
          { status: 400 }
        );
      }

      if (
        typeof body !== "object" ||
        body === null ||
        !("full_name" in body) ||
        !("email" in body) ||
        typeof body.full_name !== "string" ||
        typeof body.email !== "string"
      ) {
        return Response.json(
          { error: "Debes proporcionar un nombre y un correo válidos." },
          { status: 400 }
        );
      }

      const fullName = body.full_name.trim().replace(/\s+/g, " ");
      const email = body.email.trim().toLowerCase();

      if (fullName.length < 2 || fullName.length > 100) {
        return Response.json(
          { error: "El nombre debe tener entre 2 y 100 caracteres." },
          { status: 400 }
        );
      }

      if (
        email.length < 5 ||
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ) {
        return Response.json(
          { error: "El correo electrónico no es válido." },
          { status: 400 }
        );
      }

      const { error } = await ctx.supabaseAdmin
        .from("invitation_requests")
        .insert({
          full_name: fullName,
          email,
        });

      if (error) {
        if (error.code === "23505") {
          return Response.json({
            success: true,
            message: SUCCESS_MESSAGE,
          });
        }

        console.error(
          "Error registrando solicitud:",
          error.code
        );

        return Response.json(
          { error: "No fue posible registrar la solicitud." },
          { status: 500 }
        );
      }

      return Response.json({
        success: true,
        message: SUCCESS_MESSAGE,
      });
    }
  ),
};
