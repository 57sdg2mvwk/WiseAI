# WiseAI Operaciones

Widget de ayuda logística con respuestas reutilizables en texto; la interfaz actual no reproduce voz.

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
- La interfaz actual es solo texto. Si se añaden audios, serán clips predefinidos asociados a guías específicas; no se sintetizarán durante cada consulta.
- Valentina usa un retrato renderizado con microanimación CSS de parpadeo; no es un modelo 3D riggeado con captura facial.

## Product

El widget se presenta como el asistente WiseAI de operaciones logísticas, no como un LiveChat genérico.

El widget ofrece Inicio, Mensajes y Soporte, permite buscar respuestas por categoría y consultar guías predefinidas de cotizaciones, aduanas, embarques y documentos.

La conversación de Mensajes usa coincidencia local con respuestas guardadas; las consultas sin guía reciben un aviso explícito.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
