"use client";

import { useEffect, useState } from "react";
import { GitBranchIcon, RadioIcon } from "lucide-react";
import { useOpenCode } from "@/hooks/use-opencode";
import type { WorkspacePreferences, WorkspaceProfileId, WorkspaceView } from "./types";
import { navigationItems } from "./data";
import { getWorkspaceProfile, isWorkspaceProfileId } from "./profiles";
import { AppSidebar } from "./app-sidebar";
import { WorkspaceHeader } from "./workspace-header";
import { ChatPanel } from "./chat-panel";
import { BrowserPanel } from "./browser-panel";
import { StoryboardPanel } from "./storyboard-panel";
import { ActivityInspector } from "./activity-inspector";
import { CommandMenu } from "./command-menu";
import { SettingsDialog } from "./settings-dialog";
import {
  FilesPanel,
  IntegrationsPanel,
  RunsPanel,
  WorkflowsPanel,
} from "./views";
import { Button } from "@/components/ui/button";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { cn } from "cn";

const PREFERENCES_KEY = "open-browser.preferences.v1";
const PROFILE_KEY = "open-browser.profile.v1";
const defaultPreferences: WorkspacePreferences = {
  theme: "dark",
  density: "compact",
  largeTargets: false,
  reduceMotion: false,
  readResponses: false,
  speechRate: 1,
};

