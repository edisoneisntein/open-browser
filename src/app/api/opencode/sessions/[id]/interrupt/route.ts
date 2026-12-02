import { errorResponse, getOpenCode } from "@/lib/server/opencode";

export async function POST(
  _request: Request,
  context: RouteContext<"/api/opencode/sessions/[id]/interrupt">,
) {
  try {
    const { id } = await context.params;
    const { client } = await getOpenCode();
    await client.session.interrupt({ sessionID: id, resume: false });
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error, "No se pudo interrumpir la ejecución.");
  }
}
