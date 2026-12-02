import type { OpenCodeStatus } from "@/lib/contracts";
import { getOpenCode, publicError } from "@/lib/server/opencode";

export async function GET() {
  try {
    const { client, directory } = await getOpenCode();
    const info = await client.server.info();
    const status: OpenCodeStatus = {
      connected: true,
      version: info.version,
      directory,
      error: null,
    };
    return Response.json(status);
  } catch (error) {
    const status: OpenCodeStatus = {
      connected: false,
      version: null,
      directory: null,
      error: publicError(error, "No se pudo conectar con OpenCode local."),
    };
    return Response.json(status, { status: 200 });
  }
}