export function Workspace() {
  const opencode = useOpenCode();
  const { startNewSession } = opencode;
  const [activeView, setActiveView] = useState<WorkspaceView>("chat");
  const [activeProfileId, setActiveProfileId] = useState<WorkspaceProfileId>("general");
  const activeProfile = getWorkspaceProfile(activeProfileId);
  const [browserVisible, setBrowserVisible] = useState(true);
  const [browserSheetOpen, setBrowserSheetOpen] = useState(false);
  const [commandsOpen, setCommandsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [draftSeed, setDraftSeed] = useState<{ id: number; text: string }>();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const stored = window.localStorage.getItem(PREFERENCES_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as Partial<WorkspacePreferences>;
          setPreferences({ ...defaultPreferences, ...parsed });
        }
      } catch {
        window.localStorage.removeItem(PREFERENCES_KEY);
      } finally {
        setPreferencesLoaded(true);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!preferencesLoaded) return;
    window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
    const root = document.documentElement;
    root.classList.toggle("dark", preferences.theme === "dark");
    root.dataset.density = preferences.density;
    root.dataset.targets = preferences.largeTargets ? "large" : "default";
    root.dataset.motion = preferences.reduceMotion ? "reduced" : "full";
  }, [preferences, preferencesLoaded]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const stored = window.localStorage.getItem(PROFILE_KEY);
      if (stored && isWorkspaceProfileId(stored)) setActiveProfileId(stored);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(PROFILE_KEY, activeProfileId);
  }, [activeProfileId]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const modifier = event.metaKey || event.ctrlKey;
      if (!modifier) return;
      const key = event.key.toLowerCase();
      if (key === "k") {
        event.preventDefault();
        setCommandsOpen((open) => !open);
      } else if (key === "n") {
        event.preventDefault();
        startNewSession();
        setActiveView("chat");
      } else if (key === "b") {
        event.preventDefault();
        setBrowserVisible((visible) => !visible);
      } else if (event.key === ",") {
        event.preventDefault();
        setSettingsOpen(true);
      } else if (["1", "2", "3", "4"].includes(key)) {
        event.preventDefault();
        const view = navigationItems[Number(key) - 1];
        if (view) setActiveView(view.id);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [startNewSession]);

  function toggleBrowser() {
    if (window.matchMedia("(max-width: 1023px)").matches) {
      setBrowserSheetOpen(true);
    } else {
      setBrowserVisible((visible) => !visible);
    }
  }

  function useWorkflow(prompt: string) {
    setDraftSeed({ id: Date.now(), text: prompt });
    setActiveView("chat");
  }

  function selectProfile(profileID: WorkspaceProfileId) {
    setActiveProfileId(profileID);
    setActiveView("chat");
  }

  function handoffProfile(text: string) {
    const target = activeProfile.handoff?.target;
    if (!target) return;
    setActiveProfileId(target);
    setDraftSeed({ id: Date.now(), text });
    setActiveView("chat");
  }

  async function selectSession(sessionID: string) {
    try {
      await opencode.selectSession(sessionID);
      setActiveView("chat");
    } catch (error) {
      toast.add({
        type: "error",
        title: "No se pudo abrir la sesión",
        description: error instanceof Error ? error.message : "Inténtalo de nuevo.",
      });
    }
  }

  async function closeSession(sessionID: string) {
    const session = opencode.sessions.find((item) => item.id === sessionID);
    const title = session?.title ?? sessionID;
    if (!window.confirm(`¿Cerrar sesión “${title}”? Esta acción no se puede deshacer.`)) return;

    try {
      await opencode.closeSession(sessionID);
      setActiveView("chat");
      toast.add({
        type: "success",
        title: "Sesión cerrada",
        description: title,
      });
    } catch (error) {
      toast.add({
        type: "error",
        title: "No se pudo cerrar la sesión",
        description: error instanceof Error ? error.message : "Inténtalo de nuevo.",
      });
    }
  }

  function renderView() {
    if (activeView === "workflows") return <WorkflowsPanel onRun={useWorkflow} />;
    if (activeView === "files") return <FilesPanel directory={opencode.status.directory} />;
    if (activeView === "runs") return <RunsPanel activity={opencode.activity} />;
    if (activeView === "integrations") {
      return (
        <IntegrationsPanel
          status={opencode.status}
          checking={opencode.checking}
          onRetry={() => void opencode.refreshStatus()}
          playwright={opencode.mcpServers.find((server) => server.name === "playwright")}
        />
      );
    }
    return (
      <ChatPanel
        key={draftSeed?.id ?? opencode.activeSessionID ?? "new-session"}
        messages={opencode.messages}
        running={opencode.running}
        onSend={(text) => opencode.sendPrompt(text, activeProfile)}
        onInterrupt={opencode.interrupt}
        readResponses={preferences.readResponses}
        speechRate={preferences.speechRate}
        draftSeed={draftSeed}
        profile={activeProfile}
        onHandoff={handoffProfile}
      />
    );
  }

  const header = (
    <WorkspaceHeader
      activeView={activeView}
      activeProfile={activeProfile}
      onProfileChange={selectProfile}
      status={opencode.status}
      checking={opencode.checking}
      onRetry={() => void opencode.refreshStatus()}
      onOpenCommands={() => setCommandsOpen(true)}
      onOpenSettings={() => setSettingsOpen(true)}
      onOpenRuns={() => setActiveView("runs")}
      browserVisible={browserVisible}
      onToggleBrowser={toggleBrowser}
    />
  );

  return (
    <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-background text-foreground">
      <a
        href="#workspace-content"
        className="sr-only z-50 bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:absolute"
      >
        Saltar al contenido principal
      </a>
      <div id="workspace-content" tabIndex={-1} className="flex min-h-0 flex-1 flex-col">
      <div className="hidden min-h-0 flex-1 lg:block">
        <ResizablePanelGroup orientation="horizontal">
          <ResizablePanel defaultSize="18%" minSize="14%" maxSize="25%">
            <AppSidebar
              activeView={activeView}
              onViewChange={setActiveView}
              sessions={opencode.sessions}
              activeSessionID={opencode.activeSessionID}
              onSelectSession={(id) => void selectSession(id)}
              onCloseSession={(id) => void closeSession(id)}
              onNewSession={() => {
                opencode.startNewSession();
                setActiveView("chat");
              }}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          </ResizablePanel>
          <ResizableHandle withHandle aria-label="Cambiar anchura de la barra lateral" />
          <ResizablePanel defaultSize="82%" minSize="60%">
            <div className="flex h-full min-h-0 flex-col">
              {header}
              <main className="min-h-0 flex-1">
                <ResizablePanelGroup orientation="horizontal">
                  <ResizablePanel defaultSize={browserVisible ? "64%" : "100%"} minSize="38%">
                    {renderView()}
                  </ResizablePanel>
                  {browserVisible ? (
                    <>
                      <ResizableHandle withHandle aria-label="Cambiar anchura del navegador" />
                      <ResizablePanel defaultSize="36%" minSize="24%" maxSize="48%">
                        <ResizablePanelGroup orientation="vertical">
                          <ResizablePanel defaultSize="68%" minSize="35%">
                            {activeProfile.layout === "storyboard" ? (
                              <StoryboardPanel messages={opencode.messages} />
                            ) : (
                              <BrowserPanel playwright={opencode.mcpServers.find((server) => server.name === "playwright")} />
                            )}
                          </ResizablePanel>
                          <ResizableHandle withHandle aria-label="Cambiar altura del inspector" />
                          <ResizablePanel defaultSize="32%" minSize="20%" maxSize="50%">
                            <ActivityInspector activity={opencode.activity} />
                          </ResizablePanel>
                        </ResizablePanelGroup>
                      </ResizablePanel>
                    </>
                  ) : null}
                </ResizablePanelGroup>
              </main>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:hidden">
        {header}
        <nav aria-label="Vistas del espacio" className="flex shrink-0 gap-1 overflow-x-auto border-b p-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.id}
                variant={activeView === item.id ? "secondary" : "ghost"}
                size="sm"
                className={cn("shrink-0", activeView !== item.id && "text-muted-foreground")}
                onClick={() => setActiveView(item.id)}
                aria-current={activeView === item.id ? "page" : undefined}
              >
                <Icon data-icon="inline-start" />
                {item.label}
              </Button>
            );
          })}
        </nav>
        <main className="min-h-0 flex-1">
          {renderView()}
        </main>
      </div>
      </div>

      <footer className="flex h-6 shrink-0 items-center gap-3 border-t bg-sidebar px-3 font-mono text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <RadioIcon className="size-3" />
          {opencode.status.connected ? "OpenCode conectado" : "Modo local"}
        </span>
        <span className="hidden items-center gap-1 sm:flex">
          <GitBranchIcon className="size-3" />
          main
        </span>
        <span className="ml-auto truncate">Node backend · credenciales aisladas</span>
      </footer>

      <CommandMenu
        open={commandsOpen}
        onOpenChange={setCommandsOpen}
        onViewChange={setActiveView}
        onNewSession={() => {
          opencode.startNewSession();
          setActiveView("chat");
        }}
        onOpenSettings={() => setSettingsOpen(true)}
        onToggleBrowser={toggleBrowser}
        onRetry={() => void opencode.refreshStatus()}
      />
      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        preferences={preferences}
        onChange={setPreferences}
      />
      <Sheet open={browserSheetOpen} onOpenChange={setBrowserSheetOpen}>
        <SheetContent side="right" className="w-full max-w-full gap-0 p-0 sm:max-w-2xl">
          <SheetHeader className="sr-only">
            <SheetTitle>Navegador automatizado</SheetTitle>
            <SheetDescription>Vista y configuración de Chromium</SheetDescription>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-hidden pt-10">
            {activeProfile.layout === "storyboard" ? (
              <StoryboardPanel messages={opencode.messages} />
            ) : (
              <BrowserPanel playwright={opencode.mcpServers.find((server) => server.name === "playwright")} />
            )}
          </div>
          <div className="h-[38%] shrink-0 overflow-hidden border-t">
            <ActivityInspector activity={opencode.activity} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
