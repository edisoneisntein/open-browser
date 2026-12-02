"use client";

import {
  BellIcon,
  ChevronRightIcon,
  CommandIcon,
  PanelRightCloseIcon,
  PanelRightOpenIcon,
  SearchIcon,
  Settings2Icon,
} from "lucide-react";
import type { OpenCodeStatus } from "@/lib/contracts";
import type { WorkspaceProfile, WorkspaceProfileId, WorkspaceView } from "./types";
import { navigationItems } from "./data";
import { ProfileSelector } from "./profile-selector";
import { ServiceStatus } from "./service-status";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export function WorkspaceHeader({
  activeView,
  activeProfile,
  onProfileChange,
  status,
  checking,
  onRetry,
  onOpenCommands,
  onOpenSettings,
  onOpenRuns,
  browserVisible,
  onToggleBrowser,
}: {
  activeView: WorkspaceView;
  activeProfile: WorkspaceProfile;
  onProfileChange: (id: WorkspaceProfileId) => void;
  status: OpenCodeStatus;
  checking: boolean;
  onRetry: () => void;
  onOpenCommands: () => void;
  onOpenSettings: () => void;
  onOpenRuns: () => void;
  browserVisible: boolean;
  onToggleBrowser: () => void;
}) {
  const view = navigationItems.find((item) => item.id === activeView);

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background px-3">
      <div className="hidden min-w-0 items-center gap-1.5 text-sm sm:flex">
        <span className="text-muted-foreground">Local</span>
        <ChevronRightIcon className="size-3.5 text-muted-foreground" />
        <span className="truncate font-medium">{view?.label ?? "Agente"}</span>
      </div>
      <Separator orientation="vertical" className="mx-1 hidden h-5 sm:block" />
      <Button
        variant="outline"
        className="min-w-0 flex-1 justify-start text-muted-foreground sm:max-w-xs"
        onClick={onOpenCommands}
      >
        <SearchIcon data-icon="inline-start" />
        <span className="truncate">Buscar o ejecutar…</span>
        <span className="ml-auto hidden items-center gap-0.5 font-mono text-[10px] md:flex">
          <CommandIcon className="size-3" />K
        </span>
      </Button>
      <ProfileSelector activeProfile={activeProfile} onChange={onProfileChange} />
      <div className="ml-auto flex items-center gap-1">
        <div className="hidden md:block">
          <ServiceStatus status={status} checking={checking} onRetry={onRetry} compact />
        </div>
        <Button variant="ghost" size="icon" aria-label="Abrir ejecuciones" onClick={onOpenRuns}>
          <BellIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleBrowser}
          aria-label={browserVisible ? "Ocultar navegador" : "Mostrar navegador"}
          aria-pressed={browserVisible}
        >
          {browserVisible ? <PanelRightCloseIcon /> : <PanelRightOpenIcon />}
        </Button>
        <Button variant="ghost" size="icon" onClick={onOpenSettings} aria-label="Abrir preferencias">
          <Settings2Icon />
        </Button>
      </div>
    </header>
  );
}
