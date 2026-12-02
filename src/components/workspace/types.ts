import type { LucideIcon } from "lucide-react";
import type { PromptProfile } from "@/lib/contracts";

export type WorkspaceProfileId = "general" | "frontend" | "cinema";
export type WorkspaceProfileLayout = "browser" | "storyboard";

export type WorkspaceProfile = PromptProfile & {
  id: WorkspaceProfileId;
  description: string;
  tools: string[];
  layout: WorkspaceProfileLayout;
  icon: LucideIcon;
  handoff?: {
    target: WorkspaceProfileId;
    label: string;
  };
};

export type WorkspaceView =
  | "chat"
  | "workflows"
  | "files"
  | "runs"
  | "integrations";

export type NavigationItem = {
  id: WorkspaceView;
  label: string;
  description: string;
  icon: LucideIcon;
  shortcut?: string;
};

export type WorkflowDefinition = {
  id: string;
  title: string;
  description: string;
  prompt: string;
  category: "Navegación" | "Datos" | "Desarrollo";
  steps: number;
  icon: LucideIcon;
};

export type ActivityEntry = {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  status: "running" | "success" | "error" | "pending";
  tool?: string;
};

export type WorkspacePreferences = {
  theme: "dark" | "light";
  density: "compact" | "comfortable";
  largeTargets: boolean;
  reduceMotion: boolean;
  readResponses: boolean;
  speechRate: number;
};
