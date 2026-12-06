# WiseAI Operaciones

Widget de ayuda logística con respuestas reutilizables en texto y avisos breves de nuevos mensajes; no reproduce voz.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/wiseai-livechat/` — interfaz web adaptable, biblioteca de respuestas y conversación de texto.
- `artifacts/api-server/src/routes/livechat.ts` — respuestas preparadas; la síntesis de voz no se usa en la interfaz actual.
- `lib/api-spec/openapi.yaml` — contrato de la API compartida.

## Architecture decisions

- El chat responde en texto desde las guías guardadas, sin generar una respuesta nueva con IA por mensaje.
- Las respuestas nuevas emiten un tono breve y no verbal; el chat no convierte sus respuestas en voz. Si se añaden audios de respuesta, serán clips predefinidos asociados a guías específicas.
- Stephanie usa un retrato renderizado con microanimaciones CSS de parpadeo y profundidad visual 3D; no es un modelo 3D riggeado ni usa captura facial.

## Product

El widget se presenta como el asistente WiseAI de operaciones logísticas, no como un LiveChat genérico.

El widget ofrece Inicio, Mensajes y Soporte, permite buscar respuestas por categoría y consultar guías predefinidas de cotizaciones, aduanas, embarques y documentos.

Stephanie es la ejecutiva IA de WiseAI. César y Edgard están disponibles de lunes a viernes, de 09:00 a 18:00 en la zona horaria `America/Mexico_City`.

La conversación de Mensajes usa coincidencia local con respuestas guardadas; las consultas sin guía reciben un aviso explícito.

## User preferences

- Mantener el encabezado oscuro y de alto contraste, pero usar superficies claras y cálidas en Mensajes; no oscurecer toda la conversación. El verde debe ser un acento, no dominar la interfaz.
- El encabezado debe mostrar las iniciales C, E y S; no debe mostrar una foto de Stephanie arriba.
- Mantener el widget móvil flotante y compacto; no ampliarlo a pantalla completa sin indicación.
- Mantener a Stephanie rubia, profesional y con retrato nítido; evitar filtros o transformaciones que difuminen su rostro.

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
