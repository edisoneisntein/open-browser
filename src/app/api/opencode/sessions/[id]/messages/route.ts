import type { SessionMessageInfo } from "@opencode/client";
import type { ChatMessageDTO } from "@/lib/contracts";
import { errorResponse, getOpenCode } from "@/lib/server/opencode";

function timestamp(value: number | undefined) {
  return value ? new Date(value).toISOString() : null;
}

function toChatMessage(message: SessionMessageInfo): ChatMessageDTO | null {
  if (message.type === "user") {
    return {
      id: message.id,
      role: "user",
      text: message.text,
      timestamp: timestamp(message.time.created),
      streaming: false,
    };
  }
  if (message.type === "assistant") {
    const text = message.content
      .filter((part) => part.type === "text")
      .map((part) => part.text)
      .join("\n\n");
    if (!text && !message.error) return null;
    return {
      id: message.id,
      role: "assistant",
      text: text || "La ejecución terminó con un error. Revisa la actividad para más detalles.",
      timestamp: timestamp(message.time.created),
      streaming: !message.time.completed,
    };
  }
  return null;
}

export async function GET(
  _request: Request,
  context: RouteContext<"/api/opencode/sessions/[id]/messages">,
) {
  try {
    const { id } = await context.params;
    const { client } = await getOpenCode();
    const contextMessages = await client.session.context({ sessionID: id });
    return Response.json({
      messages: contextMessages.map(toChatMessage).filter((message) => message !== null),
    });
  } catch (error) {
    return errorResponse(error, "No se pudieron obtener los mensajes.");
  }
}
