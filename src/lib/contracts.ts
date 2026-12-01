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

export type PromptInput = {
  text: string;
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
