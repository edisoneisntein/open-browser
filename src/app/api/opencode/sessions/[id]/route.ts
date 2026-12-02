import { errorResponse, getOpenCode } from "@/lib/server/opencode";

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/opencode/sessions/[id]">,
) {
  try {
    const { id } = await context.params;
    if (!id) return Response.json({ error: "Falta el ID de la sesión." }, { status: 400 });

    const { client } = await getOpenCode();
    await client.session.remove({ sessionID: id });
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error, "No se pudo cerrar la sesión.");
  }
}
