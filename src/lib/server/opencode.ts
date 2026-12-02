import { OpenCode, type OpenCodeClient, type SessionInfo } from "@opencode/client";
import { Service } from "@opencode/client/service";
import type { SessionSummary } from "@/lib/contracts";

export type OpenCodeConnection = {
  client: OpenCodeClient;
  directory: string;
};

let connectionPromise: Promise<OpenCodeConnection> | undefined;

async function createConnection(): Promise<OpenCodeConnection> {
  const endpoint = await Service.ensure({
    version: (version) => version.startsWith("2."),
  });
  return {
    client: OpenCode.make({
      baseUrl: endpoint.url,
      headers: Service.headers(endpoint),
    }),
    directory: process.env.OPEN_BROWSER_WORKSPACE || process.cwd(),
  };
}

export function getOpenCode(): Promise<OpenCodeConnection> {
  if (!connectionPromise) {
    connectionPromise = createConnection().catch((error) => {
      connectionPromise = undefined;
      throw error;
    });
  }
  return connectionPromise;
}

export function toSessionSummary(session: SessionInfo): SessionSummary {
  return {
    id: session.id,
    title: session.title || "Sesión sin título",
    updatedAt: new Date(session.time.updated).toISOString(),
  };
}

export function publicError(error: unknown, fallback: string) {
  const raw = error instanceof Error ? error.message : fallback;
  return raw
    .replace(/https?:\/\/\S+:[^\s/@]+@[^\s]+/g, "[servicio local protegido]")
    .slice(0, 240);
}

export function errorResponse(error: unknown, fallback: string, status = 500) {
  console.error(`[open-browser] ${fallback}`, error);
  return Response.json({ error: publicError(error, fallback) }, { status });
}
