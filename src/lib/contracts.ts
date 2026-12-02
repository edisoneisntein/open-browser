export type OpenCodeStatus = {
  connected: boolean;
  version: string | null;
  directory: string | null;
  error: string | null;
};

export type SessionSummary = {
  id: string;
  title: string;
  updatedAt: string | null;
};

export type SessionListResponse = {
  sessions: SessionSummary[];
};

export type CreateSessionInput = {
  title?: string;
};

export type CreateSessionResponse = {
  session: SessionSummary;
};

export type PromptProfile = {
  id: string;
  label: string;
  instructions: string;
  skills?: string[];
  model?: {
    id: string;
    providerID: string;
    variant?: string;
  };
};

export type PromptInput = {
  text: string;
  profile?: PromptProfile;
};

export type ApiError = {
  error: string;
};

export type WorkspaceEvent = {
  type: string;
  timestamp: string;
  sessionID?: string;
  status?: string;
  text?: string;
  tool?: string;
};

export type ChatMessageDTO = {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string | null;
  streaming: boolean;
};

export type MessageListResponse = {
  messages: ChatMessageDTO[];
};

export type McpServerStatus = {
  name: string;
  status: "connected" | "pending" | "disabled" | "failed" | "needs_auth";
  error: string | null;
};

export type McpListResponse = {
  servers: McpServerStatus[];
};
