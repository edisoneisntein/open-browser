"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { localApi } from "@/lib/client-api";
import type {
  ChatMessageDTO,
  McpServerStatus,
  OpenCodeStatus,
  PromptProfile,
  SessionSummary,
  WorkspaceEvent,
} from "@/lib/contracts";
import type { ActivityEntry } from "@/components/workspace/types";
import { defaultActivity } from "@/components/workspace/data";

const initialStatus: OpenCodeStatus = {
  connected: false,
  version: null,
  directory: null,
  error: null,
};

function eventTitle(event: WorkspaceEvent) {
  const titles: Record<string, string> = {
    "session.execution.started": "Ejecución iniciada",
    "session.execution.succeeded": "Ejecución completada",
    "session.execution.failed": "La ejecución falló",
    "session.execution.interrupted": "Ejecución detenida",
    "session.tool.called": "Herramienta invocada",
    "session.tool.success": "Herramienta completada",
    "session.tool.failed": "Herramienta fallida",
    "mcp.status.changed": "Estado MCP actualizado",
  };
  return titles[event.type] ?? event.type;
}

function eventStatus(event: WorkspaceEvent): ActivityEntry["status"] {
  if (event.type.endsWith(".failed")) return "error";
  if (
    event.type.includes(".started") ||
    event.type.includes(".called") ||
    event.type.includes(".delta")
  ) {
    return "running";
  }
  if (event.type.endsWith(".pending")) return "pending";
  return "success";
}

