"use client";

import { useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CameraIcon,
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  Globe2Icon,
  HouseIcon,
  LockKeyholeIcon,
  Maximize2Icon,
  PlusIcon,
  RotateCwIcon,
  Settings2Icon,
  ShieldCheckIcon,
  XIcon,
} from "lucide-react";
import type { McpServerStatus } from "@/lib/contracts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
  InputGroupInput,
} from "@/components/ui/input-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";

const playwrightCommand =
  "opencode mcp add playwright -- npx -y @playwright/mcp@0.0.86 --isolated --caps=devtools,pdf";

export function BrowserPanel({ playwright }: { playwright?: McpServerStatus }) {
  const [copied, setCopied] = useState(false);
  const connected = playwright?.status === "connected";

  async function copyCommand() {
    await navigator.clipboard.writeText(playwrightCommand);
    setCopied(true);
    toast.add({
      type: "success",
      title: "Comando copiado",
      description: "Revísalo y ejecútalo desde el directorio del proyecto.",
    });
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <section aria-label="Navegador automatizado" className="flex h-full min-h-0 flex-col bg-muted/30">
      <Tabs defaultValue="preview" className="flex min-h-0 flex-1 flex-col gap-0">
        <div className="flex h-10 shrink-0 items-center border-b bg-background px-2">
          <TabsList variant="line" className="h-full">
            <TabsTrigger value="preview">Vista</TabsTrigger>
            <TabsTrigger value="captures">Capturas</TabsTrigger>
            <TabsTrigger value="session">Sesión</TabsTrigger>
          </TabsList>
          <Badge variant={connected ? "secondary" : "outline"} className="ml-auto">
            {connected ? "MCP conectado" : playwright?.status === "failed" ? "Error MCP" : "No conectado"}
          </Badge>
        </div>

        <div className="flex h-12 shrink-0 items-center gap-1 border-b bg-background px-2">
          <Button variant="ghost" size="icon" aria-label="Pestaña nueva" disabled>
            <PlusIcon />
          </Button>
          <div className="mx-1 flex min-w-0 flex-1 items-center gap-1 rounded-lg border bg-muted/40 px-2 py-1">
            <span className="flex-1 truncate text-xs">Nueva pestaña</span>
            <XIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
          </div>
          <Button variant="ghost" size="icon" aria-label="Pantalla completa" disabled>
            <Maximize2Icon />
          </Button>
        </div>

        <div className="flex h-11 shrink-0 items-center gap-1 border-b bg-background px-2">
          <Button variant="ghost" size="icon-sm" aria-label="Atrás" disabled>
            <ArrowLeftIcon />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Adelante" disabled>
            <ArrowRightIcon />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Recargar" disabled>
            <RotateCwIcon />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Inicio" disabled>
            <HouseIcon />
          </Button>
          <InputGroup className="ml-1 h-8 flex-1">
            <InputGroupInput
              value="about:blank"
              readOnly
              aria-label="Dirección del navegador"
              name="browser-address"
              autoComplete="off"
              type="url"
            />
            <InputGroupAddon>
              <LockKeyholeIcon />
            </InputGroupAddon>
          </InputGroup>
          <Button variant="ghost" size="icon-sm" aria-label="Tomar captura" disabled>
            <CameraIcon />
          </Button>
        </div>

        <TabsContent value="preview" className="min-h-0 flex-1 overflow-auto">
          <div className="relative flex min-h-full items-center justify-center overflow-hidden p-6">
            <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:20px_20px]" />
            <Empty className="relative max-w-lg">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Globe2Icon />
                </EmptyMedia>
                <EmptyTitle>
                  {connected ? "Playwright MCP está conectado" : "Tu navegador, listo para conectar"}
                </EmptyTitle>
                <EmptyDescription>
                  {connected
                    ? "Chromium se iniciará con la primera acción del agente. Las páginas y capturas aparecerán aquí."
                    : "Aquí verás las páginas, capturas y acciones de Playwright. Primero conecta el servidor MCP oficial en OpenCode."}
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Dialog>
                  <DialogTrigger render={<Button />}>
                    <Settings2Icon data-icon="inline-start" />
                    {connected ? "Ver configuración de Playwright" : "Configurar Playwright MCP"}
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-xl">
                    <DialogHeader>
                      <DialogTitle>Conectar Chromium con OpenCode</DialogTitle>
                      <DialogDescription>
                        Usaremos el paquete oficial de Microsoft en modo aislado. La configuración
                        queda en el proyecto y puedes revisarla antes de ejecutarla.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-3">
                      <div className="rounded-lg border bg-muted/40 p-3">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-xs font-medium">Comando verificado</span>
                          <Button variant="ghost" size="icon-sm" onClick={copyCommand} aria-label="Copiar comando">
                            {copied ? <CheckIcon /> : <CopyIcon />}
                          </Button>
                        </div>
                        <pre className="overflow-x-auto whitespace-pre-wrap break-all font-mono text-xs leading-relaxed">
                          <code>{playwrightCommand}</code>
                        </pre>
                      </div>
                      <div className="flex gap-2 text-xs leading-relaxed text-muted-foreground">
                        <ShieldCheckIcon className="mt-0.5 size-4 shrink-0" />
                        <p>
                          El modo aislado no conserva cookies ni sesiones al cerrar Chromium. Las
                          acciones sensibles seguirán requiriendo supervisión.
                        </p>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        nativeButton={false}
                        render={
                          <a
                            href="https://github.com/microsoft/playwright-mcp"
                            target="_blank"
                            rel="noreferrer"
                          />
                        }
                      >
                        Documentación oficial
                        <ExternalLinkIcon data-icon="inline-end" />
                      </Button>
                      <Button onClick={copyCommand}>
                        {copied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
                        Copiar comando
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </EmptyContent>
            </Empty>
          </div>
        </TabsContent>
        <TabsContent value="captures" className="min-h-0 flex-1">
          <Empty className="h-full justify-center">
            <EmptyHeader>
              <EmptyMedia variant="icon"><CameraIcon /></EmptyMedia>
              <EmptyTitle>Sin capturas</EmptyTitle>
              <EmptyDescription>Las capturas de Chromium aparecerán en esta vista.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        </TabsContent>
        <TabsContent value="session" className="min-h-0 flex-1 p-4">
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-lg border bg-background p-3">
              <dt className="text-muted-foreground">Motor</dt>
              <dd className="mt-1 font-medium">Playwright + Chromium</dd>
            </div>
            <div className="rounded-lg border bg-background p-3">
              <dt className="text-muted-foreground">Perfil</dt>
              <dd className="mt-1 font-medium">Aislado por sesión</dd>
            </div>
            <div className="rounded-lg border bg-background p-3">
              <dt className="text-muted-foreground">Transporte</dt>
              <dd className="mt-1 font-medium">MCP local · stdio</dd>
            </div>
            <div className="rounded-lg border bg-background p-3">
              <dt className="text-muted-foreground">Estado</dt>
              <dd className="mt-1 font-medium">
                {connected ? "MCP conectado · Chromium en reposo" : "Configuración pendiente"}
              </dd>
            </div>
          </dl>
        </TabsContent>
      </Tabs>
    </section>
  );
}
