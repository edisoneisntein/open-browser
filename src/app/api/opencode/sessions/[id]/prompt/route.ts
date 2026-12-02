import type { PromptInput } from "@/lib/contracts";
import { errorResponse, getOpenCode } from "@/lib/server/opencode";

export async function POST(
  request: Request,
  context: RouteContext<"/api/opencode/sessions/[id]/prompt">,
) {
  try {
    const { id } = await context.params;
    const input = (await request.json()) as PromptInput;
    const text = typeof input.text === "string" ? input.text.trim() : "";
    if (!text) return Response.json({ error: "La instrucción no puede estar vacía." }, { status: 400 });
    if (text.length > 32_000) {
      return Response.json({ error: "La instrucción supera el límite de 32 000 caracteres." }, { status: 413 });
    }
    const { client } = await getOpenCode();
    await client.session.prompt({ sessionID: id, text });
    return Response.json({ ok: true }, { status: 202 });
  } catch (error) {
    return errorResponse(error, "No se pudo enviar la instrucción.");
  }
}
