import type { CreateSessionInput } from "@/lib/contracts";
import { errorResponse, getOpenCode, toSessionSummary } from "@/lib/server/opencode";

export async function GET() {
  try {
    const { client, directory } = await getOpenCode();
    const response = await client.session.list({
      directory,
      limit: 50,
      order: "desc",
      parentID: null,
    });
    return Response.json({ sessions: response.data.map(toSessionSummary) });
  } catch (error) {
    return errorResponse(error, "No se pudieron obtener las sesiones.");
  }
}

export async function POST(request: Request) {
  try {
    const input = (await request.json().catch(() => ({}))) as CreateSessionInput;
    const title = typeof input.title === "string" ? input.title.trim().slice(0, 160) : undefined;
    const { client, directory } = await getOpenCode();
    const session = await client.session.create({
      location: { directory },
      title: title || undefined,
    });
    return Response.json({ session: toSessionSummary(session) }, { status: 201 });
  } catch (error) {
    return errorResponse(error, "No se pudo crear la sesión.");
  }
}
