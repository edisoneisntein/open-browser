"use client";

import { useState } from "react";
import {
  ArrowUpRightIcon,
  AudioLinesIcon,
  BotIcon,
  CheckCircle2Icon,
  CircleAlertIcon,
  Clock3Icon,
  ExternalLinkIcon,
  FileCode2Icon,
  FilesIcon,
  FolderGit2Icon,
  Globe2Icon,
  ListChecksIcon,
  PlayIcon,
  PlusIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
} from "lucide-react";
import type { McpServerStatus, OpenCodeStatus } from "@/lib/contracts";
import { workflows } from "./data";
import type { ActivityEntry } from "./types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Trace,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";

function ViewHeading({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b px-5 py-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          {eyebrow}
        </span>
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function WorkflowsPanel({ onRun }: { onRun: (prompt: string) => void }) {
  const [category, setCategory] = useState("Todos");
  const visibleWorkflows = workflows.filter(
    (workflow) => category === "Todos" || workflow.category === category,
  );

  return (
    <section className="flex h-full min-h-0 flex-col" aria-label="Workflows">
      <ViewHeading
        eyebrow="Automatización"
        title="Workflows reutilizables"
        description="Puntos de partida editables para investigar, extraer datos y ejecutar tareas supervisadas."
        actions={
          <Button variant="outline" disabled title="El editor visual se habilitará en una fase posterior">
            <PlusIcon data-icon="inline-start" />
            Nuevo workflow
          </Button>
        }
      />
      <div className="flex items-center gap-3 border-b px-5 py-3">
        <ToggleGroup
          multiple={false}
          value={[category]}
          onValueChange={(values) => setCategory(values[0] ?? "Todos")}
          aria-label="Filtrar workflows por categoría"
        >
          {["Todos", "Navegación", "Datos", "Desarrollo"].map((item) => (
            <ToggleGroupItem key={item} value={item} size="sm">
              {item}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <span className="ml-auto text-xs text-muted-foreground">{visibleWorkflows.length} plantillas</span>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="grid gap-4 p-5 md:grid-cols-2">
          {visibleWorkflows.map((workflow) => {
            const Icon = workflow.icon;
            return (
              <Card key={workflow.id} className="flex flex-col">
                <CardHeader>
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-secondary">
                      <Icon className="size-4" />
                    </div>
                    <Badge variant="outline">{workflow.category}</Badge>
                  </div>
                  <CardTitle>{workflow.title}</CardTitle>
                  <CardDescription>{workflow.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <ListChecksIcon className="size-3.5" />
                    {workflow.steps} pasos configurables
                  </div>
                </CardContent>
                <CardFooter className="justify-end border-t">
                  <Button variant="secondary" onClick={() => onRun(workflow.prompt)}>
                    <PlayIcon data-icon="inline-start" />
                    Usar plantilla
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </ScrollArea>
    </section>
  );
}

export function FilesPanel({ directory }: { directory: string | null }) {
  return (
    <section className="flex h-full min-h-0 flex-col" aria-label="Archivos del proyecto">
      <ViewHeading
        eyebrow="Proyecto local"
        title="Archivos y cambios"
        description="Un espacio para explorar el proyecto, editar archivos y revisar diffs sin salir del navegador."
        actions={
          <Button
            variant="outline"
            nativeButton={false}
            render={<a href="https://github.com/edisoneisntein/open-browser" target="_blank" rel="noreferrer" />}
          >
            <FolderGit2Icon data-icon="inline-start" />
            Ver repositorio
            <ExternalLinkIcon data-icon="inline-end" />
          </Button>
        }
      />
      <div className="grid min-h-0 flex-1 md:grid-cols-[240px_1fr]">
        <div className="border-b p-3 md:border-b-0 md:border-r">
          <div className="mb-3 flex items-center gap-2 px-2 text-xs font-medium">
            <FilesIcon className="size-4" />
            Explorador
          </div>
          <div className="flex flex-col gap-1 rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Directorio de trabajo</span>
            <code className="break-all">{directory ?? "Se resolverá al conectar OpenCode"}</code>
          </div>
        </div>
        <Empty className="justify-center">
          <EmptyHeader>
            <EmptyMedia variant="icon"><FileCode2Icon /></EmptyMedia>
            <EmptyTitle>Explorador preparado</EmptyTitle>
            <EmptyDescription className="max-w-md">
              La siguiente iteración conectará el árbol real, el editor y los diffs mediante la API
              de archivos de OpenCode. No mostramos contenido ficticio del proyecto.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Badge variant="outline">API de archivos · fase 2</Badge>
          </EmptyContent>
        </Empty>
      </div>
    </section>
  );
}

export function RunsPanel({ activity }: { activity: ActivityEntry[] }) {
  const completed = activity.filter((entry) => entry.status === "success").length;
  const running = activity.filter((entry) => entry.status === "running").length;
  const failed = activity.filter((entry) => entry.status === "error").length;

  return (
    <section className="flex h-full min-h-0 flex-col" aria-label="Ejecuciones y trazas">
      <ViewHeading
        eyebrow="Observabilidad"
        title="Ejecuciones y checkpoints"
        description="Sigue cada acción del agente y localiza errores sin depender de la conversación."
        actions={<Badge variant="outline">Tiempo real</Badge>}
      />
      <div className="grid gap-3 border-b p-5 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Completadas</CardDescription>
            <CardTitle className="text-2xl">{completed}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>En curso</CardDescription>
            <CardTitle className="text-2xl">{running}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Con errores</CardDescription>
            <CardTitle className="text-2xl">{failed}</CardTitle>
          </CardHeader>
        </Card>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="p-5">
          <Trace>
            {activity.map((entry) => (
              <TraceLine
                key={entry.id}
                status={entry.status === "success" ? undefined : entry.status}
              >
                <TraceIcon>
                  {entry.status === "error" ? <CircleAlertIcon /> :
                    entry.status === "running" ? <RefreshCwIcon /> :
                      entry.status === "pending" ? <Clock3Icon /> : <CheckCircle2Icon />}
                </TraceIcon>
                <TraceTitle>{entry.title}</TraceTitle>
                <TraceDescription>{entry.detail}</TraceDescription>
              </TraceLine>
            ))}
          </Trace>
        </div>
      </ScrollArea>
    </section>
  );
}

export function IntegrationsPanel({
  status,
  checking,
  onRetry,
  playwright,
}: {
  status: OpenCodeStatus;
  checking: boolean;
  onRetry: () => void;
  playwright?: McpServerStatus;
}) {
  return (
    <section className="flex h-full min-h-0 flex-col" aria-label="Integraciones">
      <ViewHeading
        eyebrow="Configuración"
        title="Integraciones y capacidades"
        description="Servicios locales, automatización y controles de seguridad del espacio de trabajo."
        actions={
          <Button variant="outline" onClick={onRetry} disabled={checking}>
            <RefreshCwIcon data-icon="inline-start" />
            Comprobar servicios
          </Button>
        }
      />
      <ScrollArea className="min-h-0 flex-1">
        <div className="grid gap-4 p-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <BotIcon className="size-5" />
                <Badge variant={status.connected ? "secondary" : "outline"}>
                  {status.connected ? "Conectado" : "Desconectado"}
                </Badge>
              </div>
              <CardTitle>OpenCode V2</CardTitle>
              <CardDescription>Motor de sesiones, modelos, herramientas y permisos.</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-2 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Versión</dt>
                  <dd>{status.version ?? "No disponible"}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Ejecución</dt>
                  <dd>Local · autenticación en backend</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <Globe2Icon className="size-5" />
                <Badge variant={playwright?.status === "connected" ? "secondary" : "outline"}>
                  {playwright?.status === "connected" ? "Conectado" : "Pendiente"}
                </Badge>
              </div>
              <CardTitle>Playwright MCP</CardTitle>
              <CardDescription>Control estructurado de Chromium, capturas y DevTools.</CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Paquete oficial <code>@playwright/mcp@0.0.86</code> con perfil aislado.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <FolderGit2Icon className="size-5" />
                <Badge variant="secondary">Conectado</Badge>
              </div>
              <CardTitle>GitHub</CardTitle>
              <CardDescription>Control de versiones del proyecto Open Browser.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="link"
                className="h-auto p-0"
                nativeButton={false}
                render={<a href="https://github.com/edisoneisntein/open-browser" target="_blank" rel="noreferrer" />}
              >
                edisoneisntein/open-browser
                <ArrowUpRightIcon data-icon="inline-end" />
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <AudioLinesIcon className="size-5" />
                <Badge variant="secondary">Nativo</Badge>
              </div>
              <CardTitle>Voz y accesibilidad</CardTitle>
              <CardDescription>Dictado, lectura y preferencias persistentes en tu navegador.</CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Sin claves externas para la lectura en voz alta. El dictado depende del soporte del navegador.
            </CardContent>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center gap-2">
                <ShieldCheckIcon className="size-5" />
                <CardTitle>Límites de seguridad</CardTitle>
              </div>
              <CardDescription>
                La autenticación del servicio no se expone al frontend. Las credenciales de terceros
                deben permanecer en el gestor del sistema o en variables del backend.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </ScrollArea>
    </section>
  );
}
