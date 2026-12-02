"use client";

import { useState } from "react";
import {
  CheckIcon,
  ClapperboardIcon,
  CopyIcon,
} from "lucide-react";
import type { ChatMessageDTO } from "@/lib/contracts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "@/components/ui/toast";

export function StoryboardPanel({ messages }: { messages: ChatMessageDTO[] }) {
  const [copiedID, setCopiedID] = useState<string | null>(null);
  const prompts = messages.filter((message) => message.text.trim());

  async function copyPrompt(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedID(id);
      window.setTimeout(() => setCopiedID(null), 1600);
    } catch {
      toast.add({
        type: "error",
        title: "No se pudo copiar el prompt",
        description: "Inténtalo de nuevo.",
      });
    }
  }

  return (
    <section aria-label="Storyboard cinematográfico" className="flex h-full min-h-0 flex-col bg-muted/30">
      <div className="flex h-10 shrink-0 items-center gap-2 border-b bg-background px-3">
        <ClapperboardIcon className="size-4" aria-hidden="true" />
        <h2 className="text-sm font-medium">Storyboard</h2>
        <Badge variant="outline" className="ml-auto">
          {prompts.length} bloque{prompts.length === 1 ? "" : "s"}
        </Badge>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        {prompts.length ? (
          <div className="grid gap-3 p-3 xl:grid-cols-2">
            {prompts.map((message, index) => (
              <article key={message.id} className="rounded-lg border bg-background p-3">
                <header className="mb-2 flex items-center gap-2">
                  <span className="text-xs font-medium">
                    {String(index + 1).padStart(2, "0")} · {message.role === "user" ? "Instrucción" : "Propuesta"}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="ml-auto"
                    aria-label="Copiar bloque del storyboard"
                    onClick={() => void copyPrompt(message.id, message.text)}
                  >
                    {copiedID === message.id ? <CheckIcon /> : <CopyIcon />}
                  </Button>
                </header>
                <p className="max-h-56 overflow-auto whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">
                  {message.text}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <Empty className="h-full justify-center p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon"><ClapperboardIcon /></EmptyMedia>
              <EmptyTitle>Storyboard vacío</EmptyTitle>
              <EmptyDescription>
                Escribe una escena o un guion en el chat. Los bloques del modo Cine aparecerán aquí para revisarlos y copiarlos.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </ScrollArea>
    </section>
  );
}
