"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpIcon,
  AudioLinesIcon,
  BotIcon,
  CheckIcon,
  CopyIcon,
  Globe2Icon,
  MicIcon,
  MicOffIcon,
  SearchIcon,
  SquareIcon,
  UserIcon,
  WrenchIcon,
} from "lucide-react";
import type { ChatMessageDTO } from "@/lib/contracts";
import type { WorkspaceProfile } from "./types";
import { useSpeech } from "@/hooks/use-speech";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { Spinner } from "@/components/ui/spinner";
import {
  Trace,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";
import { toast } from "@/components/ui/toast";

const suggestions = [
  {
    title: "Investigar en la web",
    prompt: "Ayúdame a investigar un tema y comparar fuentes fiables.",
    icon: SearchIcon,
  },
  {
    title: "Automatizar una página",
    prompt: "Quiero automatizar una tarea en una página web de forma supervisada.",
    icon: Globe2Icon,
  },
  {
    title: "Trabajar en este proyecto",
    prompt: "Revisa la estructura de este proyecto y propón el siguiente paso.",
    icon: WrenchIcon,
  },
];

export function ChatPanel({
  messages,
  running,
  onSend,
  onInterrupt,
  readResponses,
  speechRate,
  draftSeed,
  profile,
  onHandoff,
}: {
  messages: ChatMessageDTO[];
  running: boolean;
  onSend: (text: string) => Promise<void>;
  onInterrupt: () => Promise<void>;
  readResponses: boolean;
  speechRate: number;
  draftSeed?: { id: number; text: string };
  profile?: WorkspaceProfile;
  onHandoff?: (text: string) => void;
}) {
  const [draft, setDraft] = useState(() => draftSeed?.text ?? "");
  const [copiedID, setCopiedID] = useState<string | null>(null);
  const spokenMessageRef = useRef<string | null>(null);
  const { listening, supported, toggleListening, speak, stopSpeaking } =
    useSpeech(setDraft);

  useEffect(() => {
    if (!readResponses || running) return;
    const last = messages[messages.length - 1];
    if (
      last?.role === "assistant" &&
      !last.streaming &&
      last.text &&
      spokenMessageRef.current !== last.id
    ) {
      spokenMessageRef.current = last.id;
      speak(last.text, speechRate);
    }
  }, [messages, readResponses, running, speak, speechRate]);

  useEffect(() => stopSpeaking, [stopSpeaking]);

  useEffect(() => {
    if (!draft.trim()) return;
    function warnBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [draft]);

  async function submit() {
    const text = draft.trim();
    if (!text || running) return;
    try {
      setDraft("");
      await onSend(text);
    } catch (error) {
      setDraft(text);
      toast.add({
        type: "error",
        title: "No se pudo enviar la instrucción",
        description: error instanceof Error ? error.message : "Revisa OpenCode local.",
      });
    }
  }

  async function copyMessage(message: ChatMessageDTO) {
    await navigator.clipboard.writeText(message.text);
    setCopiedID(message.id);
    window.setTimeout(() => setCopiedID(null), 1600);
  }

  return (
    <section aria-label="Conversación con OpenCode" className="flex h-full min-h-0 flex-col">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b px-4">
        <div className="flex items-center gap-2">
          <h1 className="whitespace-nowrap text-sm font-medium">Nueva conversación</h1>
          <Badge variant="secondary">{profile?.label ?? "Build"}</Badge>
        </div>
        <div className="ml-auto hidden items-center gap-2 text-xs text-muted-foreground md:flex">
          <span>{profile?.model ? `${profile.model.providerID}/${profile.model.id}` : "Modelo predeterminado"}</span>
          <span aria-hidden="true">·</span>
          <span>Permisos supervisados</span>
        </div>
        {profile?.handoff && onHandoff ? (
          <Button
            variant="outline"
            size="sm"
            className="ml-2"
            disabled={!messages.some((message) => message.role === "assistant" && message.text.trim())}
            onClick={() => {
              const last = [...messages].reverse().find((message) => message.role === "assistant" && message.text.trim());
              if (last) onHandoff(last.text);
            }}
          >
            {profile.handoff.label}
          </Button>
        ) : null}
      </div>

      <div className="min-h-0 flex-1">
        <MessageScrollerProvider autoScroll defaultScrollPosition="last-anchor">
          <MessageScroller>
            <MessageScrollerViewport aria-label="Mensajes de la conversación">
              <MessageScrollerContent
                className="mx-auto max-w-3xl px-4 py-6"
                aria-busy={running}
              >
                {messages.length === 0 ? (
                  <MessageScrollerItem messageId="welcome">
                    <Empty className="min-h-[380px] justify-center">
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <BotIcon />
                        </EmptyMedia>
                        <EmptyTitle>¿Qué quieres hacer?</EmptyTitle>
                        <EmptyDescription className="max-w-md">
                          Describe el resultado. OpenCode puede trabajar en el proyecto y,
                          cuando conectes Playwright MCP, operar Chromium por ti.
                        </EmptyDescription>
                      </EmptyHeader>
                      <EmptyContent className="grid w-full max-w-xl gap-2 sm:grid-cols-3">
                        {suggestions.map((suggestion) => {
                          const Icon = suggestion.icon;
                          return (
                            <Button
                              key={suggestion.title}
                              variant="outline"
                              className="h-auto min-h-20 flex-col items-start gap-2 whitespace-normal p-3 text-left"
                              onClick={() => setDraft(suggestion.prompt)}
                            >
                              <Icon />
                              <span className="text-xs leading-relaxed">{suggestion.title}</span>
                            </Button>
                          );
                        })}
                      </EmptyContent>
                    </Empty>
                  </MessageScrollerItem>
                ) : null}

                {messages.map((message) => {
                  const isUser = message.role === "user";
                  return (
                    <MessageScrollerItem
                      key={message.id}
                      messageId={message.id}
                      scrollAnchor={isUser}
                    >
                      <Message align={isUser ? "end" : "start"}>
                        <MessageAvatar>
                          <Avatar className="size-8">
                            <AvatarFallback>
                              {isUser ? <UserIcon /> : <BotIcon />}
                            </AvatarFallback>
                          </Avatar>
                        </MessageAvatar>
                        <MessageContent>
                          <MessageHeader>
                            {isUser ? "Tú" : "OpenCode"}
                            {message.streaming ? (
                              <span className="ml-2 flex items-center gap-1">
                                <Spinner /> escribiendo
                              </span>
                            ) : null}
                          </MessageHeader>
                          <Bubble
                            variant={isUser ? "default" : "ghost"}
                            align={isUser ? "end" : "start"}
                          >
                            <BubbleContent className="whitespace-pre-wrap">
                              {message.text}
                            </BubbleContent>
                          </Bubble>
                          {!isUser && !message.streaming ? (
                            <MessageFooter className="gap-1">
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                onClick={() => copyMessage(message)}
                                aria-label="Copiar respuesta"
                              >
                                {copiedID === message.id ? <CheckIcon /> : <CopyIcon />}
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                onClick={() => speak(message.text, speechRate)}
                                aria-label="Leer respuesta en voz alta"
                              >
                                <AudioLinesIcon />
                              </Button>
                            </MessageFooter>
                          ) : null}
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                  );
                })}

                {running ? (
                  <MessageScrollerItem messageId="running-trace">
                    <Trace>
                      <TraceLine status="running">
                        <TraceIcon><WrenchIcon /></TraceIcon>
                        <TraceTitle>OpenCode está trabajando en la instrucción</TraceTitle>
                      </TraceLine>
                    </Trace>
                  </MessageScrollerItem>
                ) : null}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>
      </div>

      <div className="shrink-0 border-t bg-background p-3">
        <form
          className="mx-auto max-w-3xl"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <InputGroup>
            <InputGroupTextarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  void submit();
                }
              }}
              placeholder="Escribe una instrucción o usa el micrófono…"
              aria-label="Instrucción para OpenCode"
              name="instruction"
              autoComplete="off"
              rows={3}
              disabled={running}
            />
            <InputGroupAddon align="block-end">
              <InputGroupButton
                type="button"
                size="icon-sm"
                variant={listening ? "default" : "ghost"}
                aria-label={listening ? "Detener dictado" : "Dictar instrucción"}
                aria-pressed={listening}
                onClick={() => {
                  if (!supported) {
                    toast.add({
                      type: "info",
                      title: "Dictado no disponible",
                      description: "Prueba con un navegador compatible con reconocimiento de voz.",
                    });
                    return;
                  }
                  toggleListening();
                }}
              >
                {listening ? <MicOffIcon /> : <MicIcon />}
              </InputGroupButton>
              <span className="hidden text-[11px] text-muted-foreground sm:inline">
                {listening ? "Escuchando…" : "Enter para enviar · Shift + Enter para una línea nueva"}
              </span>
              {running ? (
                <InputGroupButton
                  type="button"
                  variant="destructive"
                  className="ml-auto"
                  onClick={() => void onInterrupt()}
                >
                  <SquareIcon data-icon="inline-start" />
                  Detener
                </InputGroupButton>
              ) : (
                <InputGroupButton
                  type="submit"
                  size="icon-sm"
                  className="ml-auto"
                  disabled={!draft.trim()}
                  aria-label="Enviar instrucción"
                >
                  <ArrowUpIcon />
                </InputGroupButton>
              )}
            </InputGroupAddon>
          </InputGroup>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Revisa las acciones sensibles. Las credenciales permanecen fuera de la conversación.
          </p>
        </form>
      </div>
    </section>
  );
}
