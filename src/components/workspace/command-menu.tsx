"use client";

import {
  Globe2Icon,
  PanelRightIcon,
  PlusIcon,
  RefreshCwIcon,
  Settings2Icon,
} from "lucide-react";
import { navigationItems } from "./data";
import type { WorkspaceView } from "./types";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";

export function CommandMenu({
  open,
  onOpenChange,
  onViewChange,
  onNewSession,
  onOpenSettings,
  onToggleBrowser,
  onRetry,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onViewChange: (view: WorkspaceView) => void;
  onNewSession: () => void;
  onOpenSettings: () => void;
  onToggleBrowser: () => void;
  onRetry: () => void;
}) {
  function run(action: () => void) {
    onOpenChange(false);
    action();
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Paleta de comandos"
      description="Busca vistas y acciones del espacio de trabajo"
    >
      <Command>
      <CommandInput placeholder="Escribe un comando o busca una vista…" />
      <CommandList>
        <CommandEmpty>No hay comandos coincidentes.</CommandEmpty>
        <CommandGroup heading="Acciones">
          <CommandItem onSelect={() => run(onNewSession)}>
            <PlusIcon />
            Nueva tarea
            <CommandShortcut>⌘ N</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(onOpenSettings)}>
            <Settings2Icon />
            Preferencias y accesibilidad
            <CommandShortcut>⌘ ,</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(onToggleBrowser)}>
            <PanelRightIcon />
            Mostrar u ocultar navegador
            <CommandShortcut>⌘ B</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(onRetry)}>
            <RefreshCwIcon />
            Comprobar conexión con OpenCode
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Vistas">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <CommandItem key={item.id} onSelect={() => run(() => onViewChange(item.id))}>
                <Icon />
                {item.label}
                {item.shortcut ? <CommandShortcut>⌘ {item.shortcut}</CommandShortcut> : null}
              </CommandItem>
            );
          })}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Navegador">
          <CommandItem onSelect={() => run(() => onViewChange("integrations"))}>
            <Globe2Icon />
            Configurar Playwright MCP
          </CommandItem>
        </CommandGroup>
      </CommandList>
      </Command>
    </CommandDialog>
  );
}
