# WiseAI LiveChat

Widget de ayuda logística con respuestas reutilizables y reproducción de voz opcional.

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

- `artifacts/wiseai-livechat/` — interfaz web adaptable, biblioteca de respuestas y reproducción de audio.
- `artifacts/api-server/src/routes/livechat.ts` — respuestas preparadas y síntesis de voz.
- `lib/api-spec/openapi.yaml` — contrato de la API compartida.

## Architecture decisions

- La asistencia muestra respuestas guardadas; no consulta un modelo de texto por cada mensaje.
- Deepgram solo sintetiza voz cuando la persona reproduce una respuesta; el audio se reutiliza en el navegador y se mantiene una caché limitada en el servidor.
- El retrato de Valentina es ilustrativo y no corresponde a un avatar 3D riggeado.

## Product

El widget ofrece Inicio, Mensajes y Ayuda, permite buscar respuestas por categoría y leer o escuchar guías predefinidas de cotizaciones, aduanas, embarques y documentos.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
