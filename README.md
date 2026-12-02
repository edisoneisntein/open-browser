# Open Browser

Espacio de trabajo local y avanzado para usar OpenCode V2 y automatizar Chromium mediante Playwright MCP. Incluye una interfaz moderna, accesible y adaptable a escritorio y móvil.

Repositorio: [edisoneisntein/open-browser](https://github.com/edisoneisntein/open-browser)

## Requisitos

- macOS (la primera versión está pensada para ejecución local).
- Node.js 20 o posterior y Bun.
- OpenCode V2 con un proveedor de modelos configurado.
- Chromium para Playwright MCP; el paquete puede instalarlo bajo demanda si no está disponible.

## Arranque

```bash
bun install
bun run dev -- --hostname 127.0.0.1 --port 3000
```

Abre `http://127.0.0.1:3000`.

El backend descubre o inicia el servicio local de OpenCode con `Service.ensure()` y conserva su autenticación dentro del proceso Node. No expone credenciales del servicio al frontend.

## Incluido en esta iteración

- Frontend Next.js 16, React 19, TypeScript y Tailwind CSS 4.
- Componentes fuente de shadcn/ui y Base UI.
- Paneles redimensionables, vistas para agente, workflows, archivos, ejecuciones e integraciones.
- Chat con posición de lectura preservada, streaming y detención de ejecuciones.
- Sesiones reales de OpenCode y mensajes sanitizados.
- Eventos locales mediante Server-Sent Events.
- Playwright MCP `0.0.86` configurado en `opencode.jsonc` con perfil aislado.
- Estado real de OpenCode y servidores MCP.
- Plantillas de workflows que se cargan en el editor sin consumir el modelo automáticamente.
- Dictado según soporte del navegador y lectura mediante síntesis de voz.
- Tema oscuro/claro, densidad, objetivos ampliados y movimiento reducido persistentes.
- Paleta de comandos y atajos de teclado.
- Diseño adaptado a móvil con navegador en hoja lateral.
- `robots.txt` que impide indexación de la aplicación local.

## Pendiente para siguientes iteraciones

- Visualización en vivo de páginas y capturas de Playwright.
- Explorador, editor y diffs conectados a la API de archivos.
- Editor visual de workflows y ejecuciones programadas.
- Consola, red y checkpoints completos del navegador.
- Pruebas automatizadas unitarias y E2E permanentes.

## Scripts

```bash
bun run dev       # desarrollo
bun run build     # build de producción
bun run lint      # ESLint
bunx tsc --noEmit # tipos
bunx next typegen # tipos de rutas de Next
```

## Endpoints locales

- `GET /api/opencode/status`
- `GET /api/opencode/sessions`
- `POST /api/opencode/sessions`
- `GET /api/opencode/sessions/:id/messages`
- `POST /api/opencode/sessions/:id/prompt`
- `POST /api/opencode/sessions/:id/interrupt`
- `GET /api/opencode/mcp`
- `GET /api/opencode/events` (SSE)

## Seguridad

- La autenticación de OpenCode permanece en el backend.
- Las instrucciones del sistema y metadatos internos no se devuelven al frontend.
- Playwright usa perfiles aislados; las cookies desaparecen al cerrar la sesión.
- Las acciones sensibles deben requerir supervisión: credenciales, pagos, publicaciones, borrados y formularios.
- No expongas el servidor de desarrollo ni el servicio OpenCode directamente a internet.

## Verificación actual

- Build de producción correcto.
- TypeScript y ESLint sin errores.
- Lighthouse: 100/100 en accesibilidad, buenas prácticas y SEO en temas oscuro y claro.
- Comprobación visual e interactiva en escritorio y móvil.
