"use client";

import {
  AudioLinesIcon,
  CheckIcon,
  ContrastIcon,
  GaugeIcon,
  KeyboardIcon,
  ShieldCheckIcon,
  TextCursorInputIcon,
} from "lucide-react";
import type { WorkspacePreferences } from "./types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export function SettingsDialog({
  open,
  onOpenChange,
  preferences,
  onChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preferences: WorkspacePreferences;
  onChange: (preferences: WorkspacePreferences) => void;
}) {
  function update<K extends keyof WorkspacePreferences>(
    key: K,
    value: WorkspacePreferences[K],
  ) {
    onChange({ ...preferences, [key]: value });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Preferencias y accesibilidad</DialogTitle>
          <DialogDescription>
            Personaliza cómo interactúas con el espacio sin renunciar a ninguna función avanzada.
            Los cambios se guardan en este navegador.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="interface">
          <TabsList className="w-full">
            <TabsTrigger value="interface" className="flex-1">Interfaz</TabsTrigger>
            <TabsTrigger value="voice" className="flex-1">Voz</TabsTrigger>
            <TabsTrigger value="safety" className="flex-1">Seguridad</TabsTrigger>
          </TabsList>
          <TabsContent value="interface" className="pt-4">
            <FieldGroup>
              <FieldSet>
                <FieldTitle>Tema</FieldTitle>
                <FieldDescription>Selecciona la apariencia del espacio de trabajo.</FieldDescription>
                <ToggleGroup
                  multiple={false}
                  value={[preferences.theme]}
                  onValueChange={(values) => {
                    const value = values[0];
                    if (value === "dark" || value === "light") update("theme", value);
                  }}
                  aria-label="Tema de la interfaz"
                >
                  <ToggleGroupItem value="dark">Oscuro</ToggleGroupItem>
                  <ToggleGroupItem value="light">Claro</ToggleGroupItem>
                </ToggleGroup>
              </FieldSet>
              <Separator />
              <FieldSet>
                <FieldTitle>Densidad</FieldTitle>
                <FieldDescription>Ajusta el espacio entre paneles y controles.</FieldDescription>
                <ToggleGroup
                  multiple={false}
                  value={[preferences.density]}
                  onValueChange={(values) => {
                    const value = values[0];
                    if (value === "compact" || value === "comfortable") {
                      update("density", value);
                    }
                  }}
                  aria-label="Densidad de la interfaz"
                >
                  <ToggleGroupItem value="compact">Compacta</ToggleGroupItem>
                  <ToggleGroupItem value="comfortable">Cómoda</ToggleGroupItem>
                </ToggleGroup>
              </FieldSet>
              <Separator />
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor="large-targets">
                    <TextCursorInputIcon />
                    Objetivos táctiles ampliados
                  </FieldLabel>
                  <FieldDescription>
                    Aumenta el área interactiva sin cambiar la información disponible.
                  </FieldDescription>
                </FieldContent>
                <Switch
                  id="large-targets"
                  checked={preferences.largeTargets}
                  onCheckedChange={(checked) => update("largeTargets", checked)}
                />
              </Field>
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor="reduce-motion">
                    <GaugeIcon />
                    Reducir movimiento
                  </FieldLabel>
                  <FieldDescription>Minimiza animaciones y transiciones no esenciales.</FieldDescription>
                </FieldContent>
                <Switch
                  id="reduce-motion"
                  checked={preferences.reduceMotion}
                  onCheckedChange={(checked) => update("reduceMotion", checked)}
                />
              </Field>
            </FieldGroup>
          </TabsContent>
          <TabsContent value="voice" className="pt-4">
            <FieldGroup>
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor="read-responses">
                    <AudioLinesIcon />
                    Leer respuestas completadas
                  </FieldLabel>
                  <FieldDescription>
                    Usa la síntesis de voz del navegador cuando el agente termine una respuesta.
                  </FieldDescription>
                </FieldContent>
                <Switch
                  id="read-responses"
                  checked={preferences.readResponses}
                  onCheckedChange={(checked) => update("readResponses", checked)}
                />
              </Field>
              <Separator />
              <Field>
                <FieldLabel htmlFor="speech-rate">Velocidad de lectura</FieldLabel>
                <FieldDescription>{preferences.speechRate.toFixed(1)}× · rango de 0.6× a 1.6×</FieldDescription>
                <Slider
                  id="speech-rate"
                  min={0.6}
                  max={1.6}
                  step={0.1}
                  value={[preferences.speechRate]}
                  onValueChange={(value) => {
                    const next = Array.isArray(value) ? value[0] : value;
                    if (typeof next === "number") update("speechRate", next);
                  }}
                />
              </Field>
              <div className="rounded-lg border bg-muted/40 p-3 text-sm leading-relaxed text-muted-foreground">
                El dictado usa las capacidades de reconocimiento disponibles en tu navegador. La
                lectura no envía el texto a un servicio externo desde esta aplicación.
              </div>
            </FieldGroup>
          </TabsContent>
          <TabsContent value="safety" className="pt-4">
            <FieldGroup>
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel><ShieldCheckIcon />Acciones sensibles</FieldLabel>
                  <FieldDescription>
                    Compras, publicaciones, borrados, envíos de formularios y credenciales requieren
                    confirmación. Esta protección no se desactiva desde las preferencias visuales.
                  </FieldDescription>
                </FieldContent>
                <CheckIcon aria-label="Protección activa" />
              </Field>
              <Separator />
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel><KeyboardIcon />Navegación completa</FieldLabel>
                  <FieldDescription>
                    Paleta de comandos con ⌘/Ctrl + K, objetivos de foco visibles y paneles
                    redimensionables compatibles con teclado.
                  </FieldDescription>
                </FieldContent>
                <KeyboardIcon aria-hidden="true" />
              </Field>
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel><ContrastIcon />Contraste y significado</FieldLabel>
                  <FieldDescription>
                    Los estados se comunican con texto e iconos además de color.
                  </FieldDescription>
                </FieldContent>
                <ContrastIcon aria-hidden="true" />
              </Field>
            </FieldGroup>
          </TabsContent>
        </Tabs>
        <DialogFooter>
          <DialogClose render={<Button />}>Listo</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
