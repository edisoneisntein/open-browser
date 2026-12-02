"use client";

import {
  ChevronsUpDownIcon,
  FolderGit2Icon,
  MessageSquarePlusIcon,
  PlusIcon,
  Settings2Icon,
  XIcon,
} from "lucide-react";
import type { SessionSummary } from "@/lib/contracts";
import { navigationItems } from "./data";
import type { WorkspaceView } from "./types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "cn";

export function AppSidebar({
  activeView,
  onViewChange,
  sessions,
  activeSessionID,
  onSelectSession,
  onCloseSession,
  onNewSession,
  onOpenSettings,
}: {
  activeView: WorkspaceView;
  onViewChange: (view: WorkspaceView) => void;
  sessions: SessionSummary[];
  activeSessionID: string | null;
  onSelectSession: (id: string) => void;
  onCloseSession: (id: string) => void;
  onNewSession: () => void;
  onOpenSettings: () => void;
}) {
  return (
    <aside className="flex h-full min-h-0 flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-14 items-center gap-2.5 px-4">
        <div translate="no" className="flex size-8 items-center justify-center rounded-lg bg-primary font-mono text-sm font-bold text-primary-foreground">
          Ø
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold tracking-tight">Open Browser</div>
          <div className="text-[11px] text-muted-foreground">Local agent</div>
        </div>
      </div>
      <Separator />
      <div className="p-2.5">
        <Button className="w-full justify-start" onClick={onNewSession}>
          <PlusIcon data-icon="inline-start" />
          Nueva tarea
          <span className="ml-auto font-mono text-[10px]">⌘ N</span>
        </Button>
      </div>
      <nav aria-label="Espacio de trabajo" className="flex flex-col gap-1 px-2.5">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const selected = activeView === item.id;
          return (
            <Button
              key={item.id}
              variant={selected ? "secondary" : "ghost"}
              className={cn("h-9 justify-start", !selected && "text-muted-foreground")}
              onClick={() => onViewChange(item.id)}
              aria-current={selected ? "page" : undefined}
              title={item.description}
            >
              <Icon data-icon="inline-start" />
              {item.label}
              {item.shortcut ? (
                <span className="ml-auto font-mono text-[10px] text-muted-foreground">⌘{item.shortcut}</span>
              ) : null}
            </Button>
          );
        })}
      </nav>
      <div className="flex items-center justify-between px-4 pb-2 pt-5">
        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          Sesiones
        </span>
        <Button variant="ghost" size="icon-xs" onClick={onNewSession} aria-label="Nueva sesión">
          <MessageSquarePlusIcon />
        </Button>
      </div>
      <ScrollArea className="min-h-0 flex-1 px-2.5">
        <div className="flex flex-col gap-1 pb-4">
          {sessions.length === 0 ? (
            <div className="rounded-lg border border-dashed px-3 py-5 text-center">
              <p className="text-xs font-medium">Sin sesiones todavía</p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                La primera aparecerá al enviar una instrucción.
              </p>
            </div>
          ) : (
            sessions.map((session) => (
              <div key={session.id} className="group/session flex items-center gap-1">
                <Button
                  variant="ghost"
                  className={cn(
                    "h-auto min-h-9 flex-1 justify-start px-2.5 py-2 text-left font-normal",
                    activeSessionID === session.id && "bg-secondary",
                  )}
                  onClick={() => onSelectSession(session.id)}
                >
                  <span className="truncate text-xs">{session.title}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="shrink-0 opacity-0 transition-opacity focus-visible:opacity-100 group-hover/session:opacity-100"
                  aria-label={`Cerrar sesión: ${session.title}`}
                  title="Cerrar sesión"
                  onClick={(event) => {
                    event.stopPropagation();
                    onCloseSession(session.id);
                  }}
                >
                  <XIcon />
                </Button>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
      <Separator />
      <div className="p-2.5">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" className="h-11 w-full justify-start px-2" />
            }
          >
            <Avatar className="size-7">
              <AvatarFallback className="text-[10px]">ER</AvatarFallback>
            </Avatar>
            <span className="flex min-w-0 flex-1 flex-col items-start">
              <span className="text-xs font-medium">Espacio personal</span>
              <span className="text-[10px] text-muted-foreground">Este Mac</span>
            </span>
            <ChevronsUpDownIcon data-icon="inline-end" />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Proyecto actual</DropdownMenuLabel>
              <DropdownMenuItem>
                <FolderGit2Icon />
                opencode-browser
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={onOpenSettings}>
                <Settings2Icon />
                Preferencias y accesibilidad
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