export function useOpenCode() {
  const [status, setStatus] = useState<OpenCodeStatus>(initialStatus);
  const [checking, setChecking] = useState(true);
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [mcpServers, setMcpServers] = useState<McpServerStatus[]>([]);
  const [activeSessionID, setActiveSessionID] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageDTO[]>([]);
  const [running, setRunning] = useState(false);
  const [activity, setActivity] = useState<ActivityEntry[]>(defaultActivity);
  const activeSessionRef = useRef<string | null>(null);

  useEffect(() => {
    activeSessionRef.current = activeSessionID;
  }, [activeSessionID]);

  const appendActivity = useCallback((entry: ActivityEntry) => {
    setActivity((current) => [entry, ...current].slice(0, 100));
  }, []);

  const refreshStatus = useCallback(async () => {
    try {
      const nextStatus = await localApi.status();
      setStatus(nextStatus);
      return nextStatus;
    } catch (error) {
      const nextStatus = {
        ...initialStatus,
        error: error instanceof Error ? error.message : "Servicio no disponible",
      };
      setStatus(nextStatus);
      return nextStatus;
    } finally {
      setChecking(false);
    }
  }, []);

  const refreshSessions = useCallback(async () => {
    const response = await localApi.sessions();
    setSessions(response.sessions);
    return response.sessions;
  }, []);

  const refreshMcpServers = useCallback(async () => {
    const response = await localApi.mcpServers();
    setMcpServers(response.servers);
    return response.servers;
  }, []);

  const loadMessages = useCallback(async (sessionID: string) => {
    const response = await localApi.messages(sessionID);
    if (activeSessionRef.current === sessionID) {
      setMessages(response.messages);
    }
    return response.messages;
  }, []);

  const selectSession = useCallback(
    async (sessionID: string) => {
      activeSessionRef.current = sessionID;
      setActiveSessionID(sessionID);
      setMessages([]);
      setRunning(false);
      await loadMessages(sessionID);
    },
    [loadMessages],
  );

  const createSession = useCallback(
    async (title?: string) => {
      const response = await localApi.createSession(title);
      activeSessionRef.current = response.session.id;
      setActiveSessionID(response.session.id);
      setSessions((current) => [
        response.session,
        ...current.filter((session) => session.id !== response.session.id),
      ]);
      setMessages([]);
      return response.session;
    },
    [],
  );

  const startNewSession = useCallback(() => {
    activeSessionRef.current = null;
    setActiveSessionID(null);
    setMessages([]);
    setRunning(false);
  }, []);

  const closeSession = useCallback(
    async (sessionID: string) => {
      await localApi.deleteSession(sessionID);
      setSessions((current) => current.filter((session) => session.id !== sessionID));

      if (activeSessionRef.current === sessionID) {
        activeSessionRef.current = null;
        setActiveSessionID(null);
        setMessages([]);
        setRunning(false);
      }

      appendActivity({
        id: `session-close-${crypto.randomUUID()}`,
        title: "Sesión cerrada",
        detail: sessionID,
        timestamp: new Date().toISOString(),
        status: "success",
        tool: "session",
      });
    },
    [appendActivity],
  );

  const sendPrompt = useCallback(
    async (text: string, profile?: PromptProfile) => {
      const prompt = text.trim();
      if (!prompt) throw new Error("Escribe o dicta una instrucción primero.");

      let sessionID = activeSessionRef.current;
      if (!sessionID) {
        const session = await createSession(
          prompt.length > 56 ? `${prompt.slice(0, 53)}…` : prompt,
        );
        sessionID = session.id;
      }

      const optimisticMessage: ChatMessageDTO = {
        id: `local-${crypto.randomUUID()}`,
        role: "user",
        text: prompt,
        timestamp: new Date().toISOString(),
        streaming: false,
      };
      setMessages((current) => [...current, optimisticMessage]);
      setRunning(true);

      try {
        await localApi.prompt(sessionID, prompt, profile);
        appendActivity({
          id: `prompt-${crypto.randomUUID()}`,
          title: profile ? `Instrucción enviada · ${profile.label}` : "Instrucción enviada a OpenCode",
          detail: prompt.slice(0, 120),
          timestamp: new Date().toISOString(),
          status: "running",
          tool: "session",
        });
      } catch (error) {
        setRunning(false);
        setMessages((current) =>
          current.filter((message) => message.id !== optimisticMessage.id),
        );
        throw error;
      }
    },
    [appendActivity, createSession],
  );

  const interrupt = useCallback(async () => {
    const sessionID = activeSessionRef.current;
    if (!sessionID) return;
    await localApi.interrupt(sessionID);
    setRunning(false);
    appendActivity({
      id: `interrupt-${crypto.randomUUID()}`,
      title: "Detención solicitada",
      detail: "OpenCode recibió la interrupción",
      timestamp: new Date().toISOString(),
      status: "success",
      tool: "session",
    });
    await loadMessages(sessionID);
  }, [appendActivity, loadMessages]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void Promise.allSettled([refreshStatus(), refreshSessions(), refreshMcpServers()]);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [refreshMcpServers, refreshSessions, refreshStatus]);

  useEffect(() => {
    const eventSource = new EventSource("/api/opencode/events");
    eventSource.onmessage = (message) => {
      try {
        const event = JSON.parse(message.data) as WorkspaceEvent;
        if (event.type === "server.connected") return;
        if (event.type === "mcp.status.changed") void refreshMcpServers();

        if (event.type !== "session.text.delta") {
          appendActivity({
            id: crypto.randomUUID(),
            title: eventTitle(event),
            detail: event.tool ?? event.text ?? event.status ?? "OpenCode local",
            timestamp: event.timestamp,
            status: eventStatus(event),
            tool: event.tool,
          });
        }

        const sessionID = event.sessionID;
        if (!sessionID || sessionID !== activeSessionRef.current) return;

        if (event.type === "session.text.delta" && event.text) {
          setMessages((current) => {
            const last = current[current.length - 1];
            if (last?.role === "assistant" && last.streaming) {
              return [
                ...current.slice(0, -1),
                { ...last, text: `${last.text}${event.text}` },
              ];
            }
            return [
              ...current,
              {
                id: `stream-${sessionID}`,
                role: "assistant",
                text: event.text ?? "",
                timestamp: event.timestamp,
                streaming: true,
              },
            ];
          });
        }

        if (event.type === "session.execution.succeeded") {
          setRunning(false);
          void loadMessages(sessionID);
        }
        if (
          event.type === "session.execution.failed" ||
          event.type === "session.execution.interrupted"
        ) {
          setRunning(false);
          void loadMessages(sessionID);
        }
      } catch {
        // Ignore malformed individual events and keep the live connection open.
      }
    };
    return () => eventSource.close();
  }, [appendActivity, loadMessages, refreshMcpServers]);

  useEffect(() => {
    if (!running || !activeSessionID) return;
    const timer = window.setInterval(() => {
      void loadMessages(activeSessionID).catch(() => undefined);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [activeSessionID, loadMessages, running]);

  return {
    status,
    checking,
    sessions,
    mcpServers,
    activeSessionID,
    messages,
    running,
    activity,
    refreshStatus,
    refreshSessions,
    refreshMcpServers,
    selectSession,
    createSession,
    startNewSession,
    closeSession,
    sendPrompt,
    interrupt,
    appendActivity,
  };
}
