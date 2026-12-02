"use client";

import { useState } from "react";
import {
  CheckCircle2Icon,
  CircleAlertIcon,
  Clock3Icon,
  ListFilterIcon,
  LoaderCircleIcon,
  NetworkIcon,
  TerminalSquareIcon,
  Trash2Icon,
} from "lucide-react";
import type { ActivityEntry } from "./types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";

function ActivityIcon({ status }: { status: ActivityEntry["status"] }) {
  if (status === "success") return <CheckCircle2Icon />;
  if (status === "error") return <CircleAlertIcon />;
  if (status === "running") return <LoaderCircleIcon />;
  return <Clock3Icon />;
}

export function ActivityInspector({ activity }: { activity: ActivityEntry[] }) {
  const [filter, setFilter] = useState("");
  const visibleEntries = activity.filter((entry) =>
    `${entry.title} ${entry.detail} ${entry.tool ?? ""}`
      .toLowerCase()
      .includes(filter.toLowerCase()),
  );

  return (
    <section aria-label="Inspector de actividad" className="flex h-full min-h-0 flex-col border-t bg-background">
      <Tabs defaultValue="activity" className="flex min-h-0 flex-1 flex-col gap-0">
        <div className="flex h-9 shrink-0 items-center border-b px-2">
          <TabsList variant="line" className="h-full">
            <TabsTrigger value="activity">Actividad</TabsTrigger>
            <TabsTrigger value="console">Consola</TabsTrigger>
            <TabsTrigger value="network">Red</TabsTrigger>
          </TabsList>
          <Badge variant="secondary" className="ml-2">{activity.length}</Badge>
          <Button variant="ghost" size="icon-xs" className="ml-auto" aria-label="Limpiar filtros" onClick={() => setFilter("")}>
            <Trash2Icon />
          </Button>
        </div>
        <TabsContent value="activity" className="flex min-h-0 flex-1 flex-col">
          <div className="flex h-10 shrink-0 items-center border-b px-2">
            <InputGroup className="h-7">
              <InputGroupInput
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                placeholder="Filtrar actividad…"
                aria-label="Filtrar actividad"
                name="activity-filter"
                autoComplete="off"
              />
              <InputGroupAddon><ListFilterIcon /></InputGroupAddon>
            </InputGroup>
          </div>
          <ScrollArea className="min-h-0 flex-1">
            <div className="p-2">
              {visibleEntries.length ? (
                <Trace>
                  {visibleEntries.map((entry) => (
                    <TraceCollapsible key={entry.id}>
                      <TraceCollapsibleTrigger>
                        <TraceLine status={entry.status === "success" ? undefined : entry.status}>
                          <TraceIcon><ActivityIcon status={entry.status} /></TraceIcon>
                          <TraceTitle>{entry.title}</TraceTitle>
                        </TraceLine>
                      </TraceCollapsibleTrigger>
                      <TraceCollapsibleContent>{entry.detail}</TraceCollapsibleContent>
                    </TraceCollapsible>
                  ))}
                </Trace>
              ) : (
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon"><ListFilterIcon /></EmptyMedia>
                    <EmptyTitle>Sin coincidencias</EmptyTitle>
                    <EmptyDescription>Prueba con otro filtro.</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
            </div>
          </ScrollArea>
        </TabsContent>
        <TabsContent value="console" className="min-h-0 flex-1">
          <Empty className="h-full justify-center">
            <EmptyHeader>
              <EmptyMedia variant="icon"><TerminalSquareIcon /></EmptyMedia>
              <EmptyTitle>Consola preparada</EmptyTitle>
              <EmptyDescription>Los mensajes de Chromium aparecerán al conectar Playwright.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        </TabsContent>
        <TabsContent value="network" className="min-h-0 flex-1">
          <Empty className="h-full justify-center">
            <EmptyHeader>
              <EmptyMedia variant="icon"><NetworkIcon /></EmptyMedia>
              <EmptyTitle>Sin tráfico de red</EmptyTitle>
              <EmptyDescription>Las solicitudes y respuestas aparecerán durante la automatización.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        </TabsContent>
      </Tabs>
    </section>
  );
}
