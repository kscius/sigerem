# SIGEREM

**Sistema Inteligente de Gestion de Recursos Municipales** — Gobierno del Estado de Puebla.

Monorepo MVP alineado con la documentacion canonica en `../Docs/` (React 19 + NestJS + PostgreSQL + Prisma).

## Requisitos

- [Node.js](https://nodejs.org/) 20+
- [pnpm](https://pnpm.io/) 9+
- [Docker](https://www.docker.com/) y Docker Compose (opcional, recomendado)

## Arranque con Docker

```bash
cp .env.example .env
docker compose up --build -d
```

Windows:

```powershell
.\scripts\docker-up.ps1
```

| Servicio | URL |
|----------|-----|
| Web | http://localhost:8081 |
| API | http://localhost:8001/api |
| Swagger | http://localhost:8001/api/docs |
| PostgreSQL (host) | localhost:5434 |

## Desarrollo local

```bash
cp .env.example .env
pnpm install

# Base de datos (solo servicio db)
docker compose up db -d

cd apps/api
pnpm exec prisma generate
pnpm exec prisma db push
pnpm exec prisma db seed
pnpm run dev
```

Si la base ya existia con `db push` y necesitas `migrate deploy`, ejecuta primero el baseline:

```powershell
# Windows — desde SIGEREM/
.\scripts\prisma-baseline.ps1
cd apps/api
pnpm exec prisma migrate deploy
```

```bash
# Linux/macOS
./scripts/prisma-baseline.sh
cd apps/api && npx prisma migrate deploy
```

Continuar desarrollo local:

```bash
cd apps/api
pnpm run dev

# En otra terminal
cd apps/web
pnpm run dev
```

Web en http://localhost:5173 · API en http://localhost:8001/api

## Usuarios demo (seed)

| Rol | Email | Password |
|-----|-------|----------|
| Admin | admin@sigerem.gob.mx | Sigerem2024! |
| Estatal | estatal@sigerem.gob.mx | Sigerem2024! |
| Municipal | municipal@sigerem.gob.mx | Sigerem2024! |

## Estructura

```
SIGEREM/
├── apps/
│   ├── api/          # NestJS 11 + Prisma
│   └── web/          # React 19 + Vite + Tailwind + shadcn/ui
│       └── src/
│           ├── features/     # Módulos por dominio (dashboard, programas, …)
│           ├── lib/          # api.ts, api-client, api-mappers, access
│           ├── hooks/        # use-async-data
│           ├── components/   # PageState, ui/, shared/
│           └── config/       # brand.ts, paleta institucional
├── docker-compose.yml
├── Docs/             # (en el workspace padre) PRD, RF/RNF, arquitectura
└── scripts/
```

## Frontend (`apps/web`)

Stack: React 19, Vite 7, Tailwind, shadcn/ui, Recharts, react-leaflet, react-hook-form + zod.

| Comando | Descripción |
|---------|-------------|
| `pnpm --filter @sigerem/web run dev` | Servidor de desarrollo (puerto 5173) |
| `pnpm --filter @sigerem/web run build` | Build de producción |
| `pnpm --filter @sigerem/web run lint` | Type-check (`tsc --noEmit`) |
| `pnpm --filter @sigerem/web run test` | Tests unitarios (Vitest) |
| `pnpm --filter @sigerem/web run test:e2e` | E2E Playwright (requiere stack en :8081 o `PLAYWRIGHT_BASE_URL`) |

### Variables de entorno (web)

| Variable | Default | Uso |
|----------|---------|-----|
| `VITE_API_URL` | `http://localhost:8001/api` | Base URL de la API REST |

### Módulos vs roles (navegación)

| Módulo | MUNICIPAL | ESTATAL | ADMIN |
|--------|:---------:|:-------:|:-----:|
| Dashboard | ✓ | ✓ | ✓ |
| Catálogo de programas | ✓ | ✓ | ✓ |
| Buscador inteligente | ✓ | ✓ | ✓ |
| Necesidades | ✓ | ✓ (lectura) | ✓ |
| Reportes ciudadanos | ✓ | ✓ | ✓ |
| Expedientes digitales | ✓ | ✓ | ✓ |
| Seguimiento estatal | — | ✓ | ✓ |
| Mapa territorial | ✓ | ✓ | ✓ |
| Asistente virtual | ✓ | ✓ | ✓ |
| Administración | — | — | ✓ |

La lógica de acceso vive en `apps/web/src/lib/access.ts`. La capa de datos usa `lib/api.ts` + `useAsyncData` + `PageState`.

## Módulos funcionales (v1)

1. Dashboard ejecutivo (KPIs, Recharts, urgencias, export CSV)
2. Catálogo de programas (tabs, tarjetas, detalle, form ADMIN)
3. Buscador inteligente (NLP + resultados + crear necesidad)
4. Registro de necesidades (kanban + lista)
5. Reportes ciudadanos (formulario, gráficos, recurrentes)
6. Expedientes digitales (lista, detalle, upload documentos, historial)
7. Seguimiento estatal (panel, alertas, asesores)
8. Mapa territorial (react-leaflet, marcadores por riesgo)
9. Asistente virtual (chat FAQ, chips sugerencias)
10. Administración (usuarios, municipios, catálogos, configuración)

## Documentacion relacionada

- `../Docs/01_PRD_SIGEREM_v1.md`
- `../Docs/03_Modelo_de_Datos.md`
- `../Docs/04_Arquitectura_Tecnica.md`
- `../Docs/_FUENTE_DE_VERDAD.md`

## Licencia

GPL-3.0 — ver [LICENSE](./LICENSE).
