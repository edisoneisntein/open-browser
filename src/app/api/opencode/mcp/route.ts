import { errorResponse, getOpenCode } from "@/lib/server/opencode";

export async function GET() {
  try {
    const { client, directory } = await getOpenCode();
    const response = await client.mcp.list({ location: { directory } });
    return Response.json({
      servers: response.data.map((server) => ({
        name: server.name,
        status: server.status.status,
        error: server.status.status === "failed" || server.status.status === "needs_auth"
          ? server.status.error.slice(0, 240)
          : null,
      })),
    });
  } catch (error) {
    return errorResponse(error, "No se pudo comprobar el estado de MCP.");
  }
}
