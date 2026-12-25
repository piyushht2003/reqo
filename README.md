# reqo.

**Send. Inspect. Debug.**

A modern, lightweight, browser-based API testing and development workspace with an editorial obsidian-black landing page and a compact desktop-style API workspace.

---

## Routes

| Path | Description |
| --- | --- |
| `/` | Editorial product landing page (General Sans, Satoshi, JetBrains Mono + GSAP/ScrollTrigger/Lenis) |
| `/workspace` | Full-viewport API testing workspace (Geist Sans + Geist Mono + custom Monaco themes) |
| `/docs` | Keyboard shortcuts, SSRF security notes, environment variables, and cURL utilities |

---

## Technology Stack

- **Frontend (`apps/web`):** React 19, Vite, TypeScript, Tailwind CSS v4, Zustand (`persist`), React Router, Monaco Editor, Lucide React, Geist Sans & Mono (workspace), General Sans / Satoshi / JetBrains Mono + GSAP / ScrollTrigger / Lenis (landing page only)
- **Backend (`apps/server`):** Node.js, Express 5, TypeScript, Zod, Helmet, CORS, Express Rate Limit, native `node:http`/`node:https` execution engine, native `scrypt` + HMAC-SHA256 auth utilities, PostgreSQL Prisma schema (`prisma/schema.prisma`)
- **Shared (`packages/shared`):** Types, Zod schemas, URL/query sync helpers, `{{VARIABLE}}` interpolation, cURL generator/safe parser, collection JSON export/import
- **Testing:** Vitest, React Testing Library, Supertest

---

## Monorepo Structure

```text
reqo/
├── apps/
│   ├── web/
│   │   └── src/
│   │       ├── components/         # ConfirmDialog, KeyValueEditor
│   │       ├── features/
│   │       │   ├── landing/        # LandingNavbar, ProductCloseups, InteractiveDemo, landing.css
│   │       │   └── workspace/      # TopBar, ActivityRail, Sidebar, Tabs, RequestBar, Config, Response, History, Environments, CommandPalette, CurlModal, StatusBar
│   │       ├── lib/                # Monaco themes, method badge helpers
│   │       ├── pages/              # LandingPage, WorkspacePage, DocsPage
│   │       ├── services/           # /api/execute client with AbortController
│   │       └── stores/             # Zustand stores (tabs, workspace, collections, theme)
│   └── server/
│       ├── prisma/schema.prisma    # PostgreSQL relational schema
│       └── src/
│           ├── config/             # Zod-validated env config
│           ├── middleware/         # errorHandler, requireAuth
│           ├── routes/             # /api/health, /api/demo, /api/execute, /api/auth/*
│           ├── services/           # security.ts (SSRF + DNS pinning), executor.ts
│           └── utils/              # auth.ts (scrypt + HMAC session tokens)
├── packages/shared/                # Shared types, schemas, env, cURL, export/import utilities
├── .env.example
├── eslint.config.mjs
├── package.json
└── tsconfig.base.json
```

---

## Getting Started

```bash
npm install
cp .env.example .env
npm run dev
```

- Landing page: `http://localhost:5173/`
- Workspace: `http://localhost:5173/workspace`
- Docs: `http://localhost:5173/docs`
- Backend health check: `http://localhost:3001/api/health`

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Build `@reqo/shared`, then run shared watch + server + web dev servers |
| `npm run typecheck` | Type-check all workspaces |
| `npm run lint` | Run ESLint across the monorepo |
| `npm run test` | Run Vitest suites across all workspaces |
| `npm run build` | Build production bundles for all workspaces |

## API Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/demo` | Lists allowlisted public demo endpoints |
| `POST` | `/api/demo` | Executes an allowlisted demo endpoint (never accepts arbitrary URLs) |
| `POST` | `/api/execute` | Executes a validated HTTP request with SSRF protections, DNS pinning, redirect validation, TLS verification, timeout, and size limits |
| `GET` | `/api/auth/status` | Reports whether `DATABASE_URL` + `SESSION_SECRET` are configured |
| `POST` | `/api/auth/register` | Validates registration payload (returns `503` in guest-only mode) |
| `POST` | `/api/auth/login` | Validates login payload (returns `503` in guest-only mode) |
| `POST` | `/api/auth/logout` | Clears session cookie |
| `GET` | `/api/auth/me` | Returns authenticated user payload (`requireAuth`) |

## Security Highlights

- **SSRF & DNS Rebinding Protection:** Hosted mode (`ALLOW_LOCAL_TARGETS=false`) blocks loopback, private, CGNAT, link-local / cloud metadata (`169.254.169.254`), multicast, reserved IPv4, and loopback/ULA/link-local/IPv4-mapped IPv6 addresses. DNS is resolved and pinned inside a custom lookup function.
- **Redirect & TLS Safety:** Redirects are followed manually (max 5 hops) with full SSRF re-validation and cross-origin `Authorization` stripping. TLS certificate verification is never disabled.
- **Safe Utilities:** Imported cURL commands are parsed purely into request fields (never executed in a shell). Collection JSON exports strip secret auth credentials and sensitive header values by default.
- **HTML Preview Sandboxing:** Untrusted HTML responses preview inside `<iframe sandbox="">`.

## Status & Known Limitations

- [x] Phase 0 — Monorepo architecture & setup
- [x] Phase 1 — Workspace foundation
- [x] Phase 2 — Real HTTP execution engine + SSRF security
- [x] Phase 3 — Local guest persistence, environment variable editor & `{{VAR}}` interpolation, history search/filters
- [x] Phase 4 — Prisma PostgreSQL schema & native crypto auth foundation (live DB sync requires connecting PostgreSQL and running migrations)
- [x] Phase 5 — cURL generator/safe parser & collection JSON export/import UI
- [x] Phase 6 — Editorial landing page (`/`), docs (`/docs`), allowlisted live demo, and verification

*Upcoming:* Live PostgreSQL/Prisma migrations & cross-device sync, API assertions, collection runner, and optional local companion agent for testing `localhost` APIs without weakening hosted SSRF rules.
