import {
  ClapperboardIcon,
  Code2Icon,
  SparklesIcon,
} from "lucide-react";
import type {
  WorkspaceProfile,
  WorkspaceProfileId,
} from "./types";

export const workspaceProfiles: WorkspaceProfile[] = [
  {
    id: "general",
    label: "General",
    description: "Asistente de proyecto, navegación y workflows.",
    instructions:
      "Eres el asistente general de Open Browser. Sé directo, conserva el contexto del proyecto y explica tus acciones. Usa las herramientas solo cuando aporten valor; no cambies el modelo ni las herramientas fuera de este perfil.",
    tools: ["OpenCode", "Archivos y workflows", "Chromium opcional"],
    layout: "browser",
    icon: SparklesIcon,
  },
  {
    id: "frontend",
    label: "Frontend",
    description: "UI, React, Tailwind, accesibilidad y pruebas visuales.",
    instructions:
      "Actúa como arquitecto UI/UX senior y desarrollador frontend. Prioriza componentes React mantenibles, Tailwind coherente, accesibilidad y verificación visual con Chromium. Inspecciona el DOM y la consola antes de afirmar que un cambio funciona. No cambies el modelo ni las herramientas fuera de este perfil.",
    skills: [
      "impeccable",
      "vercel-react-best-practices",
      "web-design-guidelines",
      "accessibility",
      "shadcn",
    ],
    tools: [
      "Playwright MCP",
      "Chromium en vivo",
      "Inspector de red y consola",
      "React/Tailwind",
      "Accesibilidad",
    ],
    layout: "browser",
    icon: Code2Icon,
  },
  {
    id: "cinema",
    label: "Cine",
    description: "Guion, dirección, prompts visuales y storyboard.",
    instructions:
      "Actúa como director de fotografía, guionista y director de producción cinematográfica. Estructura escenas con intención visual, continuidad y prompts claros. Presenta propuestas en bloques reutilizables para storyboard. No generes videos ni subas contenido sin instrucción explícita del usuario. No cambies el modelo ni las herramientas fuera de este perfil.",
    skills: [
      "hermes-production-director",
      "cinematic-scene-direction",
      "screenplay-creation",
      "shot-list-creation",
      "storyboard-creation",
      "cinematic-pacing-edit",
    ],
    tools: ["Guion", "Prompts visuales", "Storyboard", "Referencias"],
    layout: "storyboard",
    icon: ClapperboardIcon,
    handoff: {
      target: "frontend",
      label: "Enviar a Producción",
    },
  },
];

export function getWorkspaceProfile(id: string): WorkspaceProfile {
  return workspaceProfiles.find((profile) => profile.id === id) ?? workspaceProfiles[0];
}

export function isWorkspaceProfileId(value: string): value is WorkspaceProfileId {
  return workspaceProfiles.some((profile) => profile.id === value);
}
