import type {
  ChatMessageDTO,
  CreateSessionResponse,
  MessageListResponse,
  McpListResponse,
  OpenCodeStatus,
  PromptProfile,
  SessionListResponse,
  SessionSummary,
} from "./contracts";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  const body = (await response.json()) as T & { error?: string };
  if (!response.ok) {
    throw new Error(body.error || "No se pudo completar la solicitud local.");
  }
  return body;
}

export const localApi = {
  status: () => request<OpenCodeStatus>("/api/opencode/status"),
  sessions: () => request<SessionListResponse>("/api/opencode/sessions"),
  mcpServers: () => request<McpListResponse>("/api/opencode/mcp"),
  messages: (sessionID: string) =>
    request<MessageListResponse>(
      `/api/opencode/sessions/${encodeURIComponent(sessionID)}/messages`,
    ),
  createSession: (title?: string) =>
    request<CreateSessionResponse>("/api/opencode/sessions", {
      method: "POST",
      body: JSON.stringify(title ? { title } : {}),
    }),
  deleteSession: (sessionID: string) =>
    request<{ ok: boolean }>(
      `/api/opencode/sessions/${encodeURIComponent(sessionID)}`,
      { method: "DELETE" },
    ),
  prompt: (sessionID: string, text: string, profile?: PromptProfile) =>
    request<{ ok: boolean }>(
      `/api/opencode/sessions/${encodeURIComponent(sessionID)}/prompt`,
      { method: "POST", body: JSON.stringify(profile ? { text, profile } : { text }) },
    ),
  interrupt: (sessionID: string) =>
    request<{ ok: boolean }>(
      `/api/opencode/sessions/${encodeURIComponent(sessionID)}/interrupt`,
      { method: "POST", body: "{}" },
    ),
};

export function toSessionSummary(
  response: CreateSessionResponse,
): SessionSummary {
  return response.session;
}

export type { ChatMessageDTO };
