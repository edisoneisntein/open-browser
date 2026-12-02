import type { WorkspaceEvent } from "@/lib/contracts";
import { getOpenCode } from "@/lib/server/opencode";

const forwardedEvents = new Set([
  "server.connected",
  "session.execution.started",
  "session.execution.succeeded",
  "session.execution.failed",
  "session.execution.interrupted",
  "session.text.delta",
  "session.tool.called",
  "session.tool.success",
  "session.tool.failed",
  "mcp.status.changed",
]);

type EventLike = {
  type: string;
  created?: number;
  data?: {
    sessionID?: string;
    id?: string;
    delta?: string;
    status?: string;
    error?: { message?: string };
  };
};

function normalize(event: EventLike): WorkspaceEvent | null {
  if (!forwardedEvents.has(event.type)) return null;
  return {
    type: event.type,
    timestamp: new Date(event.created ?? Date.now()).toISOString(),
    sessionID: event.data?.sessionID,
    status: event.data?.status ?? event.data?.error?.message?.slice(0, 160),
    text: event.data?.delta?.slice(0, 32_000),
    tool: event.data?.id?.slice(0, 160),
  };
}

export async function GET(request: Request) {
  const { client } = await getOpenCode();
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;
      const send = (event: WorkspaceEvent) => {
        if (!closed) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        }
      };
      const heartbeat = setInterval(() => {
        if (!closed) controller.enqueue(encoder.encode(": keepalive\n\n"));
      }, 15_000);

      controller.enqueue(encoder.encode(": connected\n\n"));
      send({ type: "server.connected", timestamp: new Date().toISOString() });

      const close = () => {
        if (closed) return;
        closed = true;
        clearInterval(heartbeat);
        try {
          controller.close();
        } catch {
          // The request may already have been cancelled by the runtime.
        }
      };
      request.signal.addEventListener("abort", close, { once: true });

      try {
        for await (const event of client.event.subscribe({ signal: request.signal })) {
          if (closed) break;
          const normalized = normalize(event as EventLike);
          if (normalized) send(normalized);
        }
      } catch {
        if (!request.signal.aborted && !closed) {
          send({ type: "stream.error", timestamp: new Date().toISOString() });
        }
      } finally {
        close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
