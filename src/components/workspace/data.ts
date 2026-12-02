import {
  BlocksIcon,
  BotIcon,
  BracesIcon,
  FilesIcon,
  Globe2Icon,
  ListChecksIcon,
  MessagesSquareIcon,
  SearchIcon,
  WorkflowIcon,
} from "lucide-react";
import type { NavigationItem, WorkflowDefinition } from "./types";

export const navigationItems: NavigationItem[] = [
  {
    id: "chat",
    label: "Agente",
    description: "Conversación y control del navegador",
    icon: MessagesSquareIcon,
    shortcut: "1",
  },
  {
    id: "workflows",
    label: "Workflows",
    description: "Automatizaciones reutilizables",
    icon: WorkflowIcon,
    shortcut: "2",
  },
  {
    id: "files",
    label: "Archivos",
    description: "Proyecto, editor y cambios",
    icon: FilesIcon,
    shortcut: "3",
  },
  {
    id: "runs",
    label: "Ejecuciones",
    description: "Tareas, trazas y checkpoints",
    icon: ListChecksIcon,
    shortcut: "4",
  },
  {
    id: "integrations",
    label: "Integraciones",
    description: "MCP, modelos y permisos",
    icon: BlocksIcon,
  },
];

export const workflows: WorkflowDefinition[] = [
  {
    id: "research",
    title: "Investigación comparativa",
    description: "Contrasta fuentes, extrae hallazgos y prepara una síntesis con referencias.",
    prompt:
      "Investiga el tema que te indique, compara al menos tres fuentes fiables y presenta una síntesis con enlaces y diferencias relevantes.",
    category: "Navegación",
    steps: 6,
    icon: SearchIcon,
  },
  {
    id: "extraction",
    title: "Extracción estructurada",
    description: "Convierte el contenido de una página en datos JSON listos para reutilizar.",
    prompt:
      "Abre la página que te proporcione, identifica los datos principales y devuélvelos en JSON con una estructura consistente.",
    category: "Datos",
    steps: 4,
    icon: BracesIcon,
  },
  {
    id: "audit",
    title: "Auditoría de accesibilidad",
    description: "Revisa navegación por teclado, contraste, nombres accesibles y estados de foco.",
    prompt:
      "Audita la accesibilidad de la página indicada siguiendo WCAG 2.2. Resume primero los problemas bloqueantes e incluye pasos para reproducirlos.",
    category: "Desarrollo",
    steps: 8,
    icon: ListChecksIcon,
  },
  {
    id: "browser-task",
    title: "Tarea web supervisada",
    description: "Ejecuta una secuencia en Chromium con confirmación antes de acciones sensibles.",
    prompt:
      "Realiza la tarea web que te describa. Explica el plan, ejecútala paso a paso y detente para pedir confirmación antes de enviar formularios o compartir datos.",
    category: "Navegación",
    steps: 5,
    icon: Globe2Icon,
  },
];

export const defaultActivity = [
  {
    id: "local-ready",
    title: "Frontend local iniciado",
    detail: "Next.js · interfaz de trabajo",
    timestamp: new Date().toISOString(),
    status: "success" as const,
    tool: "local",
  },
  {
    id: "browser-ready",
    title: "Playwright MCP configurado",
    detail: "Chromium con perfil aislado · inicio bajo demanda",
    timestamp: new Date().toISOString(),
    status: "success" as const,
    tool: "browser",
  },
];

export const assistantIdentity = {
  name: "OpenCode",
  role: "Agente local",
  icon: BotIcon,
};
